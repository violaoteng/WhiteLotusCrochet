from rest_framework import serializers
from .models import Yarn


class YarnSerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Yarn
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("Quantity cannot be negative.")
        return value

    def validate_cost_per_unit(self, value):
        if value < 0:
            raise serializers.ValidationError("Cost cannot be negative.")
        return value