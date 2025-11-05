
export interface SubscriptionPlan {
    id: string;
    name: string;
    price: number;
    currency: 'INR' | 'USD';
    frequency: '/month' | '/year';
    features: string[];
    isPopular?: boolean;
}

export const PLANS: SubscriptionPlan[] = [
    {
        id: 'plan_starter',
        name: 'Starter',
        price: 2999,
        currency: 'INR',
        frequency: '/month',
        features: [
            'Up to 5 Users',
            '10 Active Projects',
            'Standard Reporting',
            'M&E LogFrames',
            'Community Support',
        ]
    },
    {
        id: 'plan_prof',
        name: 'Professional',
        price: 7999,
        currency: 'INR',
        frequency: '/month',
        features: [
            'Up to 20 Users',
            'Unlimited Projects',
            'AI-Powered Reporting',
            'Grant Proposal Assistant',
            'MOU Tracker',
            'Priority Email Support',
        ],
        isPopular: true,
    },
    {
        id: 'plan_ent',
        name: 'Enterprise',
        price: 0, // Custom pricing
        currency: 'INR',
        frequency: '/year',
        features: [
            'Unlimited Users',
            'Custom Integrations',
            'Dedicated Account Manager',
            'Advanced Security & SSO',
            'On-premise Options',
        ]
    }
];

export const getCurrentSubscription = async (userId: string): Promise<{ plan: SubscriptionPlan, status: 'active' | 'trialing' | 'canceled', nextBillingDate: Date }> => {
    // Mock function
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                plan: PLANS[1], // Mock: User is on Professional plan
                status: 'active',
                nextBillingDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000) // 25 days from now
            });
        }, 500);
    });
};
