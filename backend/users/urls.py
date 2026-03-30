from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('stats/', views.UserStatsView.as_view(), name='user_stats'),
    path('conversations/', views.ConversationListView.as_view(), name='conversations'),
    path('messages/<int:user_id>/', views.MessageListView.as_view(), name='messages'),
    path('send-message/', views.SendMessageView.as_view(), name='send_message'),
    path('notifications/', views.NotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/read/', views.NotificationReadView.as_view(), name='notification_read'),
    path('notifications/read-all/', views.NotificationReadAllView.as_view(), name='notification_read_all'),
    path('follows/', views.FollowListView.as_view(), name='follows'),
    path('search/', views.UserSearchView.as_view(), name='user_search'),
    path('author-apply/', views.AuthorApplyView.as_view(), name='author_apply'),
    path('author-apply/status/', views.AuthorApplyStatusView.as_view(), name='author_apply_status'),
    path('send-code/', views.SendCodeView.as_view(), name='send_code'),
    path('verify-code/', views.VerifyCodeView.as_view(), name='verify_code'),
    path('reset-password/', views.ResetPasswordView.as_view(), name='reset_password'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change_password'),
    path('weekly-report/', views.WeeklyReportView.as_view(), name='weekly_report'),
    path('reading-friends/', views.ReadingFriendsView.as_view(), name='reading_friends'),
    path('upload-avatar/', views.UploadAvatarView.as_view(), name='upload_avatar'),
    path('upload/', views.UploadView.as_view(), name='upload'),
]
