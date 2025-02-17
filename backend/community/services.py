from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import logging

logger = logging.getLogger(__name__)

class CommunityNotificationService:
    def __init__(self):
        self.channel_layer = get_channel_layer()

    def notify_new_comment(self, discussion, comment):
        """Notify discussion creator and participants about new comment"""
        context = {
            'discussion_title': discussion.title,
            'comment_content': comment.content,
            'commenter_name': comment.creator.username,
            'discussion_url': f"{settings.FRONTEND_URL}/discussions/{discussion.id}"
        }

        # Email notification
        html_content = render_to_string('community/emails/new_comment.html', context)
        text_content = render_to_string('community/emails/new_comment.txt', context)

        # Get unique list of users to notify (discussion creator + previous commenters)
        users_to_notify = set([discussion.author])
        users_to_notify.update(
            discussion.comments.exclude(
                creator=comment.creator
            ).values_list('creator', flat=True)
        )

        for user in users_to_notify:
            try:
                send_mail(
                    subject=f'New comment on "{discussion.title}"',
                    message=text_content,
                    html_message=html_content,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=True
                )
            except Exception as e:
                logger.error(f"Failed to send email notification: {str(e)}")

            # Real-time notification
            self.send_realtime_notification(
                user.id,
                'new_comment',
                f'New comment on "{discussion.title}"',
                {
                    'discussion_id': str(discussion.id),
                    'comment_id': str(comment.id)
                }
            )

    def notify_discussion_status_change(self, discussion):
        """Notify participants when discussion status changes"""
        context = {
            'discussion_title': discussion.title,
            'new_status': discussion.status,
            'discussion_url': f"{settings.FRONTEND_URL}/discussions/{discussion.id}"
        }

        html_content = render_to_string('community/emails/status_change.html', context)
        text_content = render_to_string('community/emails/status_change.txt', context)

        # Notify all participants
        users_to_notify = set([discussion.author])
        users_to_notify.update(
            discussion.comments.values_list('creator', flat=True)
        )

        for user in users_to_notify:
            try:
                send_mail(
                    subject=f'Status update on "{discussion.title}"',
                    message=text_content,
                    html_message=html_content,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=True
                )
            except Exception as e:
                logger.error(f"Failed to send status change notification: {str(e)}")

            # Real-time notification
            self.send_realtime_notification(
                user.id,
                'status_change',
                f'Discussion "{discussion.title}" is now {discussion.status}',
                {
                    'discussion_id': str(discussion.id),
                    'new_status': discussion.status
                }
            )

    def send_realtime_notification(self, user_id, notification_type, message, data=None):
        """Send real-time notification via WebSocket"""
        try:
            async_to_sync(self.channel_layer.group_send)(
                f'notifications_{user_id}',
                {
                    'type': 'notification',
                    'notification_type': notification_type,
                    'message': message,
                    'data': data or {}
                }
            )
        except Exception as e:
            logger.error(f"Failed to send real-time notification: {str(e)}")
