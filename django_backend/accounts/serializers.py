from rest_framework import serializers


class GoogleAuthSerializer(serializers.Serializer):
    """Accepts only the raw Google ID token; never trusts frontend profile fields."""
    credential = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
        error_messages={
            'required': 'Google ID token is required.',
            'blank': 'Google ID token cannot be blank.',
        },
    )
