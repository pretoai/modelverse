from django.contrib import admin
from .models import SystemLog, AuditTrail, PerformanceMetric

# Register your models here.

@admin.register(SystemLog)
class SystemLogAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'level', 'source', 'message', 'user')
    list_filter = ('level', 'source', 'timestamp')
    search_fields = ('message', 'details', 'user__username')
    readonly_fields = ('id', 'timestamp')
    ordering = ('-timestamp',)

@admin.register(AuditTrail)
class AuditTrailAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'action_type', 'resource_type', 'user')
    list_filter = ('action_type', 'resource_type', 'timestamp')
    search_fields = ('description', 'changes', 'user__username')
    readonly_fields = ('id', 'timestamp')
    ordering = ('-timestamp',)

@admin.register(PerformanceMetric)
class PerformanceMetricAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'metric_type', 'value', 'resource_type')
    list_filter = ('metric_type', 'resource_type', 'timestamp')
    search_fields = ('metric_type', 'resource_type', 'user__username')
    readonly_fields = ('id', 'timestamp')
    ordering = ('-timestamp',)
