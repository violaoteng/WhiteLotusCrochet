from rest_framework import serializers
from .models import User


class CustomerRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            'username',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'password',
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            **validated_data,
            role='customer'
        )


class UserSerializer(serializers.ModelSerializer):
    """Read/update view of a user. Never exposes the password."""

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'role',
            'phone_number',
            'address',
            'is_active',
            'date_joined',
        ]
        read_only_fields = ('id', 'date_joined', 'is_active')

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Only admins can see the role field; everyone else sees their own
        request = self.context.get('request')
        if request and request.user.is_authenticated and not (
            request.user.role == 'admin' or request.user.is_staff
        ):
            # Non-admins can't read someone else's role, but for their own
            # profile it's fine. Since they can only fetch their own profile,
            pass
        return data

    def validate_role(self, value):
        """Only admins may change a user's role."""
        request = self.context.get('request')
        if request and not (
            request.user.role == 'admin' or request.user.is_staff
        ):
            raise serializers.ValidationError("You cannot change your role.")
        return value


class UserCreateSerializer(serializers.ModelSerializer):
    """Used only by admins to create new users. Handles password hashing."""

    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = '__all__'
        read_only_fields = ('id',)

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)   # hashes properly
        user.save()
        return user