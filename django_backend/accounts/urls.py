from django.urls import path
from . import views

urlpatterns = [
    path('google/', views.google_auth, name='google-auth'),
    path('token/refresh/', views.token_refresh, name='token-refresh'),
    path('token/verify/', views.token_verify, name='token-verify'),
    path('logout/', views.logout_view, name='auth-logout'),
    path('me/', views.me_view, name='auth-me'),
]
