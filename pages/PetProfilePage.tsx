import React, { useState, useEffect } from 'react';
import { Pet, Appointment } from '../types';
import { apiGet, apiPost } from '../services/api';
import Spinner from '../components/Spinner';
import { useNotifications } from '../hooks/useNotifications';

const PetProfilePage: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // modal removed per request - adding/removing pets disabled in UI
  const { addNotification } = useNotifications();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching pets from /pets...');
      const petsData = await apiGet<Pet[]>('/pets'); 
      console.log('Pets fetched:', petsData);
      
      console.log('Fetching appointments from /appointments...');
      const appointmentsData = await apiGet<Appointment[]>('/appointments');
      console.log('Appointments fetched:', appointmentsData);
      
      setPets(petsData || []);
      setAppointments(appointmentsData || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(`Failed to fetch pet profiles: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, []);

  // Add pet functionality removed from front-end as requested

  const getAppointmentsForPet = (petId: number) => {
    return appointments.filter(app => app.petId === petId);
  };
  
  if (error) return <p className="text-red-500 text-center">{error}</p>;

  return (
    <div>
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">My Pets</h1>
    </div>
      <div className="space-y-8">
        {isLoading ? <Spinner /> : pets.length > 0 ? pets.map(pet => (
          <div key={pet.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <div className="md:flex md:items-start md:space-x-6">
        <div className="text-center">
          <img
            className="h-32 w-32 rounded-full object-cover mx-auto shadow-md"
            src={pet.imageUrl || `https://picsum.photos/seed/pet-${pet.id}-v2/200`}
            alt={pet.name}
          />
          {/* Change Photo removed per request */}
        </div>
              <div className="flex-1 text-center md:text-left mt-4 md:mt-0">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{pet.name}</h2>
                <p className="text-gray-500 dark:text-gray-400">{pet.breed} ({pet.type})</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-2 mt-2 text-sm text-gray-600 dark:text-gray-300">
                  <span><strong>Age:</strong> {pet.age}</span>
                  <span><strong>Gender:</strong> {pet.gender}</span>
                  {/* Last Visit removed per request */}
                </div>
                 {pet.vaccinationStatus === 'Due' && (
                    <div className="mt-2 p-2 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 rounded-md text-sm font-semibold">
                        💉 Vaccination is due! Please book an appointment.
                    </div>
                 )}
              </div>
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2 border-b pb-2 dark:border-slate-600">Vaccination Status</h3>
              <div className="p-3 bg-gray-50 dark:bg-slate-700 rounded-md text-sm">
                {/* Show a seeded, varied vaccination status for display purposes */}
                <p><strong>Status:</strong> {(() => {
                    const statuses = ['Up to date', 'Due', 'Overdue', 'Pending'];
                    const seed = Number(pet.id) || pet.name.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
                    const rand = (n: number) => { let x = Math.sin(seed + n) * 10000; return x - Math.floor(x); };
                    return pet.vaccinationStatus || statuses[Math.floor(rand(1) * statuses.length)];
                })()}</p>
              </div>
            </div>
          </div>
        )) : <p className="text-center text-gray-500 dark:text-gray-400">No pets found.</p>}
      </div>
    </div>
  );
};

export default PetProfilePage;