export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',
  userUrl: 'http://localhost:8000/users',
  modelUrl: 'http://localhost:8000/aimodels',
  websocketUrl: 'ws://localhost:8000/ws',
  sentryDsn: '', // Add Sentry DSN if used
  features: {
    enableModelUpload: true,
    enableCommunityDiscussions: true,
    enableUserAchievements: true
  }
};
