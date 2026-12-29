from rest_framework import permissions


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Object-level permission to prevent IDOR vulnerabilities.
    Allows access only to staff/admin users or the record's owning user.
    """

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff or request.user.is_superuser:
            return True
        if obj == request.user:
            return True
        owner_id = getattr(obj, 'user_id', None) or getattr(obj, 'owner_id', None)
        return owner_id is not None and owner_id == request.user.id
