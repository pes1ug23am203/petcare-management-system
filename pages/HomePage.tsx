
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../services/api';
import { Doctor } from '../types';

const HomePage: React.FC = () => {
    
    const stats = [
        { value: '10,000+', label: 'Pets Treated' },
        { value: '98%', label: 'Satisfied Owners' },
        { value: '15+', label: 'Expert Vets' },
        { value: '24/7', label: 'Support' },
    ];

    const services = [
        { name: 'General Checkup', icon: '🩺' },
        { name: 'Vaccinations', icon: '💉' },
        { name: 'Dental Care', icon: '🦷' },
        { name: 'Surgery', icon: '🔪' },
        { name: 'Grooming', icon: '✂️' },
        { name: 'Emergency Care', icon: '🚑' },
    ];

    return (
        <div className="space-y-16">
            {/* Hero Section */}
            <section
                className="relative bg-cover bg-center h-[60vh] rounded-xl overflow-hidden flex items-center justify-center text-center text-white"
                style={{ backgroundImage: "url('https://picsum.photos/1600/900?animal')" }}
            >
                <div className="absolute inset-0 bg-black bg-opacity-50"></div>
                <div className="relative z-10 p-4">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">Smart Care for Happy Pets</h1>
                    <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto">
                        Your trusted partner in pet wellness. Comprehensive services, expert vets, and a seamless booking experience.
                    </p>
                    <Link
                        to="/appointments"
                        className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 px-8 rounded-full text-lg transition duration-300"
                    >
                        Get Started
                    </Link>
                </div>
            </section>

            {/* Stats Section */}
            <section>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    {stats.map(stat => (
                        <div key={stat.label} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg">
                            <p className="text-3xl font-bold text-primary-500 dark:text-primary-400">{stat.value}</p>
                            <p className="text-gray-500 dark:text-gray-400 mt-2">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Services Overview Section */}
            <section className="text-center">
                <h2 className="text-3xl font-bold mb-8">Our Services</h2>
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                    {services.map(service => (
                        <div key={service.name} className="flex flex-col items-center p-6 bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-xl transition-shadow">
                            <div className="text-4xl mb-4">{service.icon}</div>
                            <h3 className="font-semibold text-lg">{service.name}</h3>
                        </div>
                    ))}
                </div>
                 <Link to="/services" className="mt-8 inline-block text-primary-600 dark:text-primary-400 hover:underline">
                    View All Services &rarr;
                </Link>
            </section>

            {/* Doctors Preview Section */}
            <section className="text-center">
                <h2 className="text-3xl font-bold mb-8">Meet Our Vets</h2>
                <div className="flex flex-wrap justify-center gap-8">
                    <DoctorPreviewList />
                </div>
                 <Link to="/doctors" className="mt-8 inline-block text-primary-600 dark:text-primary-400 hover:underline">
                    Meet All Doctors &rarr;
                </Link>
            </section>
        </div>
    );
};

const DoctorPreviewList: React.FC = () => {
    const [doctors, setDoctors] = useState<Doctor[] | null>(null);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const data = await apiGet<Doctor[]>('/doctors');
                if (mounted) setDoctors(data || []);
            } catch (err) {
                // ignore - we'll fallback to seeded placeholders
                if (mounted) setDoctors([]);
            }
        })();
        return () => { mounted = false; };
    }, []);

    const seededFor = (id: number, name: string) => {
        const seed = Number(id) || name.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
        const rand = (n: number) => { let x = Math.sin(seed + n) * 10000; return x - Math.floor(x); };
        const firstNames = ['Alex','Jordan','Taylor','Morgan','Jamie','Casey','Riley','Avery','Cameron','Harper'];
        const alias = firstNames[Math.floor(rand(3) * firstNames.length)];
        const displayName = `Dr. ${alias} ${name.split(' ').slice(1).join(' ') || ''}`.trim();
        const photoSeed = `home-doc-${id}-${Math.floor(rand(4)*1000)}`;
        return { displayName, photoSeed };
    };

    const list = (doctors && doctors.length > 0) ? doctors.slice(0, 3) : [ { id: 1, name: 'Dr. Smith', specialization: 'Veterinary Surgeon' }, { id: 2, name: 'Dr. Adams', specialization: 'General Health' }, { id: 3, name: 'Dr. Brown', specialization: 'Grooming' } ];

    return <>
        {list.map((d, idx) => {
            const id = (d as any).id || (idx + 1);
            const name = (d as any).name || `Doctor ${id}`;
            const spec = (d as any).specialization || 'Veterinary Surgeon';
            const { displayName, photoSeed } = seededFor(id as number, name as string);
            return (
                <div key={id} className="text-center">
                    <img src={`https://picsum.photos/seed/${photoSeed}/150`} alt={displayName} className="w-32 h-32 rounded-full mx-auto mb-4 object-cover shadow-lg" />
                    <h3 className="font-semibold text-xl">{displayName}</h3>
                    <p className="text-gray-500 dark:text-gray-400">{spec}</p>
                </div>
            );
        })}
    </>;
};

export default HomePage;
