from django.urls import path
from . import views

urlpatterns=[
    path('yarns/', views.yarn_list, name='yarn-list'),
    path('yarns/<int:pk>/', views.yarn_detail, name='yarn-detail'),
]