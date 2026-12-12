from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('CrochetHub Information', {
            'fields': ('role', 'phone_number', 'address'),
        }),
    )

    list_display = (
        'username',
        'email',
        'role',
        'phone_number',
        'is_staff',
    )