from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_customer, name='register'),
    path('profile/', views.profile, name='profile'),
    path('users/', views.user_list, name='user-list'),
    path('users/<int:pk>/', views.user_detail, name='user-detail'),
]