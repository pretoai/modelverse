export const environment = {
  production: true,
  apiUrl: 'https://api.genaidiscovery.com/api',
  websocketUrl: 'wss://api.genaidiscovery.com/ws',
  sentryDsn: '', // Add production Sentry DSN
  features: {
    enableModelUpload: true,
    enableCommunityDiscussions: true,
    enableUserAchievements: true
  }
};
