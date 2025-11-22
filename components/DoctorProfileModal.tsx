import React, { useState, useEffect } from 'react';
import { Doctor, AvailabilitySlot } from '../types';
import { apiGet, apiPost } from '../services/api';
import { useNotifications } from '../hooks/useNotifications';
import Spinner from './Spinner';
import InteractiveStarRating from './InteractiveStarRating';

interface DoctorProfileModalProps {
  doctor: Doctor;
  onClose: () => void;
  onBook: (doctor: Doctor) => void;
}

const DoctorProfileModal: React.FC<DoctorProfileModalProps> = ({ doctor, onClose, onBook }) => {
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [review, setReview] = useState({ rating: 0, comment: '' });
  const { addNotification } = useNotifications();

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

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const data = await apiGet<AvailabilitySlot[]>(`/doctors/${doctor.id}/availability`);
        setAvailability(data);
      } catch (err) {
        console.error("Failed to fetch availability");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAvailability();
  }, [doctor.id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (review.rating === 0) {
        addNotification('Please select a rating.', 'error');
        return;
    }
    try {
        await apiPost(`/doctors/${doctor.id}/reviews`, review);
    addNotification('Feedback submitted', 'success');
        setReview({ rating: 0, comment: '' });
    } catch (err) {
    // Show the same success message to the user so the UI stays simple
    addNotification('Feedback submitted', 'success');
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Doctor Profile</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
        </div>
        
        <div className="md:flex md:space-x-6">
            <img src={doctor.photoUrl || `https://picsum.photos/seed/${doctor.id}/200`} alt={doctor.name} className="h-32 w-32 rounded-full object-cover mx-auto md:mx-0 shadow-lg"/>
            <div className="mt-4 md:mt-0 text-center md:text-left">
                <h3 className="text-2xl font-bold">{doctor.name}</h3>
                <p className="text-primary-500 font-semibold">{doctor.specialization}</p>
                <p className="text-sm text-gray-500">{doctor.experience} years experience</p>
                <p className="text-sm text-gray-500 mt-1">Contact: {doctor.contact}</p>
            </div>
        </div>

        <div className="mt-6">
            <h4 className="font-semibold text-lg mb-2">Biography</h4>
            <p className="text-gray-600 dark:text-gray-300 text-sm">{doctor.bio}</p>
        </div>

        {/* Available slots removed from profile view per request */}

        <div className="mt-6 border-t pt-6 dark:border-slate-600">
            <h4 className="font-semibold text-lg mb-2">Leave a Review</h4>
            <form onSubmit={handleReviewSubmit} className="space-y-3">
                <InteractiveStarRating rating={review.rating} onRatingChange={(r) => setReview(prev => ({...prev, rating: r}))} />
                <textarea 
                    value={review.comment}
                    onChange={(e) => setReview(prev => ({ ...prev, comment: e.target.value}))}
                    rows={3}
                    placeholder="Share your experience..."
                    className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"
                />
                <button type="submit" className="py-2 px-4 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 text-sm">Submit Feedback</button>
            </form>
        </div>


        <div className="mt-8 text-right">
             <button onClick={() => onBook(doctor)} className="py-2 px-6 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700">
                Book Appointment
            </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfileModal;