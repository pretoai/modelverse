from django.contrib.auth import get_user_model
from social_core.pipeline.partial import partial

User = get_user_model()

def update_user_social_data(backend, user, response, *args, **kwargs):
    """
    Update user data from social auth provider
    """
    if backend.name == 'google-oauth2':
        if not user.google_id:
            user.google_id = response.get('sub')
        if not user.avatar_url and response.get('picture'):
            user.avatar_url = response['picture']
        if not user.first_name and response.get('given_name'):
            user.first_name = response['given_name']
        if not user.last_name and response.get('family_name'):
            user.last_name = response['family_name']
        
    elif backend.name == 'github':
        if not user.github_id:
            user.github_id = str(response.get('id'))
        if not user.avatar_url and response.get('avatar_url'):
            user.avatar_url = response['avatar_url']
        if not user.first_name and response.get('name'):
            name_parts = response['name'].split(' ', 1)
            user.first_name = name_parts[0]
            if len(name_parts) > 1:
                user.last_name = name_parts[1]
    
    # Mark email as verified for social users
    if not user.is_email_verified:
        user.is_email_verified = True
    
    user.save()
    return {'user': user}
