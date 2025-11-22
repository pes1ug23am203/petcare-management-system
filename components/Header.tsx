import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { apiGet } from '../services/api';
import { Notification } from '../types';

const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  // Fetch unread notification count
  const fetchNotificationCount = useEffect(() => {
    const loadCount = async () => {
      try {
        const notifications = await apiGet<Notification[]>('/notification');
        const unreadCount = notifications.filter(n => !n.isRead).length;
        setNotificationCount(unreadCount);
      } catch (err) {
        console.error('Failed to fetch notification count:', err);
      }
    };

    loadCount();
    // Poll every 10 seconds for notification count changes
    const interval = setInterval(loadCount, 10000);

    // Listen for broadcast events from NotificationsPage
    const handleNotificationChange = () => {
      loadCount();
    };
    window.addEventListener('notificationCountChanged', handleNotificationChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener('notificationCountChanged', handleNotificationChange);
    };
  }, []);

  const navLinks = [
    { path: '/', name: 'Home' },
    { path: '/services', name: 'Services' },
    { path: '/doctors', name: 'Doctors' },
    { path: '/appointments', name: 'Appointments' },
    { path: '/pets', name: 'My Pets' },
    { path: '/payments', name: 'Payments' },
    { path: '/notifications', name: 'Notifications' },
    { path: '/admin', name: 'Dashboard' },
  ];

  const linkClasses = "px-3 py-2 rounded-md text-sm font-medium transition-colors";
  const activeLinkClasses = "bg-primary-500 text-white";
  const inactiveLinkClasses = "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700";

  const mobileLinkClasses = "block px-3 py-2 rounded-md text-base font-medium";

  return (
    <header className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
             <NavLink to="/" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              PetCare 🐾
            </NavLink>
          </div>
          <div className="hidden md:flex items-center justify-center flex-1 px-4">
              <div className="w-full max-w-md">
                  <input
                      type="search"
                      placeholder="Search doctors, services, pets..."
                      className="w-full px-4 py-2 text-sm border rounded-full bg-gray-100 dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500"
                  />
              </div>
          </div>
          <nav className="hidden md:block">
            <div className="ml-4 flex items-baseline space-x-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `${linkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses} relative`
                  }
                >
                  {link.name}
                  {link.name === 'Notifications' && notificationCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {notificationCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
          <div className="ml-4 flex items-center">
            <ThemeToggle />
            <div className="md:hidden ml-2">
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    type="button"
                    className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                    aria-controls="mobile-menu"
                    aria-expanded="false"
                >
                    <span className="sr-only">Open main menu</span>
                    {isMobileMenuOpen ? (
                        <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    )}
                </button>
            </div>
          </div>
        </div>
      </div>
      {isMobileMenuOpen && (
        <div className="md:hidden" id="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                 {navLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                   onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `${mobileLinkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses} relative`
                  }
                >
                  {link.name}
                  {link.name === 'Notifications' && notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center text-xs">
                      {notificationCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
        </div>
      )}
    </header>
  );
};

export default Header;