import React, { useState, useEffect, useMemo } from 'react';
import { Notification as NotificationType } from '../types';
import { apiGet, apiPatch } from '../services/api';
import Spinner from '../components/Spinner';

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'All' | NotificationType['type']>('All');

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await apiGet<NotificationType[]>('/notification');
        data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNotifications(data);
      } catch (err) {
        setError('Failed to fetch notifications.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
    // Simulate real-time notifications
    const interval = setInterval(fetchNotifications, 30000); // fetch every 30 seconds
    return () => clearInterval(interval);

  }, []);

  const handleMarkAsRead = async (id: number) => {
    // Optimistic update
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    try {
        await apiPatch(`/notification/${id}`, { isRead: true });
        // Broadcast to other components (Header) that notification count changed
        window.dispatchEvent(new CustomEvent('notificationCountChanged', { detail: { timestamp: Date.now() } }));
    } catch(err) {
        // Revert on failure
        setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: false } : n));
        alert('Could not mark as read. Please try again.');
    }
  };

  const filteredNotifications = useMemo(() => {
    if (activeTab === 'All') return notifications;
    return notifications.filter(n => n.type === activeTab);
  }, [notifications, activeTab]);

  const tabs: ('All' | NotificationType['type'])[] = ['All', 'Appointment', 'Payment', 'Reminder', 'System'];

  const getIconForType = (type: NotificationType['type']) => {
    switch(type) {
        case 'Appointment': return '📅';
        case 'Payment': return '💳';
        case 'Reminder': return '⏰';
        case 'System': return '⚙️';
        default: return '🔔';
    }
  }

  if (isLoading) return <Spinner />;
  if (error) return <p className="text-red-500 text-center">{error}</p>;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-center">Notifications</h1>
      
      <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
          <ul className="flex flex-wrap -mb-px text-sm font-medium text-center">
              {tabs.map(tab => (
                  <li key={tab} className="mr-2">
                      <button onClick={() => setActiveTab(tab)} className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === tab ? 'border-primary-500 text-primary-600' : 'border-transparent hover:text-gray-600 hover:border-gray-300'}`}>
                         {tab}
                      </button>
                  </li>
              ))}
          </ul>
      </div>

      <div className="space-y-4">
        {filteredNotifications.length > 0 ? filteredNotifications.map(notification => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-md transition-colors flex items-start gap-4 ${
              notification.isRead ? 'bg-white dark:bg-slate-800 opacity-70' : 'bg-blue-50 dark:bg-blue-900/50'
            }`}
          >
            <div className="text-2xl">{getIconForType(notification.type)}</div>
            <div className="flex-grow">
              <p className="text-gray-700 dark:text-gray-300">{notification.message}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>
            {!notification.isRead && (
              <button
                onClick={() => handleMarkAsRead(notification.id)}
                className="text-sm text-blue-600 hover:underline ml-4 flex-shrink-0"
                title="Mark as read"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>
        )) : <p className="text-center text-gray-500 dark:text-gray-400 py-10">You have no new notifications in this category.</p>}
      </div>
    </div>
  );
};

export default NotificationsPage;
