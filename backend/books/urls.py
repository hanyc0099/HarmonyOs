from django.urls import path
from . import views, author_views, admin_views

urlpatterns = [
    # 公共接口
    path('hot/', views.HotBooksView.as_view(), name='hot_books'),
    path('list/', views.BookListView.as_view(), name='book_list'),
    path('detail/<int:pk>/', views.BookDetailView.as_view(), name='book_detail'),
    path('chapters/<int:book_id>/', views.ChapterListView.as_view(), name='chapter_list'),
    path('chapter/<int:pk>/', views.ChapterDetailView.as_view(), name='chapter_detail'),
    path('shelf/', views.ShelfView.as_view(), name='shelf'),
    path('shelf/<int:book_id>/', views.ShelfItemView.as_view(), name='shelf_item'),
    path('progress/', views.ReadProgressView.as_view(), name='read_progress'),
    path('journals/', views.JournalListView.as_view(), name='journals'),
    path('journals/<int:pk>/subscribe/', views.JournalSubscribeView.as_view(), name='journal_subscribe'),

    # 作者端接口
    path('author/books/', author_views.AuthorBookListView.as_view(), name='author_books'),
    path('author/books/<int:pk>/', author_views.AuthorBookDetailView.as_view(), name='author_book_detail'),
    path('author/books/<int:pk>/publish/', author_views.AuthorBookPublishView.as_view(), name='author_book_publish'),
    path('author/books/<int:book_id>/chapters/', author_views.AuthorChapterListView.as_view(), name='author_chapters'),
    path('author/books/<int:book_id>/chapters/<int:pk>/', author_views.AuthorChapterDetailView.as_view(), name='author_chapter_detail'),
    path('author/stats/', author_views.AuthorBookStatsView.as_view(), name='author_stats'),

    # 管理员端接口
    path('admin/dashboard/', admin_views.AdminDashboardStatsView.as_view(), name='admin_dashboard'),
    path('admin/books/', admin_views.AdminBookListView.as_view(), name='admin_books'),
    path('admin/books/<int:pk>/audit/', admin_views.AdminBookAuditView.as_view(), name='admin_book_audit'),
    path('admin/books/<int:pk>/offline/', admin_views.AdminBookOfflineView.as_view(), name='admin_book_offline'),
    path('admin/users/', admin_views.AdminUserListView.as_view(), name='admin_users'),
    path('admin/users/<int:pk>/action/', admin_views.AdminUserActionView.as_view(), name='admin_user_action'),
    path('admin/author-applies/', admin_views.AdminAuthorApplyListView.as_view(), name='admin_author_applies'),
    path('admin/author-applies/<int:pk>/audit/', admin_views.AdminAuthorApplyAuditView.as_view(), name='admin_author_apply_audit'),
    path('admin/content/', admin_views.AdminContentReviewListView.as_view(), name='admin_content'),
    path('admin/content/hide/', admin_views.AdminContentHideView.as_view(), name='admin_content_hide'),
    path('admin/reports/', admin_views.AdminReportListView.as_view(), name='admin_reports'),
    path('admin/reports/<int:pk>/handle/', admin_views.AdminReportHandleView.as_view(), name='admin_report_handle'),
]
