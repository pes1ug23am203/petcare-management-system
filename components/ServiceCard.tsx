
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Service } from '../types';

interface ServiceCardProps {
  service: Service;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300">
      <div className="p-6">
        <h3 className="text-xl font-bold text-primary-600 dark:text-primary-400 mb-2">{service.name}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 h-24 overflow-auto">{service.description}</p>
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-800 dark:text-white">${(typeof service.cost === 'number' ? service.cost : parseFloat(service.cost) || 0).toFixed(2)}</span>
          <button
            onClick={() => navigate('/appointments')}
            className="py-2 px-4 bg-primary-500 text-white font-semibold rounded-lg shadow-md hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-opacity-75"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
