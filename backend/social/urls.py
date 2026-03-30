from django.urls import path
from . import views, sensitive_word_views

urlpatterns = [
    path('notes/', views.NoteListView.as_view(), name='notes'),
    path('notes/<int:pk>/', views.NoteDetailView.as_view(), name='note_detail'),
    path('notes/<int:pk>/like/', views.NoteLikeView.as_view(), name='note_like'),
    path('comments/', views.CommentListView.as_view(), name='comments'),
    path('groups/', views.BookGroupListView.as_view(), name='groups'),
    path('groups/<int:pk>/', views.BookGroupDetailView.as_view(), name='group_detail'),
    path('groups/<int:pk>/join/', views.GroupJoinView.as_view(), name='group_join'),
    path('groups/<int:pk>/members/', views.GroupMemberListView.as_view(), name='group_members'),
    path('reports/', views.ReportView.as_view(), name='reports'),
    path('reports/list/', views.ReportListView.as_view(), name='report_list'),
    path('reports/<int:pk>/handle/', views.ReportHandleView.as_view(), name='report_handle'),
    path('reports/admin/', views.AdminReportListView.as_view(), name='admin_reports'),
    path('reports/admin', views.AdminReportListView.as_view(), name='admin_reports_no_slash'),

    # 敏感词接口
    path('sensitive/check/', sensitive_word_views.SensitiveWordCheckView.as_view(), name='sensitive_check'),
    path('sensitive/words/', sensitive_word_views.SensitiveWordListView.as_view(), name='sensitive_words'),
    path('sensitive/words/<int:pk>/', sensitive_word_views.SensitiveWordDeleteView.as_view(), name='sensitive_word_delete'),
]
