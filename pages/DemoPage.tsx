
import React from 'react';
import { Link } from 'react-router-dom';
import LandingNavbar from '../components/LandingNavbar'; // Or a simpler Navbar for demo
import LandingFooter from '../components/LandingFooter'; // Or a simpler Footer

// DEMO_SCENARIOS (mock data, would be more complex)
const DEMO_SCENARIOS = [
  { 
    id: 1, 
    title: "Step 1: Create a New Project", 
    description: "Learn how to initiate a project, define its scope, and set initial parameters within OPAIMS 2. This includes naming, setting dates, and outlining primary goals.",
    mockupImage: "https://placehold.co/600x400/e2e8f0/64748b?text=Project+Creation+Form", // Placeholder
  },
  { 
    id: 2, 
    title: "Step 2: Build an M&E LogFrame", 
    description: "Discover the intuitive M&E LogFrame builder. Define goals, outcomes, outputs, activities, and indicators with AI-powered suggestions.",
    mockupImage: "https://placehold.co/600x400/e2e8f0/64748b?text=M&E+LogFrame+Builder", // Placeholder
  },
  { 
    id: 3, 
    title: "Step 3: Track KPIs", 
    description: "See how Key Performance Indicators are set up, linked to LogFrame indicators, and tracked in real-time on your project dashboard.",
    mockupImage: "https://placehold.co/600x400/e2e8f0/64748b?text=KPI+Dashboard+Grid", // Placeholder
  },
   { 
    id: 4, 
    title: "Step 4: Manage Tasks with Kanban", 
    description: "Explore the visual task management system. Create tasks, assign them, and move them through 'To Do', 'In Progress', and 'Completed' stages.",
    mockupImage: "https://placehold.co/600x400/e2e8f0/64748b?text=Kanban+Board+View", // Placeholder
  },
];

const DemoPage: React.FC = () => {
  const [currentStep, setCurrentStep] = React.useState(0);

  return (
    <div className="flex flex-col min-h-screen">
      <LandingNavbar />
      <main className="flex-grow pt-20 bg-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <header className="text-center mb-12">
            <h1 className="text-4xl font-bold text-sky-700 mb-3">Interactive Demo: OPAIMS 2</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the core functionalities of OPAIMS 2 in this guided walkthrough.
            </p>
          </header>

          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xl">
            <div className="mb-8">
              <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-2">
                {DEMO_SCENARIOS.map((scenario, index) => (
                  <button
                    key={scenario.id}
                    onClick={() => setCurrentStep(index)}
                    className={`px-4 py-2.5 rounded-md text-sm font-medium whitespace-nowrap
                      ${currentStep === index 
                        ? 'bg-sky-600 text-white shadow-md' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                  >
                    Step {index + 1}: {scenario.title.split(': ')[1] || scenario.title}
                  </button>
                ))}
              </nav>
            </div>
            
            <div className="min-h-[400px]"> {/* Ensure consistent height */}
              {DEMO_SCENARIOS.map((scenario, index) => (
                <div key={scenario.id} className={`${currentStep === index ? 'block' : 'hidden'}`}>
                  <h2 className="text-2xl font-semibold text-sky-700 mb-4">{scenario.title}</h2>
                  <p className="text-gray-700 mb-6 leading-relaxed">{scenario.description}</p>
                  <div className="bg-gray-200 p-4 rounded-lg">
                    <img 
                        src={scenario.mockupImage} 
                        alt={`Mockup for ${scenario.title}`} 
                        className="w-full max-w-2xl mx-auto rounded-md shadow-md object-contain"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
           <div className="text-center mt-12">
            <Link to="/register" className="inline-flex items-center justify-center px-8 py-3.5 text-lg font-semibold rounded-lg bg-yellow-500 text-black hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-all duration-150 ease-in-out shadow-sm hover:shadow-md">
                Ready to Start? Register for OPAIMS 2
            </Link>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
};

export default DemoPage;
