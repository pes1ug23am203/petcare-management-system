import React, { useMemo } from 'react';
import { Doctor } from '../types';
import StarRating from './StarRating';

interface DoctorCardProps {
  doctor: Doctor;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onViewProfile: (doctor: Doctor) => void;
  onBook: (doctor: Doctor) => void;
}


const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, isFavorite, onToggleFavorite, onViewProfile, onBook }) => {
  const seeded = useMemo(() => {
    // deterministic pseudo-random based on doctor id so values are stable per doctor
    const seed = Number(doctor.id) || doctor.name.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    const rand = (n: number) => {
      // simple LCG-like deterministic function
      let x = Math.sin(seed + n) * 10000;
      return x - Math.floor(x);
    };
    const rating = Math.round((3 + rand(1) * 2) * 10) / 10; // 3.0 - 5.0 one decimal
    const experience = 1 + Math.floor(rand(2) * 15); // 1 - 15 years
    // also derive a display-first-name and alternate photo seed
    const firstNames = ['Alex','Jordan','Taylor','Morgan','Jamie','Casey','Riley','Avery','Cameron','Harper'];
    const alias = firstNames[Math.floor(rand(3) * firstNames.length)];
    const displayName = `${alias} ${doctor.name.split(' ').slice(1).join(' ') || doctor.name}`;
    const altPhotoSeed = `doctor-${doctor.id}-alt`;
    return { rating, experience, displayName, altPhotoSeed };
  }, [doctor.id, doctor.name]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden transition-shadow duration-300 hover:shadow-xl relative">
       <button
            onClick={() => onToggleFavorite(doctor.id)}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm"
            aria-label="Toggle Favorite"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-colors ${isFavorite ? 'text-red-500' : 'text-gray-400'}`} viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
        </button>
      <div className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <img
            className="h-20 w-20 rounded-full object-cover"
            src={doctor.photoUrl || `https://picsum.photos/seed/${seeded.altPhotoSeed}/200`}
            alt={doctor.name}
          />
          <div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{seeded.displayName}</h3>
            <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary-600 bg-primary-200 dark:bg-primary-900 dark:text-primary-300">
                {doctor.specialization}
            </span>
          </div>
        </div>

    <StarRating rating={seeded.rating} />
        
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
      {seeded.experience} years of experience
    </p>

        <div className="mt-4 flex space-x-2">
            <button
                onClick={() => onViewProfile(doctor)}
                className="flex-1 py-2 px-4 text-sm bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600"
            >
                View Profile
            </button>
            <button
                onClick={() => onBook(doctor)}
                className="flex-1 py-2 px-4 text-sm bg-primary-500 text-white font-semibold rounded-lg shadow-md hover:bg-primary-600"
            >
                Book Now
            </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;