
from decimal import Decimal, InvalidOperation

from django.db import transaction
from django.http import JsonResponse

from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from .models import MpesaPayment
from .services import initiate_stk_push, normalize_phone_number
from orders.models import Order
import logging

logger = logging.getLogger(__name__)



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def initiate_stk_payment(request):

    order_id = request.data.get('order_id')
    phone = request.data.get('phone_number')

    if not order_id:
        return Response(
            {'error': 'Order ID is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        order = Order.objects.get(
            id=order_id,
            customer=request.user
        )
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    if order.payment_status == 'paid':
        return Response(
            {'error': 'This order has already been paid.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if order.total_amount <= 0:
        return Response(
            {'error': 'The order amount must be greater than zero.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    pending_payment = MpesaPayment.objects.filter(
        order=order,
        status__in=['INITIATING', 'PENDING']
    ).exists()

    if pending_payment:
        return Response(
            {'error': 'A payment request is already pending for this order.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        phone = normalize_phone_number(
            phone or order.contact_phone
        )
    except ValueError as error:
        return Response(
            {'error': str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )

    amount = order.total_amount

    payment = MpesaPayment.objects.create(
        order=order,
        phone_number=phone,
        amount=amount,
        status='INITIATING'
    )

    try:
        response_data = initiate_stk_push(
            phone_number=phone,
            amount=amount,
            account_reference=f'WLC-ORDER-{order.id}',
            description=f'White Lotus Crochet Order {order.id}'
        )

        payment.merchant_request_id = response_data.get(
            'MerchantRequestID', ''
        )
        payment.checkout_request_id = response_data.get(
            'CheckoutRequestID'
        )
        payment.response_description = response_data.get(
            'ResponseDescription', ''
        )

        if response_data.get('ResponseCode') == '0':
            payment.status = 'PENDING'
        else:
            payment.status = 'FAILED'

        payment.save()

        if payment.status == 'FAILED':
            return Response(
                {
                    'error': payment.response_description,
                    'details': response_data
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            {
                'message': 'STK Push sent. Check your phone to complete payment.',
                'order_id': order.id,
                'payment_id': payment.id,
                'checkout_request_id': payment.checkout_request_id
            },
            status=status.HTTP_200_OK
        )

    except Exception as error:
        logger.exception("M-Pesa STK Push initiation failed")

        payment.status = 'FAILED'
        payment.result_description = str(error)

        payment.save(
            update_fields=[
                'status',
                'result_description',
                'updated_at'
            ]
        )

        return Response(
            {
                'error': 'Unable to initiate M-Pesa payment.',
                'details': str(error)
            },
            status=status.HTTP_502_BAD_GATEWAY
        )


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def mpesa_callback(request):

    callback_data = request.data

    try:
        stk_callback = callback_data['Body']['stkCallback']

        checkout_request_id = stk_callback.get('CheckoutRequestID')
        result_code = stk_callback.get('ResultCode')
        result_description = stk_callback.get('ResultDesc', '')

        if not checkout_request_id:
            logger.error("M-Pesa callback missing CheckoutRequestID")
            return JsonResponse({
                'ResultCode': 0,
                'ResultDesc': 'Callback received'
            })

        with transaction.atomic():

            payment = (
                MpesaPayment.objects
                .select_for_update()
                .select_related('order')
                .get(checkout_request_id=checkout_request_id)
            )

            # Prevent duplicate callbacks from changing a completed payment.
            if payment.status == 'SUCCEEDED':
                return JsonResponse({
                    'ResultCode': 0,
                    'ResultDesc': 'Payment already processed'
                })

            payment.callback_data = callback_data
            payment.result_code = str(result_code)
            payment.result_description = result_description

            if str(result_code) == '0':

                metadata_items = (
                    stk_callback
                    .get('CallbackMetadata', {})
                    .get('Item', [])
                )

                metadata = {
                    item['Name']: item.get('Value')
                    for item in metadata_items
                    if 'Name' in item
                }

                receipt_number = metadata.get('MpesaReceiptNumber')
                paid_amount = metadata.get('Amount')

                if not receipt_number or paid_amount is None:
                    payment.status = 'UNKNOWN'
                    payment.result_description = (
                        'Successful result received, but payment metadata is incomplete.'
                    )

                else:
                    paid_amount = Decimal(str(paid_amount))

                    if paid_amount != payment.amount:
                        payment.status = 'UNKNOWN'
                        payment.result_description = (
                            'Callback amount does not match requested payment amount.'
                        )

                    else:
                        payment.status = 'SUCCEEDED'
                        payment.mpesa_receipt_number = receipt_number

                        payment.save()

                        order = payment.order

                        successful_payments = (
                            order.mpesa_payments.filter(
                                status='SUCCEEDED'
                            )
                        )

                        total_paid = sum(
                            (item.amount for item in successful_payments),
                            Decimal('0.00')
                        )

                        if total_paid >= order.total_amount:
                            order.payment_status = 'paid'

                        elif total_paid > 0:
                            order.payment_status = 'partially_paid'

                        order.save(
                            update_fields=['payment_status']
                        )

            else:
                payment.status = 'FAILED'

            payment.save()

    except MpesaPayment.DoesNotExist:
        logger.error(
            "No payment found for CheckoutRequestID: %s",
            checkout_request_id
        )

    except (KeyError, TypeError, InvalidOperation, ValueError):
        logger.exception("Invalid M-Pesa callback data")

    except Exception:
        logger.exception("Unexpected error processing M-Pesa callback")

    return JsonResponse({
        'ResultCode': 0,
        'ResultDesc': 'Callback received successfully'
    })
