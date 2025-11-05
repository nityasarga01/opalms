

import React, { useState, useEffect } from 'react';
import { Testimonial } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';

interface TestimonialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (testimonial: Omit<Testimonial, 'id'>) => void;
  testimonialData?: Testimonial | null;
}

const TestimonialModal: React.FC<TestimonialModalProps> = ({ isOpen, onClose, onSave, testimonialData }) => {
  const [quote, setQuote] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    if (isOpen && testimonialData) {
      setQuote(testimonialData.quote);
      setName(testimonialData.name);
      setRole(testimonialData.role);
    } else {
      setQuote('');
      setName('');
      setRole('');
    }
  }, [isOpen, testimonialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quote.trim() || !name.trim() || !role.trim()) {
      alert("All fields are required.");
      return;
    }
    onSave({ quote, name, role });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">{testimonialData ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} id="testimonial-form" className="p-6 space-y-4">
          <div>
            <label htmlFor="quote" className="block text-sm font-medium text-gray-700 mb-1">Quote / Story <span className="text-red-500">*</span></label>
            <textarea
              id="quote"
              value={quote}
              onChange={e => setQuote(e.target.value)}
              rows={5}
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Role <span className="text-red-500">*</span></label>
              <input
                id="role"
                type="text"
                value={role}
                onChange={e => setRole(e.target.value)}
                required
                placeholder="e.g., Beneficiary, Partner"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>
        </form>
        <div className="p-4 bg-slate-50 flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="secondary" form="testimonial-form">Save Testimonial</Button>
        </div>
      </div>
    </div>
  );
};

export default TestimonialModal;
