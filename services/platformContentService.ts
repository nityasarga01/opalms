import React from 'react';
import PlaceholderIcon from '../components/icons/PlaceholderIcon';

export interface PricingPlan {
    planName: string;
    audience: string;
    priceINR: string;
    priceUSD: string;
    priceFrequency?: string;
    features: string[];
    ctaText: string;
    isFeatured?: boolean;
}

export const pricingPlans: PricingPlan[] = [
  {
    planName: 'Starter',
    audience: 'For Small Teams',
    priceINR: '₹2,999',
    priceUSD: '$39',
    priceFrequency: '/mo',
    features: [
      'Up to 5 Users',
      '10 Projects',
      'Basic Reporting',
      'M&E LogFrames',
      'Community Support',
    ],
    ctaText: 'Choose Starter',
  },
  {
    planName: 'Professional',
    audience: 'For Growing Organizations',
    priceINR: '₹7,999',
    priceUSD: '$99',
    priceFrequency: '/mo',
    features: [
      'Up to 20 Users',
      'Unlimited Projects',
      'Advanced AI Reporting',
      'Grant Proposal AI',
      'Priority Email Support',
      'MOU Tracker',
    ],
    ctaText: 'Choose Professional',
    isFeatured: true,
  },
  {
    planName: 'Enterprise',
    audience: 'For Large-Scale Impact',
    priceINR: 'Contact Us',
    priceUSD: 'Custom',
    features: [
      'Unlimited Users',
      'Dedicated Account Manager',
      'Custom Integrations',
      'Advanced Security & SSO',
      'On-premise Options',
    ],
    ctaText: 'Contact Sales',
  },
];

export const testimonials = [
  {
    quote: "OPAIMS 2 has revolutionized how we track our field activities. The AI reporting saves us hours every week, allowing us to focus more on our beneficiaries.",
    name: "Anjali Sharma",
    title: "Program Director, Udaan Foundation",
    imageUrl: "https://i.pravatar.cc/150?u=anjali",
  },
  {
    quote: "As a CSR head, having a single dashboard to view the financial and social ROI of our projects is a game-changer. The transparency OPAIMS provides is invaluable.",
    name: "Rajesh Kumar",
    title: "Head of CSR, Pinnacle Corp",
    imageUrl: "https://i.pravatar.cc/150?u=rajesh",
  },
  {
    quote: "The M&E LogFrame builder is incredibly intuitive. It has helped us align our entire team on the project goals and how we measure success.",
    name: "Priya Singh",
    title: "M&E Officer, Gram Vikas",
    imageUrl: "https://i.pravatar.cc/150?u=priya",
  },
];

export const faqs = [
    {
      question: "Is there a free trial available?",
      answer: "Yes, we offer a 14-day free trial of our Professional plan, no credit card required. This allows you to explore all the features and see how OPAIMS 2 can fit into your workflow."
    },
    {
      question: "Can we import data from our existing systems?",
      answer: "We offer data import services for our Enterprise plan customers. For Starter and Professional plans, you can easily import data using our CSV import templates for projects, tasks, and financials."
    },
    {
      question: "How secure is our project data?",
      answer: "Data security is our top priority. All data is encrypted in transit and at rest. We use industry-standard security protocols and are hosted on secure cloud infrastructure. You can read more in our Privacy Policy."
    },
    {
        question: "What kind of support do you offer?",
        answer: "All plans come with access to our comprehensive knowledge base and community forums. The Professional plan includes priority email support, and the Enterprise plan includes a dedicated account manager and phone support."
    }
];

// FIX: Added an explicit interface for features to guide TypeScript's type inference.
interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

// FIX: Replaced JSX with React.createElement to resolve parsing errors in .ts file.
export const features: Feature[] = [
    {
        icon: React.createElement(PlaceholderIcon),
        title: "AI-Powered Reporting",
        description: "Automate the creation of periodic progress reports, annual CSR reports, and detailed impact assessments with the click of a button."
    },
    {
        icon: React.createElement(PlaceholderIcon, { className: "bg-green-100 text-green-600" }),
        title: "M&E LogFrames",
        description: "Build comprehensive Monitoring & Evaluation frameworks to track goals, outcomes, outputs, and activities with clear indicators."
    },
    {
        icon: React.createElement(PlaceholderIcon, { className: "bg-purple-100 text-purple-600" }),
        title: "Financial Tracking",
        description: "Manage budgets, log expenses against projects and tasks, and monitor fund utilization in real-time."
    },
    {
        icon: React.createElement(PlaceholderIcon, { className: "bg-yellow-100 text-yellow-600" }),
        title: "Grant Proposal AI",
        description: "Accelerate your fundraising by using AI to draft compelling grant proposal sections based on your project data."
    },
     {
        icon: React.createElement(PlaceholderIcon, { className: "bg-red-100 text-red-600" }),
        title: "Team Collaboration",
        description: "Use Kanban boards, task assignments, and a centralized team hub to keep everyone aligned and productive."
    },
    {
        icon: React.createElement(PlaceholderIcon, { className: "bg-indigo-100 text-indigo-600" }),
        title: "MOU Tracker",
        description: "Manage partnerships and grant agreements, linking deliverables directly to project activities and financial milestones."
    }
];