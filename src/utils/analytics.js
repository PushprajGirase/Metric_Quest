export const trackEvent = (eventName, data = {}) => {
  const event = { eventName, data, timestamp: new Date().toISOString() };
  console.log('[MetricQuest Event]', event);
  const events = JSON.parse(localStorage.getItem('metricquest_events') || '[]');
  events.push(event);
  localStorage.setItem('metricquest_events', JSON.stringify(events));
};
