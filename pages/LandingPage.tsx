
import React from 'react';
import LandingNavbar from '../components/LandingNavbar';
import LandingFooter from '../components/LandingFooter';
import Button from '../components/Button';
import FeatureCard from '../components/FeatureCard';
import FaqItem from '../components/FaqItem';
import PricingCard from '../components/PricingCard';
import TestimonialCard from '../components/TestimonialCard';
import { pricingPlans, testimonials, faqs, features } from '../services/platformContentService';
import { useNavigate } from 'react-router-dom';

const LandingPage: React.FC = () => {
    const navigate = useNavigate();

  return (
    <div className="bg-white text-gray-800">
      <LandingNavbar />

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 bg-sky-700 text-white overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-sky-600 to-sky-800 opacity-90"></div>
             <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
                    Amplify Your Impact with Intelligent Project Management
                </h1>
                <p className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl text-sky-100">
                    OPAIMS 2 is the AI-enhanced platform for NGOs, CSRs, and social enterprises to plan, manage, and measure their impact with unparalleled clarity and efficiency.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <Button variant="primary" size="xl" onClick={() => navigate('/register')}>
                        Get Started for Free
                    </Button>
                    <Button variant="outline" size="xl" onClick={() => navigate('/demo')}>
                        Watch a Demo
                    </Button>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 lg:py-24 bg-slate-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">A Unified Platform for Social Impact</h2>
                <p className="mt-4 text-lg text-gray-600">
                    From initial planning to final impact reporting, OPAIMS brings everything together.
                </p>
            </div>
            <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {features.map((feature, index) => (
                  <FeatureCard 
                    key={index}
                    icon={feature.icon} 
                    title={feature.title} 
                    description={feature.description}
                  />
              ))}
            </div>
          </div>
        </section>
        
        {/* How it Works Section */}
        <section id="how-it-works" className="py-16 lg:py-24 bg-white">
             <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">Drive Impact in 3 Simple Steps</h2>
                <div className="mt-12 grid md:grid-cols-3 gap-8 text-left">
                     <div className="p-6">
                        <div className="text-5xl font-extrabold text-sky-200 mb-2">01</div>
                        <h3 className="font-bold text-xl text-sky-800 mb-2">Plan & Design</h3>
                        <p className="text-gray-600">Utilize AI-powered templates and intuitive M&E LogFrame builders to structure your projects for success from day one.</p>
                     </div>
                      <div className="p-6">
                        <div className="text-5xl font-extrabold text-sky-200 mb-2">02</div>
                        <h3 className="font-bold text-xl text-sky-800 mb-2">Execute & Track</h3>
                        <p className="text-gray-600">Manage tasks on Kanban boards, track financials, and log field activities, keeping your entire team aligned and updated in real-time.</p>
                     </div>
                      <div className="p-6">
                        <div className="text-5xl font-extrabold text-sky-200 mb-2">03</div>
                        <h3 className="font-bold text-xl text-sky-800 mb-2">Analyze & Report</h3>
                        <p className="text-gray-600">Generate comprehensive impact reports, analyze performance against KPIs, and communicate your success to stakeholders with AI-assisted reporting.</p>
                     </div>
                </div>
             </div>
        </section>


        {/* Pricing Section */}
        <section id="pricing" className="py-16 lg:py-24 bg-slate-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">Transparent Pricing for Every Scale</h2>
              <p className="mt-4 text-lg text-gray-600">Choose a plan that grows with your organization's needs.</p>
            </div>
            <div className="mt-16 grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto items-start">
              {pricingPlans.map((plan, index) => (
                <PricingCard key={index} plan={plan} />
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-16 lg:py-24 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">Trusted by Leading Organizations</h2>
            </div>
            <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <TestimonialCard key={index} {...testimonial} />
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-16 lg:py-24 bg-slate-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">Frequently Asked Questions</h2>
            </div>
            <div className="mt-12 max-w-3xl mx-auto space-y-4">
              {faqs.map((faq, index) => (
                <FaqItem key={index} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          </div>
        </section>
        
         {/* Call to Action Section */}
        <section className="py-16 lg:py-24 bg-sky-700 text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Ready to Transform Your Impact?</h2>
            <p className="max-w-2xl mx-auto mb-10 text-sky-100 text-lg">
              Join a growing community of impact makers. Start your journey with OPAIMS 2 today.
            </p>
            <Button variant="primary" size="xl" className="bg-yellow-400 hover:bg-yellow-300 text-black" onClick={() => navigate('/register')}>
              Start for Free
            </Button>
          </div>
        </section>

      </main>

      <LandingFooter />
    </div>
  );
};

export default LandingPage;
