from django.core.mail import send_mail
from django.conf import settings

class EmailService:
    def __init__(self):
        self.from_email = settings.DEFAULT_FROM_EMAIL

    def send_verification_approved_email(self, user_email, model_name):
        subject = f'Model Verification Approved: {model_name}'
        message = f'''
        Your model {model_name} has been verified and approved.
        It is now marked as a verified model in the platform.
        '''
        return self._send_email(subject, message, [user_email])

    def send_verification_rejected_email(self, user_email, model_name, reason):
        subject = f'Model Verification Rejected: {model_name}'
        message = f'''
        Your model {model_name} verification request has been rejected.
        Reason: {reason}
        
        Please address the issues and submit a new verification request.
        '''
        return self._send_email(subject, message, [user_email])

    def _send_email(self, subject, message, recipient_list):
        return send_mail(
            subject=subject,
            message=message,
            from_email=self.from_email,
            recipient_list=recipient_list,
            fail_silently=False
        )
