import base64
import requests

from datetime import datetime
from zoneinfo import ZoneInfo

from django.conf import settings


def get_mpesa_base_url():
    if settings.MPESA_ENVIRONMENT == 'production':
        return 'https://api.safaricom.co.ke'

    return 'https://sandbox.safaricom.co.ke'


def get_access_token():
    url = f'{get_mpesa_base_url()}/oauth/v1/generate'

    response = requests.get(
        url,
        params={'grant_type': 'client_credentials'},
        auth=(
            settings.MPESA_CONSUMER_KEY,
            settings.MPESA_CONSUMER_SECRET
        ),
        timeout=30
    )

    if not response.ok:
        raise Exception(
            f'M-Pesa token error: {response.status_code} - {response.text}'
    )

    return response.json()['access_token']


def normalize_phone_number(phone):
    phone = str(phone).strip().replace(' ', '').replace('-', '')

    if phone.startswith('+'):
        phone = phone[1:]

    if phone.startswith('0'):
        phone = '254' + phone[1:]

    if phone.startswith('7') or phone.startswith('1'):
        phone = '254' + phone

    if not (
        len(phone) == 12
        and phone.startswith('254')
        and phone[3] in ('7', '1')
        and phone.isdigit()
    ):
        raise ValueError(
            'Enter a valid Kenyan phone number, e.g. 0712345678.'
        )

    return phone


def generate_password():
    timestamp = datetime.now(
        ZoneInfo('Africa/Nairobi')
    ).strftime('%Y%m%d%H%M%S')

    raw_password = (
        settings.MPESA_SHORTCODE
        + settings.MPESA_PASSKEY
        + timestamp
    )

    password = base64.b64encode(
        raw_password.encode()
    ).decode()

    return password, timestamp


def initiate_stk_push(phone_number, amount, account_reference, description):
    access_token = get_access_token()

    password, timestamp = generate_password()

    url = (
        f'{get_mpesa_base_url()}'
        '/mpesa/stkpush/v1/processrequest'
    )

    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json',
    }

    payload = {
        'BusinessShortCode': settings.MPESA_SHORTCODE,
        'Password': password,
        'Timestamp': timestamp,
        'TransactionType': 'CustomerPayBillOnline',
        'Amount': int(amount),
        'PartyA': phone_number,
        'PartyB': settings.MPESA_SHORTCODE,
        'PhoneNumber': phone_number,
        'CallBackURL': settings.MPESA_CALLBACK_URL,
        'AccountReference': account_reference,
        'TransactionDesc': description,
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30
    )

    if not response.ok:
        raise Exception(
          f'STK Push error: {response.status_code} - {response.text}'
    )

    return response.json()
