import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Doctor, Service, Appointment } from '../types';
import { apiGet, apiPost, apiPut, apiDelete, apiPatch } from '../services/api';
import Spinner from '../components/Spinner';
import { useNotifications } from '../hooks/useNotifications';
import Pagination from '../components/Pagination';
import CrudModal from '../components/CrudModal';

const AdminDashboard: React.FC = () => {
    const location = useLocation();
    const { addNotification } = useNotifications();

    const getTabFromQuery = useCallback(() => {
        const params = new URLSearchParams(location.search);
        return params.get('tab') || 'appointments';
    }, [location.search]);

    const [activeTab, setActiveTab] = useState(getTabFromQuery());
    const [data, setData] = useState<{ doctors: Doctor[], services: Service[], appointments: Appointment[] }>({
        doctors: [], services: [], appointments: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        const tab = getTabFromQuery();
        setActiveTab(tab);
        setCurrentPage(1);
    }, [location.search, getTabFromQuery]);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [services, appointments] = await Promise.all([
                apiGet<Service[]>('/admin/services'),
                apiGet<Appointment[]>('/admin/appointments')
            ]);
            setData({ doctors: [], services, appointments });
        } catch (err) { setError('Failed to fetch dashboard data.'); } 
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);
    
    const handleSave = async (itemData: any, type: 'service') => {
        const path = `/admin/${type}s`;
        try {
            if (itemData.id) await apiPut(`${path}/${itemData.id}`, itemData);
            else await apiPost(path, itemData);
            addNotification(`✓ ${type.charAt(0).toUpperCase() + type.slice(1)} saved successfully!`, 'success');
            fetchData();
            // notify front-end listeners that data changed so other pages can refresh
            if (type === 'service') window.dispatchEvent(new CustomEvent('servicesUpdated'));
        } catch(err) {
            addNotification(`❌ Failed to save ${type}.`, 'error');
        } finally {
            setIsModalOpen(false);
            setEditingItem(null);
        }
    };
    
    const handleDelete = async (id: number, type: 'service') => {
        if(window.confirm(`Are you sure you want to delete this ${type}?`)) {
            try {
                await apiDelete(`/admin/${type}s/${id}`);
                addNotification(`✓ ${type.charAt(0).toUpperCase() + type.slice(1)} deleted.`, 'success');
                fetchData();
                if (type === 'service') window.dispatchEvent(new CustomEvent('servicesUpdated'));
            } catch(err) {
                addNotification(`❌ Failed to delete ${type}.`, 'error');
            }
        }
    };

    const handleAppointmentStatusChange = async (id: number, newStatus: string) => {
        try {
            await apiPatch(`/appointments/${id}`, { status: newStatus });
            addNotification(`✓ Appointment status updated to ${newStatus}!`, 'success');
            fetchData();
        } catch(err) {
            addNotification(`❌ Failed to update appointment status.`, 'error');
        }
    };

    const handleCancelAppointment = async (id: number) => {
        if(window.confirm('Cancel this appointment?')) {
            try {
                await apiPatch(`/appointments/${id}`, { status: 'Cancelled' });
                addNotification('✓ Appointment cancelled.', 'success');
                fetchData();
            } catch(err) {
                addNotification('❌ Failed to cancel appointment.', 'error');
            }
        }
    };

    const handleBroadcast = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const message = (e.currentTarget.elements.namedItem('message') as HTMLTextAreaElement).value;
        if(message) {
            console.log(`Broadcasting message: "${message}" to all users.`);
            addNotification("Broadcast sent!", 'info');
            e.currentTarget.reset();
        }
    }
    
    const renderContent = () => {
        if (loading) return <Spinner />;
        if (error) return <p className="text-red-500 text-center">{error}</p>;

        const tableData = {
            services: data.services,
            appointments: data.appointments
        }[activeTab as 'services' | 'appointments'];

        const paginatedData = tableData ? tableData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage) : [];

        const renderTable = (headers: {key: string, label: string}[], rows: any[], type: 'service' | 'appointment') => (
            <>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700">
                        <tr>
                            {headers.map(h => <th key={h.key} className="py-3 px-6">{h.label}</th>)}
                            <th className="py-3 px-6 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(row => (
                            <tr key={row.id} className="bg-white border-b dark:bg-gray-800">
                                {headers.map(h => (
                                  <td key={h.key} className="py-4 px-6">
                                    {h.key === 'cost' ? `$${Number(row[h.key] || 0).toFixed(2)}` : 
                                     h.key === 'status' ? (
                                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                        row[h.key] === 'Scheduled' ? 'bg-blue-200 text-blue-800' :
                                        row[h.key] === 'Completed' ? 'bg-green-200 text-green-800' :
                                        row[h.key] === 'Cancelled' ? 'bg-red-200 text-red-800' :
                                        'bg-gray-200 text-gray-800'
                                      }`}>
                                        {row[h.key]}
                                      </span>
                                    ) : row[h.key]}
                                  </td>
                                ))}
                                <td className="py-4 px-6 space-x-2 text-right">
                                    {type === 'service' ? (
                                      <>
                                        <button onClick={() => { setEditingItem(row); setIsModalOpen(true); }} className="text-blue-500 hover:underline text-xs font-semibold">Edit</button>
                                        <button onClick={() => handleDelete(row.id, type)} className="text-red-500 hover:underline text-xs font-semibold">Delete</button>
                                      </>
                                    ) : (
                                      <>
                                        {row.status === 'Scheduled' && (
                                          <>
                                            <button onClick={() => handleAppointmentStatusChange(row.id, 'Completed')} className="text-green-600 hover:underline text-xs font-semibold">Complete</button>
                                            <button onClick={() => handleCancelAppointment(row.id)} className="text-red-600 hover:underline text-xs font-semibold">Cancel</button>
                                          </>
                                        )}
                                        {row.status !== 'Scheduled' && (
                                          <span className="text-gray-500 text-xs italic">{row.status === 'Cancelled' ? 'Cancelled' : 'Completed'}</span>
                                        )}
                                      </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {tableData && tableData.length > itemsPerPage && <Pagination currentPage={currentPage} totalPages={Math.ceil(tableData.length / itemsPerPage)} onPageChange={setCurrentPage} />}
            </>
        );

        switch (activeTab) {
            case 'services': return renderTable([{key: 'name', label: 'Name'}, {key: 'cost', label: 'Cost'}], paginatedData, 'service');
            case 'appointments': return renderTable([{key: 'petName', label: 'Pet'}, {key: 'ownerName', label: 'Owner'}, {key: 'appointmentTime', label: 'Date'}, {key: 'status', label: 'Status'}], paginatedData, 'appointment');
            case 'broadcast':
                return <div>
                    <h3 className="text-xl font-bold mb-4">Send Broadcast Notification</h3>
                    <form onSubmit={handleBroadcast} className="bg-white dark:bg-slate-700 p-4 rounded-lg shadow space-y-4">
                        <textarea name="message" required rows={4} placeholder="Enter your announcement..." className="w-full p-2 border rounded dark:bg-slate-600 focus:ring-primary-500 focus:border-primary-500"></textarea>
                        <button type="submit" className="py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700">Send to All Users</button>
                    </form>
                </div>
            default: return <p>Select a tab to view content.</p>;
        }
    };
    
    const modalConfig = {
        services: { onSave: (s: any) => handleSave(s, 'service'), title: editingItem ? 'Edit Service' : 'Add Service', fields: [{ name: 'name', label: 'Name', type: 'text' }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'cost', label: 'Cost', type: 'number' }] },
    }[activeTab as 'services'];
    
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard: <span className="capitalize">{activeTab}</span></h1>
            
            {/* Navigation Tabs */}
            <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap gap-2">
                    {(() => {
                        const baseTabs = ['appointments', 'services', 'broadcast'];
                        return baseTabs.map(tab => (
                            tab
                        ));
                    })().map(tab => (
                        <button
                            key={tab}
                            onClick={() => {
                                setActiveTab(tab);
                                setCurrentPage(1);
                            }}
                            className={`px-4 py-2 rounded-t-lg font-semibold transition-all ${
                                activeTab === tab
                                    ? 'bg-primary-600 text-white border-b-2 border-primary-600'
                                    : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                            }`}
                        >
                            {tab === 'appointments' && '📅 ' }
                            {tab === 'services' && '🏥 ' }
                            {tab === 'broadcast' && '📢 ' }
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="mt-4 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
                {renderContent()}
            </div>
            {modalConfig && <CrudModal isOpen={isModalOpen} onClose={() => {setIsModalOpen(false); setEditingItem(null);}} {...modalConfig} item={editingItem} />}
        </div>
    );
};

export default AdminDashboard;