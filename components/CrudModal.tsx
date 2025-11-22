import React, { useState, useEffect } from 'react';

interface ModalField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'textarea';
}

interface CrudModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    item: any | null;
    fields: ModalField[];
    title: string;
}

const CrudModal: React.FC<CrudModalProps> = ({ isOpen, onClose, onSave, item, fields, title }) => {
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (isOpen) {
            if (item) {
                setFormData(item);
            } else {
                setFormData(fields.reduce((acc, field) => ({ ...acc, [field.name]: '' }), {}));
            }
        }
    }, [item, fields, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'number' ? parseFloat(value) || 0 : value 
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">{title}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {fields.map(field => (
                        <div key={field.name}>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{field.label}</label>
                            {field.type === 'textarea' ? (
                                <textarea 
                                    name={field.name} 
                                    value={formData[field.name] || ''} 
                                    onChange={handleChange} 
                                    rows={3} 
                                    required
                                    className="mt-1 w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500" 
                                />
                            ) : (
                                <input 
                                    type={field.type} 
                                    name={field.name} 
                                    value={formData[field.name] || ''} 
                                    onChange={handleChange} 
                                    required
                                    className="mt-1 w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 focus:ring-primary-500 focus:border-primary-500" 
                                />
                            )}
                        </div>
                    ))}
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" className="py-2 px-4 rounded-md bg-primary-600 text-white hover:bg-primary-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrudModal;
