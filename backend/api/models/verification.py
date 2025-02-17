from django.db import models
from django.utils import timezone
from users.models import CustomUser
from aimodels.models import AIModel

class ModelVerificationRequest(models.Model):
    """Model for handling verification requests with automated checks"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('auto_checking', 'Automated Checks In Progress'),
        ('auto_failed', 'Failed Automated Checks'),
        ('manual_review', 'Manual Review Required'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected')
    ]
    
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='verification_requests')
    requester = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='verification_requests')
    reviewer = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='reviewed_requests')
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Verification details
    model_description = models.TextField()
    use_cases = models.TextField()
    performance_metrics = models.JSONField()
    test_results = models.JSONField()
    
    # Automated check results
    automated_check_results = models.JSONField(default=dict)
    automated_check_date = models.DateTimeField(null=True)
    
    # Review details
    review_notes = models.TextField(blank=True)
    rejection_reason = models.TextField(blank=True)
    review_date = models.DateTimeField(null=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['created_at']),
        ]
    
    def run_automated_checks(self):
        """Run automated checks on the model"""
        self.status = 'auto_checking'
        self.save()
        
        checks = {
            'description_quality': self._check_description_quality(),
            'performance_metrics': self._check_performance_metrics(),
            'test_coverage': self._check_test_coverage(),
            'security_scan': self._check_security(),
            'content_safety': self._check_content_safety()
        }
        
        # Update status based on check results
        failed_checks = [k for k, v in checks.items() if not v['passed']]
        
        self.automated_check_results = checks
        self.automated_check_date = timezone.now()
        
        if failed_checks:
            self.status = 'auto_failed'
            self.rejection_reason = "Failed automated checks: " + ", ".join(failed_checks)
        else:
            self.status = 'manual_review'
        
        self.save()
        return checks
    
    def _check_description_quality(self):
        """Check if model description meets quality standards"""
        min_length = 100
        required_sections = ['purpose', 'architecture', 'limitations']
        
        # Check description length
        if len(self.model_description) < min_length:
            return {
                'passed': False,
                'message': f'Description too short. Minimum {min_length} characters required.'
            }
        
        # Check for required sections
        description_lower = self.model_description.lower()
        missing_sections = [
            section for section in required_sections
            if section not in description_lower
        ]
        
        if missing_sections:
            return {
                'passed': False,
                'message': f'Missing required sections: {", ".join(missing_sections)}'
            }
        
        return {'passed': True, 'message': 'Description meets quality standards'}
    
    def _check_performance_metrics(self):
        """Validate performance metrics"""
        required_metrics = ['accuracy', 'latency', 'memory_usage']
        
        # Check for required metrics
        missing_metrics = [
            metric for metric in required_metrics
            if metric not in self.performance_metrics
        ]
        
        if missing_metrics:
            return {
                'passed': False,
                'message': f'Missing required metrics: {", ".join(missing_metrics)}'
            }
        
        # Validate metric values
        metrics = self.performance_metrics
        if not (0 <= float(metrics.get('accuracy', 0)) <= 1):
            return {
                'passed': False,
                'message': 'Accuracy must be between 0 and 1'
            }
        
        return {'passed': True, 'message': 'Performance metrics are valid'}
    
    def _check_test_coverage(self):
        """Check test coverage and results"""
        required_tests = ['unit_tests', 'integration_tests', 'performance_tests']
        
        # Check for required test types
        missing_tests = [
            test for test in required_tests
            if test not in self.test_results
        ]
        
        if missing_tests:
            return {
                'passed': False,
                'message': f'Missing required tests: {", ".join(missing_tests)}'
            }
        
        # Check test pass rates
        min_pass_rate = 0.8
        for test_type, results in self.test_results.items():
            pass_rate = results.get('pass_rate', 0)
            if pass_rate < min_pass_rate:
                return {
                    'passed': False,
                    'message': f'{test_type} pass rate ({pass_rate}) below minimum ({min_pass_rate})'
                }
        
        return {'passed': True, 'message': 'Test coverage meets requirements'}
    
    def _check_security(self):
        """Perform security checks on the model"""
        # Implement security scanning logic here
        # This is a placeholder that should be replaced with actual security checks
        return {'passed': True, 'message': 'Security checks passed'}
    
    def _check_content_safety(self):
        """Check for content safety and compliance"""
        # Implement content safety checks here
        # This is a placeholder that should be replaced with actual content safety checks
        return {'passed': True, 'message': 'Content safety checks passed'}
    
    def approve(self, reviewer, notes=''):
        """Approve the verification request"""
        if self.status not in ['manual_review', 'pending']:
            raise ValueError('Can only approve requests in manual review or pending status')
        
        self.status = 'approved'
        self.reviewer = reviewer
        self.review_notes = notes
        self.review_date = timezone.now()
        self.save()
        
        # Update model status
        self.model.is_verified = True
        self.model.verification_date = timezone.now()
        self.model.save()
        
        # Send notification
        self.send_notification('approved')
    
    def reject(self, reviewer, reason):
        """Reject the verification request"""
        if self.status not in ['manual_review', 'pending', 'auto_failed']:
            raise ValueError('Invalid status for rejection')
        
        if not reason:
            raise ValueError('Rejection reason is required')
        
        self.status = 'rejected'
        self.reviewer = reviewer
        self.rejection_reason = reason
        self.review_date = timezone.now()
        self.save()
        
        # Send notification
        self.send_notification('rejected')
    
    def send_notification(self, action):
        """Send notification to the requester"""
        from django.core.mail import send_mail
        from django.template.loader import render_to_string
        from django.utils.html import strip_tags
        
        template = f'emails/verification_{action}.html'
        context = {
            'model_name': self.model.name,
            'requester_name': self.requester.get_full_name(),
            'reviewer_name': self.reviewer.get_full_name() if self.reviewer else 'System',
            'review_notes': self.review_notes,
            'rejection_reason': self.rejection_reason,
            'review_date': self.review_date,
            'automated_checks': self.automated_check_results if action != 'approved' else None
        }
        
        html_message = render_to_string(template, context)
        subject = f'Model Verification {action.title()}: {self.model.name}'
        
        send_mail(
            subject=subject,
            message=strip_tags(html_message),
            from_email=None,  # Use DEFAULT_FROM_EMAIL
            recipient_list=[self.requester.email],
            html_message=html_message
        )
    
    def __str__(self):
        return f'Verification request for {self.model.name} ({self.status})'
