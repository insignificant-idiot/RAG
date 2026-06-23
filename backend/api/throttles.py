from rest_framework.throttling import SimpleRateThrottle

class IPThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        return self.get_ident(request)

class LoginThrottle(IPThrottle):
    scope = "login"


class RegisterThrottle(IPThrottle):
    scope = "register"

class RAGAskThrottle(IPThrottle):
    scope = "rag"

class FAQThrottle(IPThrottle):
    scope = "faq"