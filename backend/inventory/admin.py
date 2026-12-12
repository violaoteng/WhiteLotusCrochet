from django.contrib import admin
from .models import Yarn


@admin.register(Yarn)
class YarnAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'brand',
        'colour',
        'quantity',
        'unit',
        'cost_per_unit',
        'reorder_level',
    )

    list_filter = (
        'brand',
        'colour',
        'unit',
    )

    search_fields = (
        'name',
        'brand',
        'colour',
    )