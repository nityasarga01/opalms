
import React, { useState } from 'react';
import LandingNavbar from '../components/LandingNavbar';
import LandingFooter from '../components/LandingFooter';
import Button from '../components/Button';
import { useToast } from '../contexts/ToastContext';
import BuildingOfficeIcon from '../components/icons/BuildingOfficeIcon';
import AtSymbolIcon from '../components/icons/AtSymbolIcon';
import GlobeAltIcon from '../components/icons/GlobeAltIcon';

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-white p-8 rounded-xl shadow-lg text-center">
        <div className="mx-auto w-12 h-12 flex items-center justify-center bg-sky-100 rounded-full mb-4">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-sky-700">{title}</h3>
        <div className="mt-2 text-gray-600">{children}</div>
    </div>
);


const ContactPage: React.FC = () => {
    const { showToast } = useToast();
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            showToast('Thank you for your message! We will get back to you soon.', 'success');
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 1500);
    };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <LandingNavbar />
      <main className="flex-grow pt-28 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
                <h1 className="text-4xl font-extrabold text-gray-800">Get in Touch</h1>
                <p className="mt-2 text-lg text-gray-600">Whether you have a question about features, pricing, need a demo, or anything else, our team is ready to answer all your questions.</p>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-5 gap-12">
                {/* Contact Form */}
                <div className="lg:col-span-3 bg-white p-8 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-bold text-sky-700 mb-6">Send us a Message</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"/>
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input type="email" name="email" id="email" required value={formData.email} onChange={handleChange} className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"/>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Subject</label>
                            <input type="text" name="subject" id="subject" required value={formData.subject} onChange={handleChange} className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"/>
                        </div>
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                            <textarea name="message" id="message" rows={5} required value={formData.message} onChange={handleChange} className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"></textarea>
                        </div>
                        <div>
                            <Button type="submit" variant="secondary" size="lg" fullWidth disabled={isLoading}>
                                {isLoading ? 'Sending...' : 'Send Message'}
                            </Button>
                        </div>
                    </form>
                </div>
                {/* Contact Info */}
                 <div className="lg:col-span-2 space-y-8">
                    <InfoCard icon={<BuildingOfficeIcon className="w-6 h-6 text-sky-600" />} title="Our Address">
                        <p>Sahibabad, Ghaziabad,<br/>Uttar Pradesh, India</p>
                    </InfoCard>
                    <InfoCard icon={<AtSymbolIcon className="w-6 h-6 text-sky-600" />} title="Email Us">
                        <a href="mailto:support@opaims.com" className="hover:text-sky-600 hover:underline">support@opaims.com</a>
                    </InfoCard>
                    <InfoCard icon={<GlobeAltIcon className="w-6 h-6 text-sky-600" />} title="Our Website">
                        <a href="http://www.opaims.com" target="_blank" rel="noopener noreferrer" className="hover:text-sky-600 hover:underline">www.opaims.com</a>
                    </InfoCard>
                 </div>
            </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
};
export default ContactPage;
