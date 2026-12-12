from django.db import models


class Yarn(models.Model):

    UNIT_CHOICES = [
        ('balls', 'Balls'),
        ('skeins', 'Skeins'),
        ('grams', 'Grams'),
        ('metres', 'Metres'),
    ]

    name = models.CharField(max_length=100)
    brand = models.CharField(max_length=100, blank=True)
    colour = models.CharField(max_length=50)

    yarn_weight = models.CharField(
        max_length=50,
        blank=True
    )

    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    unit = models.CharField(
        max_length=20,
        choices=UNIT_CHOICES,
        default='balls'
    )

    cost_per_unit = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    reorder_level = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=2
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.brand} {self.name} - {self.colour}"

    @property
    def is_low_stock(self):
        return self.quantity <= self.reorder_level

    class Meta:
        ordering = ['name']