import React, { useState, useEffect } from 'react';
import { Pet } from '../types';

interface PetModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (petData: Omit<Pet, 'id' | 'lastVisit' | 'medicalHistory'>) => void;
    pet?: Pet | null; // Optional for editing
}

const PetModal: React.FC<PetModalProps> = ({ isOpen, onClose, onSave, pet }) => {
    const initialFormState = {
        name: '',
        type: '',
        breed: '',
        age: 0,
        gender: 'Male' as 'Male' | 'Female',
        ownerId: 1, // Mock user ID
        imageUrl: '',
        vaccinationStatus: 'Up to date' as 'Up to date' | 'Due',
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (isOpen) {
            if (pet) {
                setFormData({
                    ...initialFormState,
                    ...pet,
                });
            } else {
                setFormData(initialFormState);
            }
        }
    }, [pet, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'age' ? parseInt(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">{pet ? 'Edit Pet' : 'Add a New Pet'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <input type="text" name="name" placeholder="Pet's Name" required value={formData.name} onChange={handleChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500"/>
                     <input type="text" name="type" placeholder="Type (e.g. Dog)" required value={formData.type} onChange={handleChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500"/>
                     <input type="text" name="breed" placeholder="Breed" required value={formData.breed} onChange={handleChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500"/>
                     <input type="number" name="age" placeholder="Age" required value={formData.age} onChange={handleChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500"/>
                     <select name="gender" value={formData.gender} onChange={handleChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                     </select>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" className="py-2 px-4 rounded-md bg-primary-600 text-white hover:bg-primary-700">Save Pet</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PetModal;
