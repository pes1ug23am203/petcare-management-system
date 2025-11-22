import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Appointment, Doctor, Service, AvailabilitySlot } from '../types';
import { apiGet, apiPost, apiPatch } from '../services/api';
import Spinner from '../components/Spinner';
import { useNotifications } from '../hooks/useNotifications';
import Pagination from '../components/Pagination';
import CalendarView from '../components/CalendarView';
import RescheduleModal from '../components/RescheduleModal';


const AppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [formIsLoading, setFormIsLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const { addNotification } = useNotifications();
  
  const [formData, setFormData] = useState({
    ownerName: '', ownerEmail: '', ownerPhone: '',
    petName: '', petType: '', petBreed: '', petAge: '', petGender: 'Male',
    doctorId: '', serviceId: '', slotId: ''
  });

  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState<Appointment | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  const fetchInitialData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [appointmentsData, doctorsData, servicesData] = await Promise.all([
        apiGet<Appointment[]>('/appointments'),
        apiGet<Doctor[]>('/doctors'),
        apiGet<Service[]>('/services')
      ]);
      setAppointments(appointmentsData);
      setDoctors(doctorsData);
      setServices(servicesData);
    } catch (err) {
      setError('Failed to load page data. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);
  
  const handleCancelAppointment = async (id: number) => {
    if(window.confirm('Are you sure you want to cancel this appointment?')) {
        try {
            await apiPatch(`/appointments/${id}`, { status: 'Cancelled' });
            addNotification('Appointment cancelled.', 'success');
            fetchInitialData();
        } catch(err) {
            addNotification('Failed to cancel appointment.', 'error');
        }
    }
  }

  const handleRescheduleSave = async (appointmentId: number, newSlotId: number, newDoctorId: number) => {
    try {
        await apiPatch(`/appointments/${appointmentId}`, { slotId: newSlotId, doctorId: newDoctorId });
        addNotification('Appointment rescheduled successfully!', 'success');
        // Wait a moment for database to update, then fetch fresh data
        setTimeout(() => {
          fetchInitialData();
        }, 500);
    } catch (err) {
        addNotification('Failed to reschedule appointment.', 'error');
    } finally {
        setIsRescheduleModalOpen(false);
        setAppointmentToReschedule(null);
    }
  };


  const handleDoctorChange = async (doctorId: string) => {
    setFormData(prev => ({ ...prev, doctorId, slotId: '' }));
    if (!doctorId) {
        setAvailability([]);
        return;
    }
    try {
        setSlotsLoading(true);
        const slots = await apiGet<AvailabilitySlot[]>(`/doctors/${doctorId}/availability`);
        setAvailability(slots);
    } catch (err) {
        addNotification('Could not fetch slots for this doctor.', 'error');
    } finally {
        setSlotsLoading(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Helper function to format time safely
  const formatTime = (timeStr: string) => {
    try {
      // timeStr is in format "HH:MM:SS"
      const [hours, minutes] = timeStr.split(':');
      const hour = parseInt(hours, 10);
      const min = parseInt(minutes, 10);
      return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    } catch (e) {
      return timeStr;
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.doctorId || !formData.slotId) {
      addNotification('Please select a doctor and time slot', 'error');
      return;
    }
    
    setFormIsLoading(true);
    try {
      await apiPost('/appointments', { 
        ...formData, 
        petAge: formData.petAge ? Number(formData.petAge) : null,
        slotId: Number(formData.slotId),
        doctorId: Number(formData.doctorId),
        serviceId: formData.serviceId ? Number(formData.serviceId) : null
      });
      addNotification('Appointment booked successfully! ✓', 'success');
      
      // Reset form
      setFormData({
        ownerName: '', ownerEmail: '', ownerPhone: '',
        petName: '', petType: '', petBreed: '', petAge: '', petGender: 'Male',
        doctorId: '', serviceId: '', slotId: ''
      });
      setAvailability([]);
      
      // Refresh appointments list and wait a moment
      setTimeout(() => {
        fetchInitialData();
      }, 1000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
      addNotification(`Failed to book appointment: ${errorMessage}`, 'error');
    } finally {
      setFormIsLoading(false);
    }
  };
  
  const estimatedCost = useMemo(() => {
    const service = services.find(s => s.id === parseInt(formData.serviceId));
    return service ? service.cost : 0;
  }, [formData.serviceId, services]);

  const totalPages = Math.ceil(appointments.length / itemsPerPage);
  const paginatedAppointments = appointments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-12">
      {/* Booking Form */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center">Book an Appointment</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <fieldset className="border p-4 rounded-lg dark:border-slate-600">
              <legend className="px-2 font-semibold">Owner Details</legend>
              <div className="space-y-4">
                <input type="text" name="ownerName" placeholder="Full Name" required value={formData.ownerName} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
                <input type="email" name="ownerEmail" placeholder="Email" required value={formData.ownerEmail} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
                <input type="tel" name="ownerPhone" placeholder="Phone Number" required value={formData.ownerPhone} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
              </div>
            </fieldset>
            <fieldset className="border p-4 rounded-lg dark:border-slate-600">
              <legend className="px-2 font-semibold">Pet Details</legend>
              <div className="space-y-4">
                <input type="text" name="petName" placeholder="Pet's Name" required value={formData.petName} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
                <input type="text" name="petType" placeholder="Type (e.g., Dog, Cat)" required value={formData.petType} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
                <input type="text" name="petBreed" placeholder="Breed" required value={formData.petBreed} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
                <div className="flex gap-4">
                    <input type="number" name="petAge" placeholder="Age" required value={formData.petAge} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
                    <select name="petGender" value={formData.petGender} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
                        <option>Male</option>
                        <option>Female</option>
                    </select>
                </div>
              </div>
            </fieldset>
          </div>
          <fieldset className="border p-4 rounded-lg dark:border-slate-600">
             <legend className="px-2 font-semibold">Appointment Details</legend>
             <div className="grid md:grid-cols-2 gap-4 mb-4">
                <select name="serviceId" required value={formData.serviceId} onChange={handleFormChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
                    <option value="">Select Service</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name} - ${s.cost}</option>)}
                </select>
                <select name="doctorId" required value={formData.doctorId} onChange={e => handleDoctorChange(e.target.value)} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
             </div>
             {slotsLoading ? (
                <p className="text-center text-gray-500">Loading available slots...</p>
             ) : availability.length > 0 ? (
                <div>
                  <label className="block text-sm font-semibold mb-2">Select a Slot (Next Week)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.entries(
                      availability.reduce((acc, slot) => {
                        if (!acc[slot.date]) acc[slot.date] = [];
                        acc[slot.date].push(slot);
                        return acc;
                      }, {} as Record<string, AvailabilitySlot[]>)
                    ).map(([date, slots]) => (
                      <div key={date} className="bg-blue-50 dark:bg-slate-700 p-2 rounded-lg border border-blue-200 dark:border-slate-600">
                        <p className="font-bold text-xs text-blue-900 dark:text-blue-300 mb-1">
                          {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </p>
                        <div className="space-y-1">
                          {(slots as AvailabilitySlot[]).map(slot => (
                            <label key={slot.id} className={`flex items-center text-xs cursor-pointer rounded px-2 py-1 transition-all ${
                              slot.isBooked 
                                ? 'opacity-60 cursor-not-allowed bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-700' 
                                : 'hover:bg-blue-100 dark:hover:bg-slate-600 border border-transparent'
                            }`}>
                              {slot.isBooked ? (
                                <span className="text-red-600 dark:text-red-400 font-bold mr-1 text-sm">⊗</span>
                              ) : (
                                <input 
                                  type="radio"
                                  name="slotId"
                                  value={slot.id}
                                  checked={formData.slotId === String(slot.id)}
                                  onChange={handleFormChange}
                                  disabled={slot.isBooked}
                                  className="mr-1"
                                />
                              )}
                              <span className={`${slot.isBooked ? 'text-red-600 dark:text-red-400 line-through' : 'text-gray-700 dark:text-gray-300'}`}>
                                {formatTime(slot.startTime)} {slot.isBooked && '(Booked)'}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
             ) : (
                <p className="text-gray-500">No available slots for next week. Please select a doctor.</p>
             )}
          </fieldset>
          {estimatedCost > 0 && (
             <p className="text-right font-semibold text-lg">Estimated Cost: ${estimatedCost.toFixed(2)}</p>
          )}
          <button type="submit" disabled={formIsLoading} className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700 disabled:bg-gray-400">
            {formIsLoading ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>
      </div>
      
       {/* Appointments View */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">My Appointments</h2>
            {isLoading ? <Spinner /> : error ? <p className="text-red-500 text-center">{error}</p> : (
                <>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="py-3 px-6">Pet Name</th>
                                <th scope="col" className="py-3 px-6">Service</th>
                                <th scope="col" className="py-3 px-6">Date & Time</th>
                                <th scope="col" className="py-3 px-6">Status</th>
                                <th scope="col" className="py-3 px-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedAppointments.map(app => (
                            <tr key={app.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                <td className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap dark:text-white">{app.petName}</td>
                                <td className="py-4 px-6">{services.find(s => s.id === app.serviceId)?.name}</td>
                                <td className="py-4 px-6">{new Date(app.appointmentTime).toLocaleString()}</td>
                                <td className="py-4 px-6">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${app.status === 'Scheduled' ? 'bg-blue-200 text-blue-800' : app.status === 'Completed' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                        {app.status}
                                    </span>
                                </td>
                                <td className="py-4 px-6 space-x-2">
                                    {app.status === 'Scheduled' && (
                                        <>
                                         <button onClick={() => { setAppointmentToReschedule(app); setIsRescheduleModalOpen(true); }} className="text-blue-500 hover:underline text-xs">Reschedule</button>
                                         <button onClick={() => handleCancelAppointment(app.id)} className="text-red-500 hover:underline text-xs">Cancel</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                </>
            )}
        </div>
        <div className="lg:col-span-1">
            <CalendarView appointments={appointments} />
        </div>
      </div>
       <RescheduleModal 
            isOpen={isRescheduleModalOpen}
            onClose={() => setIsRescheduleModalOpen(false)}
            onSave={handleRescheduleSave}
            appointment={appointmentToReschedule}
            doctors={doctors}
       />
    </div>
  );
};

export default AppointmentsPage;