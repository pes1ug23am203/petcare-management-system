import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Doctor } from '../types';
import { apiGet } from '../services/api';
import DoctorCard from '../components/DoctorCard';
import SkeletonLoader from '../components/SkeletonLoader';
import DoctorProfileModal from '../components/DoctorProfileModal';

const DoctorsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFilters] = useState({ name: '', specialization: 'All' });
  const [sortBy, setSortBy] = useState('rating_desc');
  
  const [favoriteDoctorIds, setFavoriteDoctorIds] = useState<Set<number>>(() => {
    const saved = localStorage.getItem('favoriteDoctors');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const navigate = useNavigate();

  const fetchDoctors = async () => {
    setIsLoading(true);
    try {
      const data = await apiGet<Doctor[]>('/doctors');
      setDoctors(data);
    } catch (err) {
      setError('Failed to fetch doctors. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  // Refresh doctors list when admin makes changes elsewhere
  useEffect(() => {
    const handler = () => { fetchDoctors(); };
    window.addEventListener('doctorsUpdated', handler as EventListener);
    return () => window.removeEventListener('doctorsUpdated', handler as EventListener);
  }, []);

  useEffect(() => {
    localStorage.setItem('favoriteDoctors', JSON.stringify(Array.from(favoriteDoctorIds)));
  }, [favoriteDoctorIds]);

  const toggleFavorite = (id: number) => {
    setFavoriteDoctorIds(prev => {
      const newFavs = new Set(prev);
      if (newFavs.has(id)) {
        newFavs.delete(id);
      } else {
        newFavs.add(id);
      }
      return newFavs;
    });
  };

  const specializations = useMemo(() => ['All', ...Array.from(new Set(doctors.map(d => d.specialization)))], [doctors]);
  
  // seeded values must match DoctorCard's deterministic display so sorting aligns with what user sees
  const seededFor = (doc: Doctor) => {
    const seed = Number(doc.id) || doc.name.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    const rand = (n: number) => {
      let x = Math.sin(seed + n) * 10000;
      return x - Math.floor(x);
    };
    const rating = Math.round((3 + rand(1) * 2) * 10) / 10; // 3.0 - 5.0
    const experience = 1 + Math.floor(rand(2) * 15); // 1 - 15
    return { rating, experience };
  };
  
  const filteredAndSortedDoctors = useMemo(() => {
    return doctors
      .filter(doc => {
        const nameMatch = doc.name.toLowerCase().includes(filters.name.toLowerCase());
        const specMatch = filters.specialization === 'All' || doc.specialization === filters.specialization;
        return nameMatch && specMatch;
      })
      .sort((a, b) => {
        const sa = seededFor(a);
        const sb = seededFor(b);
        switch (sortBy) {
          case 'rating_desc': return sb.rating - sa.rating;
          case 'rating_asc': return sa.rating - sb.rating;
          case 'exp_desc': return sb.experience - sa.experience;
          case 'exp_asc': return sa.experience - sb.experience;
          case 'name_asc': return a.name.localeCompare(b.name);
          case 'name_desc': return b.name.localeCompare(a.name);
          default: return 0;
        }
      });
  }, [doctors, filters, sortBy]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };
  
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-center">Our Expert Vets</h1>
      
      {/* Filters and Sorting */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
        <input type="text" name="name" placeholder="Search by name..." value={filters.name} onChange={handleFilterChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
        <select name="specialization" value={filters.specialization} onChange={handleFilterChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
          {specializations.map(spec => <option key={spec} value={spec}>{spec}</option>)}
        </select>
        <select name="sortBy" value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
            <option value="rating_desc">Rating (High to Low)</option>
            <option value="rating_asc">Rating (Low to High)</option>
            <option value="exp_desc">Experience (High to Low)</option>
            <option value="exp_asc">Experience (Low to High)</option>
            <option value="name_asc">Name (A-Z)</option>
            <option value="name_desc">Name (Z-A)</option>
        </select>
      </div>

      {error && <p className="text-red-500 text-center">{error}</p>}
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonLoader key={i} className="h-64" />)
        ) : (
          filteredAndSortedDoctors.map((doctor) => (
            <DoctorCard 
                key={doctor.id} 
                doctor={doctor} 
                isFavorite={favoriteDoctorIds.has(doctor.id)}
                onToggleFavorite={toggleFavorite}
                onViewProfile={setSelectedDoctor}
                onBook={() => navigate('/appointments')}
            />
          ))
        )}
      </div>
       {filteredAndSortedDoctors.length === 0 && !isLoading && (
        <p className="text-center text-gray-500 dark:text-gray-400 col-span-full mt-8">No doctors match your criteria.</p>
      )}

      {selectedDoctor && (
        <DoctorProfileModal 
            doctor={selectedDoctor}
            onClose={() => setSelectedDoctor(null)}
            onBook={() => navigate('/appointments')}
        />
      )}
    </div>
  );
};

export default DoctorsPage;
