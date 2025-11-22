import { useCallback, useEffect } from 'react';
import { useNotifications } from './useNotifications';

/**
 * Custom hook to broadcast notification count updates across the app
 * This allows Header and other components to stay in sync when notifications are marked as read
 */
export const useNotificationSync = () => {
  const { addNotification } = useNotifications();

  // Broadcast notification count change event
  const broadcastNotificationChange = useCallback(() => {
    const event = new CustomEvent('notificationCountChanged', { detail: { timestamp: Date.now() } });
    window.dispatchEvent(event);
  }, []);

  return { broadcastNotificationChange };
};
