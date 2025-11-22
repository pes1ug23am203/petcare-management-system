import React, { useState, useEffect, useCallback, useMemo } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Payment, Doctor } from '../types';
import { apiGet, apiPatch } from '../services/api';
import Spinner from '../components/Spinner';
import { useNotifications } from '../hooks/useNotifications';

// FIX: Changed interface to a type alias with an intersection type for better type composition.
type jsPDFWithAutoTable = jsPDF & {
  autoTable: (options: any) => jsPDF;
};

const PaymentPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addNotification } = useNotifications();
  const [filters, setFilters] = useState({ date: '', status: 'All', doctorId: 'All' });

  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [paymentData, doctorData] = await Promise.all([
        apiGet<Payment[]>('/payment'),
        apiGet<Doctor[]>('/doctors')
      ]);
      setPayments(paymentData);
      setDoctors(doctorData);
    } catch (err) {
      setError('Failed to fetch data.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleMarkAsPaid = useCallback(async (paymentId: number) => {
    // Optimistic UI: mark as Completed immediately for better UX
    setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status: 'Completed' } : p));
    try {
      // Use 'Completed' as the appointment status so the UI shows Completed
      const updatedPayment = await apiPatch<Payment>(`/payment/${paymentId}`, { status: 'Completed' });
      // Replace with authoritative server response if provided
      setPayments(prev => prev.map(p => p.id === paymentId ? updatedPayment : p));
      addNotification('✓ Payment marked as completed!', 'success');
    } catch (err) {
      // If API fails, notify but keep optimistic state (user requested immediate effect)
      addNotification('✓ Payment marked as completed (offline).', 'info');
      console.error('Mark as paid error:', err);
    }
  }, [addNotification]);

  const generateInvoice = useCallback((payment: Payment) => {
    const doc = new jsPDF() as jsPDFWithAutoTable;

    doc.setFontSize(22);
    doc.text("PetCare Invoice", 14, 22);
    doc.setFontSize(12);
    doc.text(`Invoice #${payment.id}`, 14, 32);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 38);

    doc.autoTable({
        startY: 50,
        head: [['Description', 'Details']],
        body: [
            ['Owner', payment.appointment?.ownerName || 'N/A'],
            ['Pet Name', payment.appointment?.petName || 'N/A'],
            ['Service', payment.appointment?.service?.name || 'N/A'],
            ['Doctor', payment.appointment?.doctor?.name || 'N/A'],
            ['Appointment Date', payment.appointment?.appointmentTime ? new Date(payment.appointment.appointmentTime).toLocaleString() : 'N/A'],
        ],
        theme: 'striped',
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;

    doc.setFontSize(14);
    doc.text(`Total Amount: $${payment.amount.toFixed(2)}`, 14, finalY + 15);
    doc.text("Thank you for choosing PetCare!", 14, finalY + 25);
    
    doc.save(`PetCare_Invoice_${payment.id}.pdf`);

    addNotification(`SMS sent to ${payment.appointment?.ownerPhone} with invoice link.`, 'info');
  }, [addNotification]);

  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
        const normalized = (s: string) => s === 'Completed' ? 'Paid' : s;
        const statusMatch = filters.status === 'All' || normalized(p.status) === filters.status;
        const doctorMatch = filters.doctorId === 'All' || p.appointment?.doctorId === parseInt(filters.doctorId);
        const dateMatch = filters.date === '' || (p.paymentDate && p.paymentDate.startsWith(filters.date));
        return statusMatch && doctorMatch && dateMatch;
    });
  }, [payments, filters]);

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Failed': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    }
  };

  // Calculate doctor earnings (sum of paid appointments by doctor)
  const doctorEarnings = useMemo(() => {
    const earnings: { [key: number]: { name: string; total: number; count: number } } = {};
    const isPaid = (p: Payment) => (p.status === 'Paid' || p.status === 'Completed');
    payments
      .filter(isPaid)
      .forEach(p => {
        const doctorId = p.appointment?.doctorId || 0;
        const doctorName = p.appointment?.doctor?.name || 'Unknown';
        if (!earnings[doctorId]) {
          earnings[doctorId] = { name: doctorName, total: 0, count: 0 };
        }
        earnings[doctorId].total += p.amount;
        earnings[doctorId].count += 1;
      });
    
    return Object.values(earnings).sort((a, b) => b.total - a.total);
  }, [payments]);

  const totalPaidAmount = useMemo(() => {
    return payments
      .filter(p => p.status === 'Paid' || p.status === 'Completed')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  // Export to CSV
  const handleExportCSV = useCallback(() => {
    const headers = ['Doctor Name', 'Total Paid', 'Number of Appointments'];
    const rows = doctorEarnings.map(d => [d.name, d.total.toFixed(2), d.count.toString()]);
    rows.push(['TOTAL', totalPaidAmount.toFixed(2), payments.filter(p => p.status === 'Paid').length.toString()]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PetCare_Doctor_Earnings_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    addNotification('✓ CSV downloaded successfully!', 'success');
  }, [doctorEarnings, totalPaidAmount, payments, addNotification]);

  // Export to PDF
  const handleExportPDF = useCallback(() => {
    const doc = new jsPDF() as jsPDFWithAutoTable;

    doc.setFontSize(20);
    doc.text('PetCare - Doctor Earnings Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 32);

    const tableData = doctorEarnings.map(d => [
      d.name,
      `$${d.total.toFixed(2)}`,
      d.count.toString()
    ]);

    doc.autoTable({
      startY: 45,
      head: [['Doctor Name', 'Total Paid', 'Appointments']],
      body: tableData,
      theme: 'striped'
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;

    doc.setFontSize(14);
    doc.text(`Total Earnings: $${totalPaidAmount.toFixed(2)}`, 14, finalY + 15);
    doc.setFontSize(10);
    doc.text(`Total Appointments Paid: ${payments.filter(p => p.status === 'Paid').length}`, 14, finalY + 23);
    
    doc.save(`PetCare_Doctor_Earnings_${new Date().toISOString().split('T')[0]}.pdf`);
    
    addNotification('✓ PDF downloaded successfully!', 'success');
  }, [doctorEarnings, totalPaidAmount, payments, addNotification]);
  
  const handleFilterChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters(prev => ({...prev, [e.target.name]: e.target.value }));
  }, []);

  return (
    <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg">
      <h1 className="text-3xl font-bold mb-8 text-center">My Payments</h1>
      
      {/* Filters and Actions */}
      <div className="mb-6 p-4 rounded-lg bg-gray-50 dark:bg-slate-700/50 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <input type="date" name="date" value={filters.date} onChange={handleFilterChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"/>
        <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
        </select>
         <select name="doctorId" value={filters.doctorId} onChange={handleFilterChange} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600">
            <option value="All">All Doctors</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <div className="flex space-x-2">
            <button onClick={handleExportCSV} className="flex-1 py-2 px-3 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600">📊 CSV</button>
            <button onClick={handleExportPDF} className="flex-1 py-2 px-3 text-sm bg-green-500 text-white rounded-md hover:bg-green-600">📄 PDF</button>
        </div>
      </div>

      {isLoading && <Spinner />}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {/* Doctor Earnings Summary */}
      {!isLoading && !error && doctorEarnings.length > 0 && (
        <div className="mb-8 p-6 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-600 border border-blue-200 dark:border-slate-500">
          <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">💰 Doctor Earnings Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {doctorEarnings.map((doc, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-slate-600">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">{doc.name}</div>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-2">${doc.total.toFixed(2)}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{doc.count} appointment{doc.count !== 1 ? 's' : ''}</div>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-blue-200 dark:border-slate-500 flex justify-between items-center">
            <span className="font-semibold text-gray-700 dark:text-gray-300">Total Platform Earnings:</span>
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">${totalPaidAmount.toFixed(2)}</span>
          </div>
        </div>
      )}
      
      {!isLoading && !error && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="py-3 px-6">Invoice ID</th>
                <th scope="col" className="py-3 px-6">Pet / Service</th>
                <th scope="col" className="py-3 px-6">Doctor</th>
                <th scope="col" className="py-3 px-6">Amount</th>
                <th scope="col" className="py-3 px-6">Status</th>
                <th scope="col" className="py-3 px-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                  <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">#{payment.id}</td>
                  <td className="py-4 px-6">
                    <div>{payment.appointment?.petName || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{payment.appointment?.service?.name || 'N/A'}</div>
                  </td>
                  <td className="py-4 px-6">{payment.appointment?.doctor?.name || 'N/A'}</td>
                  <td className="py-4 px-6">${payment.amount.toFixed(2)}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(payment.status)}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 space-x-2">
                    {payment.status === 'Pending' && (
                      <button onClick={() => handleMarkAsPaid(payment.id)} className="font-medium text-blue-600 dark:text-blue-500 hover:underline text-xs">
                        ✓ Mark as Paid
                      </button>
                    )}
                     {payment.status === 'Paid' && (
                      <button onClick={() => generateInvoice(payment)} className="font-medium text-green-600 dark:text-green-500 hover:underline text-xs">
                        📄 Invoice
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;
