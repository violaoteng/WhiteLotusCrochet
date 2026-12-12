from rest_framework import serializers
from django.db import transaction

from .models import Order, OrderItem
from catalog.models import Product


# ---------------------------------------------------------------------------
# ORDER ITEMS
# ---------------------------------------------------------------------------

class OrderItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(source='product.name', read_only=True)
    line_total = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = OrderItem
        fields = (
            'id', 'order', 'product', 'product_name',
            'quantity', 'unit_price', 'line_total',
            'custom_requirements',
        )
        read_only_fields = ('id', 'unit_price', 'line_total')

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value
    
    def validate_product(self, value):
        if not value.is_available:
            raise serializers.ValidationError(
                f"'{value.name}' is currently unavailable."
            )
        return value

    def create(self, validated_data):
        # Force unit_price from the product. Ignore anything client sends.
        product = validated_data['product']
        validated_data['unit_price'] = product.price
        item = OrderItem.objects.create(**validated_data)
        return item

    def update(self, instance, validated_data):
        # If the product changed, re-price. Otherwise keep the original price.
        new_product = validated_data.get('product', instance.product)
        if new_product != instance.product:
            validated_data['unit_price'] = new_product.price
        return super().update(instance, validated_data)


# ---------------------------------------------------------------------------
# NESTED ITEM INPUT (used only inside OrderCreateSerializer)
# ---------------------------------------------------------------------------

class NestedOrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem
        fields = ('product', 'quantity', 'custom_requirements')

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value


# ---------------------------------------------------------------------------
# ORDER — READ
# ---------------------------------------------------------------------------

class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)
    customer_username = serializers.CharField(
        source='customer.username', read_only=True
    )

    class Meta:
        model = Order
        fields = (
            'id', 'customer', 'customer_username',
            'order_date', 'due_date',
            'status', 'payment_status',
            'total_amount',
            'delivery_address', 'contact_phone',
            'notes',
            'items',
            'updated_at',
        )
        read_only_fields = (
            'id', 'customer', 'order_date',
            'total_amount', 'status', 'payment_status', 'updated_at',
        )


# ---------------------------------------------------------------------------
# ORDER — CREATE (with nested items)
# ---------------------------------------------------------------------------

class OrderCreateSerializer(serializers.ModelSerializer):

    items = NestedOrderItemSerializer(many=True, write_only=True)

    customer = serializers.PrimaryKeyRelatedField(
        queryset=Order._meta.get_field('customer').remote_field.model.objects.all(),
        required=False
    )

    class Meta:
        model = Order
        fields = (
            'id', 'customer', 'contact_phone', 'delivery_address',
            'notes', 'due_date', 'items',
        )
        read_only_fields = ('id',)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("An order must have at least one item.")
        return value

    def validate_contact_phone(self, value):
        # Minimal sanity — real validation depends on your Kenya-phone policy
        digits = [c for c in value if c.isdigit()]
        if len(digits) < 9:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        request = self.context['request']

        # Customer: from request unless admin specified one
        customer = validated_data.pop('customer', None) or request.user

        order = Order.objects.create(customer=customer, **validated_data)

        total = 0
        for item in items_data:
            product = item['product']
            quantity = item['quantity']
            unit_price = product.price

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=unit_price,
                custom_requirements=item.get('custom_requirements', ''),
            )
            total += unit_price * quantity

        order.total_amount = total
        order.save(update_fields=['total_amount'])
        return order