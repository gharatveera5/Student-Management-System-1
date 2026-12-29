from django.db import connection
from django.db.utils import DatabaseError, OperationalError
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(_request):
    """Verify database connectivity without exposing credentials or internal errors."""
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
        return Response(
            {'success': True, 'data': {'status': 'ok', 'database': 'mysql'}},
            status=status.HTTP_200_OK,
        )
    except (OperationalError, DatabaseError):
        return Response(
            {'success': False, 'message': 'Database connection unavailable.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
