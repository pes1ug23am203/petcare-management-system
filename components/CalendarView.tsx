import React, { useState, useMemo } from 'react';
import { Appointment } from '../types';

interface CalendarViewProps {
    appointments: Appointment[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ appointments }) => {
    const today = new Date();
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

    const appointmentsByDate = useMemo(() => {
        const map = new Map<string, number>();
        appointments.forEach(app => {
            if (app.appointmentTime) {
                const date = new Date(app.appointmentTime).toDateString();
                map.set(date, (map.get(date) || 0) + 1);
            }
        });
        return map;
    }, [appointments]);

    const changeMonth = (offset: number) => {
        const newDate = new Date(currentYear, currentMonth + offset, 1);
        setCurrentMonth(newDate.getMonth());
        setCurrentYear(newDate.getFullYear());
    };

    return (
        <div className="p-4 bg-white dark:bg-slate-700 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-600">&larr;</button>
                <h3 className="font-bold text-lg">{new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-600">&rarr;</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 dark:text-gray-400">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="font-semibold">{day}</div>)}
                {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`}></div>)}
                {Array.from({ length: daysInMonth }).map((_, day) => {
                    const date = new Date(currentYear, currentMonth, day + 1);
                    const dateString = date.toDateString();
                    const hasAppointment = appointmentsByDate.has(dateString);
                    return (
                        <div key={day} className={`py-1 rounded-full relative ${date.toDateString() === today.toDateString() ? 'bg-primary-500 text-white' : ''} ${hasAppointment ? 'font-bold' : ''}`}>
                            {day + 1}
                            {hasAppointment && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-red-500 rounded-full"></div>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarView;
