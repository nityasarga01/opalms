
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getCurrentSubscription, SubscriptionPlan } from '../../services/subscriptionService';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { format } from 'date-fns';
import CreditCardIcon from '../../components/icons/CreditCardIcon';
import DocumentArrowDownIcon from '../../components/icons/DocumentArrowDownIcon';
import VisaIcon from '../../components/icons/VisaIcon';

interface SubscriptionInfo {
    plan: SubscriptionPlan;
    status: 'active' | 'trialing' | 'canceled';
    nextBillingDate: Date;
}

const MySubscriptionPage: React.FC = () => {
    const { user } = useAuth();
    const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            getCurrentSubscription(user.id).then(data => {
                setSubscription(data);
                setIsLoading(false);
            });
        }
    }, [user]);

    if (isLoading || !subscription) {
        return <LoadingSpinner text="Loading your subscription details..." />;
    }

    const { plan, status, nextBillingDate } = subscription;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">My Subscription</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Current Plan */}
                    <div className="bg-white p-6 rounded-lg shadow-md border">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Current Plan</h2>
                        <div className="bg-sky-50 border border-sky-200 rounded-lg p-6 flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-bold text-sky-700">{plan.name} Plan</h3>
                                <p className="text-gray-600">
                                    {status === 'active' ? `Next bill on ${format(nextBillingDate, 'PPP')}` : `Trial ends on ${format(nextBillingDate, 'PPP')}`}
                                </p>
                            </div>
                             <div>
                                <span className="text-3xl font-extrabold text-sky-600">
                                    {plan.currency === 'INR' ? '₹' : '$'}{plan.price}
                                </span>
                                <span className="text-md font-medium ml-1 text-gray-600">{plan.frequency}</span>
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button variant="secondary">Upgrade Plan</Button>
                            <Button variant="outline">Cancel Subscription</Button>
                        </div>
                    </div>
                     {/* Billing History */}
                    <div className="bg-white p-6 rounded-lg shadow-md border">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Billing History</h2>
                        <ul className="divide-y">
                            <li className="py-3 flex justify-between items-center">
                                <div>
                                    <p className="font-medium">January 2024 Invoice</p>
                                    <p className="text-sm text-gray-500">Paid on Jan 15, 2024</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-semibold">₹{plan.price}</span>
                                    <Button variant="ghost" size="sm" className="p-2"><DocumentArrowDownIcon className="w-5 h-5"/></Button>
                                </div>
                            </li>
                             {/* ... more history items */}
                        </ul>
                    </div>

                </div>
                 {/* Payment Methods */}
                <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md border">
                     <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Methods</h2>
                     <div className="space-y-4">
                        <div className="p-4 border rounded-lg flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <VisaIcon />
                                <div>
                                    <p className="font-semibold">Visa ending in 4242</p>
                                    <p className="text-sm text-gray-500">Expires 12/2025</p>
                                </div>
                            </div>
                            <span className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Primary</span>
                        </div>
                         <Button fullWidth variant="outline">Add New Payment Method</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MySubscriptionPage;
