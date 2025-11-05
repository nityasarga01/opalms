
import React from 'react';
import LandingNavbar from '../components/LandingNavbar';
import LandingFooter from '../components/LandingFooter';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import FeatureCard from '../components/FeatureCard';

// Icons for features
const LogframeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-sky-600"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM10.5 16.5h.008v.008h-.008V16.5zm0 3h.008v.008h-.008v-.008z" /></svg>;
const FinancialsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-green-600"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.75A.75.75 0 013 4.5h.75m0 0H21m-9 6h9M3 9h9m9 0a2.25 2.25 0 012.25 2.25v.75A2.25 2.25 0 0121 15h-3a2.25 2.25 0 01-2.25-2.25V12a2.25 2.25 0 012.25-2.25z" /></svg>;
const AiIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-purple-600"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L1.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.25 12L17 13.75M17 13.75L15.75 12M17 13.75L18.25 15.5M17 13.75L19.25 12" /></svg>;


const AboutPage: React.FC = () => {
    const navigate = useNavigate();

  return (
    <div className="flex flex-col main-h-screen bg-white">
      <LandingNavbar />
      <main className="flex-grow pt-20">
        {/* Hero Section */}
        <section className="relative bg-sky-700 py-20 sm:py-24 lg:py-32">
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=1920"
              alt="A team collaborating in a modern office" 
              className="w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-sky-800 opacity-80"></div>
          </div>
          <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
              Empowering Purpose-Driven Work
            </h1>
            <p className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl text-sky-100">
              We provide the tools, technology, and insights that enable organizations to turn their vision for a better world into measurable, sustainable impact.
            </p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 lg:py-24 bg-slate-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">Our Mission</h2>
                    <p className="mt-4 text-lg text-gray-600">
                        To empower purpose-driven organizations—including NGOs, CSR units, and social enterprises—by providing an intelligent, integrated, and intuitive platform. We streamline the entire lifecycle of their initiatives, from planning and execution to monitoring and reporting, ultimately enhancing clarity, efficiency, and demonstrable impact.
                    </p>
                </div>
            </div>
        </section>

        {/* What We Do Section */}
        <section className="py-16 lg:py-24 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">What We Provide</h2>
                <p className="mt-4 text-lg text-gray-600">
                    OPAIMS 2 is a comprehensive system designed to manage every facet of your social impact projects.
                </p>
            </div>
            <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              <FeatureCard 
                icon={<LogframeIcon />} 
                title="Structured M&E LogFrames" 
                description="Build detailed logical frameworks to track your project's impact from overarching goals down to individual activities and KPIs."
              />
               <FeatureCard 
                icon={<FinancialsIcon />} 
                title="Integrated Financial Management" 
                description="Manage project budgets, log expenses against specific tasks, monitor fund utilization, and generate financial reports with ease."
              />
               <FeatureCard 
                icon={<AiIcon />} 
                title="AI-Powered Assistance" 
                description="Leverage the power of the Gemini API to automate report writing, draft grant proposals, suggest KPIs, and gain insights from your project data."
              />
            </div>
          </div>
        </section>

        {/* Philosophy Section */}
        <section className="py-16 lg:py-24 bg-slate-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="order-2 lg:order-1">
                        <h2 className="text-3xl sm:text-4xl font-bold text-sky-700">Our Philosophy</h2>
                        <p className="mt-4 text-lg text-gray-600">
                            We believe in the power of data and technology to amplify social good. Our philosophy is built on three core pillars:
                        </p>
                        <ul className="mt-6 space-y-4">
                            <li className="flex items-start">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-bold mr-4 mt-1">1</div>
                                <div><h4 className="font-semibold text-gray-800">Clarity through Data</h4><p className="text-gray-600">We enable organizations to move beyond anecdotes to data-driven narratives of impact.</p></div>
                            </li>
                            <li className="flex items-start">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold mr-4 mt-1">2</div>
                                <div><h4 className="font-semibold text-gray-800">Efficiency through Technology</h4><p className="text-gray-600">We automate routine tasks so you can focus on what matters most: your mission.</p></div>
                            </li>
                             <li className="flex items-start">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold mr-4 mt-1">3</div>
                                <div><h4 className="font-semibold text-gray-800">Transparency through Collaboration</h4><p className="text-gray-600">We build tools that foster trust and alignment among teams, partners, and donors.</p></div>
                            </li>
                        </ul>
                    </div>
                    <div className="order-1 lg:order-2">
                         <img 
                            src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1920" 
                            alt="A team planning on a whiteboard" 
                            className="rounded-xl shadow-2xl"
                        />
                    </div>
                </div>
            </div>
        </section>


        {/* Call to Action Section */}
        <section className="py-16 lg:py-24 bg-sky-700 text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Join a Growing Community of Impact Makers</h2>
            <p className="max-w-2xl mx-auto mb-10 text-sky-100 text-lg">
              Start your journey with OPAIMS 2 and take the first step towards a more efficient, transparent, and impactful future for your organization.
            </p>
            <Button variant="primary" size="xl" className="bg-yellow-400 hover:bg-yellow-300 text-black" onClick={() => navigate('/register')}>
              Get Started Now
            </Button>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
};

export default AboutPage;
