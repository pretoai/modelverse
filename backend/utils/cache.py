from functools import wraps
from django.core.cache import cache
from django.conf import settings

def get_cache_key(key_pattern, **kwargs):
    """
    Generate a cache key from a pattern and kwargs
    """
    return settings.CACHE_KEYS[key_pattern].format(**kwargs)

def invalidate_leaderboard_cache():
    """
    Invalidate all leaderboard-related cache keys
    """
    patterns = ['leaderboard_contributors', 'leaderboard_models']
    for pattern in patterns:
        keys = cache.keys(f"{settings.CACHES['default']['KEY_PREFIX']}:*{pattern}*")
        if keys:
            cache.delete_many(keys)

def cache_response(timeout=None, key_pattern=None):
    """
    Decorator to cache view responses
    
    Usage:
    @cache_response(timeout=3600, key_pattern='leaderboard_contributors')
    def get_contributors(self, sort_by='engagement', page=1, limit=10):
        ...
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            if not key_pattern:
                return func(*args, **kwargs)
                
            cache_key = get_cache_key(key_pattern, **kwargs)
            result = cache.get(cache_key)
            
            if result is None:
                result = func(*args, **kwargs)
                cache_timeout = timeout or settings.CACHE_TIMEOUTS.get(key_pattern, 3600)
                cache.set(cache_key, result, timeout=cache_timeout)
                
            return result
        return wrapper
    return decorator
