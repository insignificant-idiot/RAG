from django.urls import path
from django.conf import settings
from django.conf.urls.static import static

from accounts.views import (RegisterView,LoginView,CookieTokenRefreshView,WebSocketTokenView,LogoutView,CurrentUserView,UserListView,UserDetailView,AgentProfileListCreateView,AgentProfileDetailView,
)


from agents.views import (AgentDashboardView,AgentQueueView,AgentTicketDetailView
)


from tickets.views import (TicketListCreateView,TicketDetailView,TicketReplyCreateView,TicketStatusUpdateView,
)

from knowledge.views import (FAQSearchView,AdminFAQListCreateView,AdminFAQDetailView,AdminKBDocumentListCreateView,AdminKBDocumentDetailView,KBReindexView,AdminKBRetryView,AdminFAQRetryView,
                            # AdminKBRetryFailedView,# AdminFAQRetryFailedView,
)

from ai_tasks.views import InternalWebhookView, HealthCheckView

urlpatterns = [

    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("token/refresh/", CookieTokenRefreshView.as_view(), name="token_refresh"),
    path('ws-token/', WebSocketTokenView.as_view(), name='ws_token'),
    path("me/", CurrentUserView.as_view(), name="current-user"),


    path("users/", UserListView.as_view(), name="users"),
    path("users/<int:pk>/", UserDetailView.as_view(), name="user-update"),


    path("agent/profile/",AgentProfileListCreateView.as_view(),name="agent-profile-list-create",),
    path("agent/profile/<int:pk>/",AgentProfileDetailView.as_view(),name="agent-profile-detail",),


    path("agent/dashboard/",AgentDashboardView.as_view(),name="agent-dashboard",),
    path("agent/queue/",AgentQueueView.as_view(),name="agent-queue",),
    path("agent/tickets/<int:pk>/",AgentTicketDetailView.as_view(),name="agent-ticket-detail",),


    path("tickets/",TicketListCreateView.as_view(),name="ticket-list-create",),
    path("tickets/<int:pk>/",TicketDetailView.as_view(),name="ticket-detail",),
    path("tickets/<int:pk>/reply/",TicketReplyCreateView.as_view(),name="ticket-reply",),
    path("tickets/<int:pk>/status/",TicketStatusUpdateView.as_view(),name="ticket-status-update",),


    path("faq/search/",FAQSearchView.as_view(),name="faq-search",),
    path("admin/faq/",AdminFAQListCreateView.as_view(),name="faq-list-create",),
    path("admin/faq/<int:pk>/",AdminFAQDetailView.as_view(),name="faq-detail",),


    path("admin/kb/",AdminKBDocumentListCreateView.as_view(),name="kb-list-create",),
    path("admin/kb/<int:pk>/",AdminKBDocumentDetailView.as_view(),name="kb-detail",),
    path("admin/kb/reindex/",KBReindexView.as_view(),name="kb-reindex",),


    path('admin/kb/<int:pk>/retry/', AdminKBRetryView.as_view(), name='kb-retry'),
    path('admin/faq/<int:pk>/retry/', AdminFAQRetryView.as_view(), name='faq-retry'),
    # path('admin/kb/retry-failed/', AdminKBRetryFailedView.as_view(), name='kb-retry-failed'),
    # path('admin/faq/retry-failed/', AdminFAQRetryFailedView.as_view(), name='faq-retry-failed'),


    path('internal/webhook/', InternalWebhookView.as_view(), name='webhook'),
    path('health/', HealthCheckView.as_view(), name='health'),

]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)