
import React from 'react';
import LandingNavbar from '../components/LandingNavbar';
import LandingFooter from '../components/LandingFooter';

const LegalSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
        <h2 className="text-2xl font-bold text-sky-700 mb-3">{title}</h2>
        <div className="space-y-4 text-gray-700 leading-relaxed">{children}</div>
    </div>
);

const DisclaimerPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <LandingNavbar />
      <main className="flex-grow pt-28 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-6">Disclaimer</h1>
           <p className="text-sm text-gray-500 mb-8">Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

            <LegalSection title="General Information Disclaimer">
                <p>The information provided by **OPAIMS (Organization Project & Impact Management System)** ("we," "us," or "our") on our website and within our SaaS platform (the "Service") is for general informational purposes only. All information on the Service is provided in good faith, however, we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the Service. The Service is provided on an "as is" and "as available" basis.</p>
                <p>UNDER NO CIRCUMSTANCE SHALL WE HAVE ANY LIABILITY TO YOU FOR ANY LOSS OR DAMAGE OF ANY KIND INCURRED AS A RESULT OF THE USE OF THE SERVICE OR RELIANCE ON ANY INFORMATION PROVIDED. YOUR USE OF THE SERVICE AND YOUR RELIANCE ON ANY INFORMATION ON THE SERVICE IS SOLELY AT YOUR OWN RISK.</p>
            </LegalSection>

            <LegalSection title="AI-Generated Content Disclaimer">
                <p>Our Service integrates artificial intelligence ("AI") features, including models from Google's Gemini API, to assist with content generation, data analysis, reporting, and other functionalities ("AI Features"). You acknowledge, understand, and agree that:</p>
                <ul className="list-disc list-inside space-y-2">
                    <li>AI-generated content is probabilistic and may be inaccurate, incomplete, or contain material errors. It may produce biased or offensive content that does not represent our views.</li>
                    <li>The content produced by AI Features is NOT a substitute for professional human judgment, review, and verification. You are solely and exclusively responsible for the review, fact-checking, and final approval of any content generated or suggested by the AI Features before its use, publication, or dissemination.</li>
                    <li>OPAIMS disclaims any and all liability for any loss, damage, or harm, including but not limited to direct, indirect, consequential, or special damages, arising from your use of or reliance on any content produced by the AI Features. Reliance on such content is undertaken strictly at your own risk.</li>
                </ul>
            </LegalSection>

            <LegalSection title="Professional Disclaimer">
                <p>The Service cannot and does not contain professional advice. The information is provided for general informational and educational purposes only and is not a substitute for professional advice in any field, including but not limited to legal, financial, accounting, or Monitoring & Evaluation (M&E) consulting.</p>
                <p>Accordingly, before taking any actions based upon such information, we strongly encourage you to consult with the appropriate professionals. We do not provide any kind of professional advice. THE USE OR RELIANCE OF ANY INFORMATION CONTAINED ON THIS SITE OR OUR SERVICE IS SOLELY AT YOUR OWN RISK.</p>
            </LegalSection>

            <LegalSection title="External Links Disclaimer">
                <p>The Service may contain (or you may be sent through the Service) links to other websites or content belonging to or originating from third parties. Such external links are not investigated, monitored, or checked for accuracy, adequacy, validity, reliability, availability, or completeness by us. WE DO NOT WARRANT, ENDORSE, GUARANTEE, OR ASSUME RESPONSIBILITY FOR THE ACCURACY OR RELIABILITY OF ANY INFORMATION OFFERED BY THIRD-PARTY WEBSITES LINKED THROUGH THE SERVICE.</p>
            </LegalSection>

        </div>
      </main>
      <LandingFooter />
    </div>
  );
};
export default DisclaimerPage;