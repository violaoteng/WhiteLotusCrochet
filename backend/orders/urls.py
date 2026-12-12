from django.urls import path
from . import views

urlpatterns = [
    path('orders/', views.order_list, name='order-list'),
    path('orders/<int:pk>/', views.order_detail, name='order-detail'),
    path('orders/<int:pk>/status/', views.order_set_status, name='order-status'),
    path('orders/<int:pk>/mark-paid/', views.order_mark_paid, name='order-mark-paid'),

    path('order-items/', views.order_item_list, name='order-item-list'),
    path('order-items/<int:pk>/', views.order_item_detail, name='order-item-detail'),
]