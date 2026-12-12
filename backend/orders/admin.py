from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 1


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'customer',
        'order_date',
        'due_date',
        'total_amount',
        'status',
        'payment_status',
    )

    list_filter = (
        'status',
        'payment_status',
        'order_date',
    )

    search_fields = (
        'customer__username',
        'customer__email',
    )

    inlines = [OrderItemInline]


admin.site.register(OrderItem)