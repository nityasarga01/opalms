
import React, { useState, useEffect } from 'react';
import { PLANS, SubscriptionPlan } from '../../services/subscriptionService';
import Button from '../../components/Button';
import CheckCircleIcon from '../../components/icons/CheckCircleIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const SubscriptionPage: React.FC = () => {
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');

    useEffect(() => {
        // In a real app, you'd fetch this from your backend
        setPlans(PLANS);
        setIsLoading(false);
    }, []);

    const handleChoosePlan = (planId: string) => {
        console.log(`User chose plan: ${planId} with ${billingCycle} billing.`);
        // Here you would integrate with a payment gateway like Stripe or Razorpay
    };

    if (isLoading) {
        return <LoadingSpinner text="Loading subscription plans..." />;
    }

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-4xl font-extrabold text-gray-800">Our Plans</h1>
                <p className="mt-2 text-lg text-gray-600">Choose the plan that's right for your organization's impact journey.</p>
                <div className="mt-6 inline-flex p-1 bg-slate-200 rounded-full">
                    <button onClick={() => setBillingCycle('monthly')} className={`px-4 py-1.5 text-sm font-semibold rounded-full ${billingCycle === 'monthly' ? 'bg-white shadow' : ''}`}>Monthly</button>
                    <button onClick={() => setBillingCycle('annually')} className={`px-4 py-1.5 text-sm font-semibold rounded-full ${billingCycle === 'annually' ? 'bg-white shadow' : ''}`}>Annually (Save 20%)</button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto items-start">
                {plans.map(plan => (
                    <div key={plan.id} className={`p-8 rounded-xl shadow-lg flex flex-col h-full relative transition-all duration-300 ${plan.isPopular ? 'bg-sky-600 text-white transform lg:scale-105 z-10' : 'bg-white text-gray-800 border'}`}>
                        {plan.isPopular && <div className="text-center text-sm font-semibold bg-yellow-400 text-black py-1 px-3 rounded-full absolute -top-4 left-1/2 -translate-x-1/2">Most Popular</div>}
                        <h2 className={`text-2xl font-bold ${plan.isPopular ? 'text-white' : 'text-sky-700'}`}>{plan.name}</h2>
                        <div className="my-4">
                            {plan.price > 0 ? (
                                <>
                                    <span className={`text-4xl font-extrabold ${plan.isPopular ? 'text-yellow-400' : 'text-sky-600'}`}>
                                        {plan.currency === 'INR' ? '₹' : '$'}
                                        {billingCycle === 'annually' ? (plan.price * 12 * 0.8 / 12).toFixed(0) : plan.price}
                                    </span>
                                    <span className={`text-md font-medium ml-1 ${plan.isPopular ? 'text-sky-100' : 'text-gray-600'}`}>{plan.frequency}</span>
                                </>
                            ) : (
                                <span className="text-4xl font-extrabold text-sky-600">Custom</span>
                            )}
                        </div>
                        <ul className="space-y-3 mb-8 flex-grow">
                            {plan.features.map((feature, i) => (
                                <li key={i} className="flex items-start">
                                    <CheckCircleIcon className={`w-5 h-5 mr-2.5 mt-0.5 flex-shrink-0 ${plan.isPopular ? 'text-yellow-400' : 'text-green-500'}`} />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                         <Button variant={plan.isPopular ? 'primary' : 'secondary'} fullWidth size="lg" className="mt-auto" onClick={() => handleChoosePlan(plan.id)}>
                            {plan.price > 0 ? 'Choose Plan' : 'Contact Sales'}
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SubscriptionPage;
