
from django.urls import path
from . import views

urlpatterns = [
    path('stk/initiate/',views.initiate_stk_payment, name='initiate_stk_payment'),
    path('stk/callback/', views.mpesa_callback, name='mpesa_callback' ),
]
