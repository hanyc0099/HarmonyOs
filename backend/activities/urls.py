from django.urls import path
from . import views

urlpatterns = [
    path('', views.ActivityListView.as_view(), name='activities'),
    path('<int:pk>/', views.ActivityDetailView.as_view(), name='activity_detail'),
    path('<int:pk>/join/', views.ActivityJoinView.as_view(), name='activity_join'),
    path('<int:pk>/checkin/', views.ActivityCheckinView.as_view(), name='activity_checkin'),
    path('my/', views.MyActivityView.as_view(), name='my_activities'),
]
