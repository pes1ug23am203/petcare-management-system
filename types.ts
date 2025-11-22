export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  photoUrl?: string;
  rating: number;
  experience: number; // in years
  bio: string;
  contact: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  cost: number;
  category: 'Checkup' | 'Vaccination' | 'Dental' | 'Surgery' | 'Grooming' | 'Emergency';
}

export interface AvailabilitySlot {
  id: number;
  doctorId: number;
  startTime: string;
  endTime: string;
  date: string;
  isBooked?: boolean;
}

export interface Pet {
  id: number;
  name: string;
  type: string;
  breed: string;
  age: number;
  gender: 'Male' | 'Female';
  ownerId: number; // Mock user ID
  imageUrl?: string;
  vaccinationStatus: 'Up to date' | 'Due';
  lastVisit: string | null;
}

export interface Appointment {
  id: number;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  petId: number;
  petName: string;
  petType: string;
  petBreed: string;
  petAge: number;
  petGender: 'Male' | 'Female';
  doctorId: number;
  serviceId: number;
  slotId: number;
  appointmentTime: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  service?: Service;
  doctor?: Doctor;
  pet?: Pet;
}

export interface Payment {
  id: number;
  appointmentId: number;
  amount: number;
  status: 'Pending' | 'Paid' | 'Failed';
  paymentDate?: string;
  appointment?: Appointment;
}

export interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
  type: 'Appointment' | 'Payment' | 'System' | 'Reminder' | 'success' | 'error' | 'info';
}

export interface DoctorRevenue {
    doctorName: string;
    totalRevenue: number;
}

export interface ServiceUsage {
    serviceName: string;
    usageCount: number;
}

export interface Reports {
    doctorRevenue: DoctorRevenue[];
    serviceUsage: ServiceUsage[];
}
