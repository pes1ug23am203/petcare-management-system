import React, { useState, useEffect } from 'react';
import { Appointment, Doctor, AvailabilitySlot } from '../types';
import { apiGet } from '../services/api';
import Spinner from './Spinner';

interface RescheduleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (appointmentId: number, newSlotId: number, newDoctorId: number) => void;
    appointment: Appointment | null;
    doctors: Doctor[];
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({ isOpen, onClose, onSave, appointment, doctors }) => {
    const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
    const [selectedSlotId, setSelectedSlotId] = useState<string>('');
    const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (appointment) {
            setSelectedDoctorId(String(appointment.doctorId));
        }
    }, [appointment]);

    useEffect(() => {
        const fetchAvailability = async () => {
            if (!selectedDoctorId) {
                setAvailability([]);
                return;
            }
            setIsLoading(true);
            try {
                const slots = await apiGet<AvailabilitySlot[]>(`/doctors/${selectedDoctorId}/availability`);
                setAvailability(slots);
            } catch (error) {
                console.error("Failed to fetch availability");
                setAvailability([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAvailability();
    }, [selectedDoctorId]);

    if (!isOpen || !appointment) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedSlotId) {
            onSave(appointment.id, parseInt(selectedSlotId), parseInt(selectedDoctorId));
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">Reschedule Appointment</h2>
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">Rescheduling for <span className="font-semibold">{appointment.petName}</span>.</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Doctor</label>
                        <select
                            value={selectedDoctorId}
                            onChange={(e) => {
                                setSelectedDoctorId(e.target.value);
                                setSelectedSlotId(''); // Reset slot on doctor change
                            }}
                            className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"
                        >
                            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Available Slot</label>
                        {isLoading ? <Spinner /> : (
                            <select
                                value={selectedSlotId}
                                onChange={(e) => setSelectedSlotId(e.target.value)}
                                disabled={!selectedDoctorId || availability.filter(s => !s.isBooked).length === 0}
                                className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 disabled:opacity-50"
                            >
                                <option value="">Select a time slot</option>
                                {availability.map(s => {
                                  const dateObj = new Date(s.date);
                                  const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                  const timeStr = s.startTime ? s.startTime.substring(0, 5) : '00:00';
                                  const isBooked = s.isBooked;
                                  return (
                                    <option 
                                      key={s.id} 
                                      value={s.id}
                                      disabled={isBooked}
                                    >
                                      {dateStr} @ {timeStr}{isBooked ? ' (Booked)' : ''}
                                    </option>
                                  );
                                })}
                            </select>
                        )}
                    </div>
                     <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" disabled={!selectedSlotId} className="py-2 px-4 rounded-md bg-primary-600 text-white hover:bg-primary-700 disabled:bg-gray-400">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RescheduleModal;
