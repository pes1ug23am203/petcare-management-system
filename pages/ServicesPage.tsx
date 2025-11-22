import React, { useState, useEffect, useMemo } from 'react';
import { Service } from '../types';
import { apiGet } from '../services/api';
import ServiceCard from '../components/ServiceCard';
import Spinner from '../components/Spinner';

const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    const fetchServices = async () => {
      try {
        console.log('Fetching services from /services...');
        const data = await apiGet<Service[]>('/services');
        console.log('Services fetched successfully:', data);
        setServices(data || []);
      } catch (err) {
        console.error('Error fetching services:', err);
        setError(`Failed to fetch services: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setIsLoading(false);
      }
    };
    fetchServices();
  }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(services.map(s => s.category)))], [services]);

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All') return services;
    return services.filter(s => s.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4 text-center">Our Services</h1>
      
      <div className="flex justify-center flex-wrap gap-2 mb-8">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`py-2 px-4 rounded-full text-sm font-semibold transition-colors ${
              activeCategory === category
                ? 'bg-primary-500 text-white'
                : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {isLoading && <Spinner />}
      {error && <p className="text-red-500 text-center">{error}</p>}
      {!isLoading && !error && (
        <>
        {filteredServices.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
            ))}
            </div>
        ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 mt-8">No services found for this category.</p>
        )}
        </>
      )}
    </div>
  );
};

export default ServicesPage;