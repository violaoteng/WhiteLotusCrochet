from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status, permissions
from django.shortcuts import get_object_or_404
from django.db.models import Q
from accounts.permissions import IsShopAdmin

from .models import Order, OrderItem
from .serializers import (
    OrderSerializer,
    OrderCreateSerializer,
    OrderItemSerializer,
)


def is_admin(user):
    return user.is_authenticated and (user.role == 'admin' or user.is_staff)


# ---------- ORDERS ----------

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def order_list(request):
    """GET: scoped by role. POST: create order (+nested items)."""

    if request.method == 'GET':
        qs = Order.objects.select_related('customer').prefetch_related('items__product')
        if not is_admin(request.user):
            qs = qs.filter(customer=request.user)

        status_param = request.query_params.get('status')
        if status_param:
            qs = qs.filter(status=status_param)

        payment_param = request.query_params.get('payment_status')
        if payment_param:
            qs = qs.filter(payment_status=payment_param)

        search = request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(contact_phone__icontains=search)
                | Q(customer__username__icontains=search)
            )

        return Response(OrderSerializer(qs, many=True).data)

    # POST
    data = request.data.copy()
    if not is_admin(request.user):
        data.pop('customer', None)  # customers can't forge customer id

    serializer = OrderCreateSerializer(data=data, context={'request': request})
    if serializer.is_valid():
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([permissions.IsAuthenticated])
def order_detail(request, pk):
    """GET/PATCH: owner or admin. DELETE: admin."""

    order = get_object_or_404(
        Order.objects.select_related('customer').prefetch_related('items__product'),
        pk=pk,
    )

    if not is_admin(request.user) and order.customer_id != request.user.id:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(OrderSerializer(order).data)

    if request.method == 'PATCH':
        # Customers may only touch these fields
        allowed = {'notes', 'contact_phone', 'delivery_address'}
        data = request.data if is_admin(request.user) else {
            k: v for k, v in request.data.items() if k in allowed
        }
        serializer = OrderSerializer(order, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # DELETE
    if not is_admin(request.user):
        return Response({'detail': 'Forbidden.'}, status=status.HTTP_403_FORBIDDEN)
    order.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsShopAdmin])
def order_set_status(request, pk):
    """POST /api/orders/<pk>/status/  body: {"status": "confirmed"}"""

    order = get_object_or_404(Order, pk=pk)
    new_status = request.data.get('status')
    valid = dict(Order.STATUS_CHOICES)
    if new_status not in valid:
        return Response(
            {'status': [f"Invalid. Choose from: {', '.join(valid)}"]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    order.status = new_status
    order.save(update_fields=['status', 'updated_at'])
    return Response(OrderSerializer(order).data)


@api_view(['POST'])
@permission_classes([IsShopAdmin])
def order_mark_paid(request, pk):
    """POST /api/orders/<pk>/mark-paid/  — will also be called by M-Pesa callback."""

    order = get_object_or_404(Order, pk=pk)
    order.payment_status = 'paid'
    order.save(update_fields=['payment_status', 'updated_at'])
    return Response(OrderSerializer(order).data)


# ---------- ORDER ITEMS ----------

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def order_item_list(request):
    """GET: scoped. POST: add item to order."""

    if request.method == 'GET':
        qs = OrderItem.objects.select_related('order', 'product')
        if not is_admin(request.user):
            qs = qs.filter(order__customer=request.user)

        order_id = request.query_params.get('order')
        if order_id:
            qs = qs.filter(order_id=order_id)

        return Response(OrderItemSerializer(qs, many=True).data)

    # POST
    order_id = request.data.get('order')
    if not order_id:
        return Response(
            {'order': ['This field is required.']},
            status=status.HTTP_400_BAD_REQUEST,
        )
    order = get_object_or_404(Order, pk=order_id)
    if not is_admin(request.user) and order.customer_id != request.user.id:
        return Response({'detail': 'Forbidden.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = OrderItemSerializer(data=request.data)
    if serializer.is_valid():
        item = serializer.save()
        return Response(OrderItemSerializer(item).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([permissions.IsAuthenticated])
def order_item_detail(request, pk):
    """GET/PATCH/DELETE a single item."""

    item = get_object_or_404(
        OrderItem.objects.select_related('order', 'product'), pk=pk
    )

    if not is_admin(request.user) and item.order.customer_id != request.user.id:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(OrderItemSerializer(item).data)

    if request.method == 'PATCH':
        serializer = OrderItemSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # DELETE
    item.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
