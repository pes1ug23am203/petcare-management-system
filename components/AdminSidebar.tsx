import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const AdminSidebar: React.FC = () => {
    const location = useLocation();
    const currentTab = new URLSearchParams(location.search).get('tab') || 'appointments';
    
    const links = [
        { name: 'Appointments', path: 'appointments', icon: '📅' },
        { name: 'Services', path: 'services', icon: '🩺' },
        { name: 'Broadcast', path: 'broadcast', icon: '📢' },
    ];

    const baseLinkClass = "flex items-center p-3 my-1 rounded-lg transition-colors";
    const activeLinkClass = "bg-primary-500 text-white";
    const inactiveLinkClass = "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700";

    return (
        <aside className="w-64 bg-white dark:bg-slate-800 shadow-md h-full flex-shrink-0">
            <div className="p-4">
                <h2 className="text-xl font-bold text-primary-600 dark:text-primary-400">Admin Panel</h2>
            </div>
            <nav className="p-2">
                {links.map(link => (
                    <NavLink
                        key={link.path}
                        to={`/admin?tab=${link.path}`}
                        className={`${baseLinkClass} ${currentTab === link.path ? activeLinkClass : inactiveLinkClass}`}
                    >
                        <span className="mr-3 text-xl">{link.icon}</span>
                        <span className="font-medium">{link.name}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default AdminSidebar;