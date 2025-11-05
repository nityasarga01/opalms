
import React from 'react';
import { Link } from 'react-router-dom';
import LandingNavbar from '../components/LandingNavbar';
import LandingFooter from '../components/LandingFooter';

const LegalSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
        <h2 className="text-2xl font-bold text-sky-700 mb-3">{title}</h2>
        <div className="space-y-4 text-gray-700 leading-relaxed">{children}</div>
    </div>
);

const PrivacyPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <LandingNavbar />
      <main className="flex-grow pt-28 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-6">Privacy Policy</h1>
          <p className="text-sm text-gray-500 mb-8">Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

          <LegalSection title="1. Introduction">
            <p>This Privacy Policy outlines the practices of **OPAIMS (Organization Project & Impact Management System)** ("we," "us," or "our") regarding the collection, use, and disclosure of your information through your use of our website and services (collectively, the "Service"). We are committed to protecting your privacy and handling your data in an open and transparent manner.</p>
            <p>By using the Service, you consent to the data practices described in this policy. This policy is incorporated into our <Link to="/terms" className="text-sky-600 hover:underline">Terms and Conditions</Link>.</p>
          </LegalSection>

          <LegalSection title="2. Information We Collect">
            <p>We act as a "Data Fiduciary" for the personal information you provide directly to us (like your account details) and as a "Data Processor" for the User Data you upload regarding your projects. We collect information necessary to provide and improve our services:</p>
            <ul className="list-disc list-inside space-y-2">
                <li><strong>Personal Identification Information:</strong> This includes your full name, email address, contact number, and professional role, provided during registration or profile setup.</li>
                <li><strong>Organizational and Project Data ("User Data"):</strong> As a core function of the Service, you will provide detailed information about your organization and its projects. This includes project names, goals, M&E LogFrames, KPIs, tasks, financial data, and uploaded documents. You are the Data Fiduciary for this data.</li>
                <li><strong>Data for AI Processing:</strong> Any text, notes, or data you submit to our AI features is sent for processing to our third-party provider, Google (Gemini API). We do not permanently store this raw input data on our servers after processing. This processing is subject to Google's Privacy Policy.</li>
                <li><strong>Technical and Usage Data:</strong> We automatically collect information when you use the Service, such as IP address, browser type, device characteristics, operating system, and usage patterns to maintain security and for internal analytics.</li>
            </ul>
          </LegalSection>

          <LegalSection title="3. How We Use Your Information">
            <p>We use your information for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2">
                <li>To provide, operate, and maintain our Service.</li>
                <li>To manage your account, including facilitating user invitations and team collaboration.</li>
                <li>To process your User Data as per your instructions to provide the core functionalities of the platform.</li>
                <li>To send your data to third-party AI processors at your request to generate insights and content.</li>
                <li>To communicate with you, respond to support requests, and send administrative messages.</li>
                <li>To monitor and analyze usage to improve the Service and for security purposes.</li>
            </ul>
          </LegalSection>

          <LegalSection title="4. Sharing and Disclosure of Information">
            <p>We do not sell your personal information. We may share your information in the following situations:</p>
            <ul className="list-disc list-inside space-y-2">
                <li><strong>With Your Consent:</strong> We may share your information for any other purpose with your explicit consent.</li>
                <li><strong>Third-Party Service Providers:</strong> We use third-party vendors for hosting (e.g., cloud services) and AI processing (Google). They have access to your information only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.</li>
                <li><strong>Compliance with Laws:</strong> We may disclose your information where we are legally required to do so in order to comply with applicable law, governmental requests, a judicial proceeding, court order, or legal process.</li>
            </ul>
          </LegalSection>

           <LegalSection title="5. Data Transfer">
            <p>Your information, including personal data, may be transferred to — and maintained on — computers located outside of your state, province, country, or other governmental jurisdiction where the data protection laws may differ. Specifically, for AI features, your data may be processed in any jurisdiction where our third-party provider (Google) maintains servers. We will take all steps reasonably necessary to ensure that your data is treated securely and in accordance with this Privacy Policy.</p>
          </LegalSection>

          <LegalSection title="6. Data Security and Retention">
            <p>We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. These measures include encryption of data in transit and at rest, access controls, and regular security reviews. However, please also remember that we cannot guarantee that the internet itself is 100% secure.</p>
            <p>We will retain your Personal Information for as long as your account is active or as needed to provide you services and to comply with our legal obligations, resolve disputes, and enforce our agreements.</p>
          </LegalSection>

          <LegalSection title="7. Children's Privacy">
             <p>Our Service is not intended for use by individuals under the age of 18. We do not knowingly collect personally identifiable information from children under 18. If you become aware that a child has provided us with Personal Information, please contact us immediately.</p>
          </LegalSection>

          <LegalSection title="8. Your Rights Under Indian Law">
            <p>In accordance with the **Digital Personal Data Protection Act, 2023 (DPDPA)** and other applicable laws in India, you have certain rights regarding your personal data:</p>
            <ul className="list-disc list-inside space-y-2">
                <li>The right to access and obtain a summary of your personal information.</li>
                <li>The right to correction, completion, and erasure of your personal data.</li>
                <li>The right to have your grievances redressed.</li>
                <li>The right to nominate another person to exercise your rights in the event of your death or incapacity.</li>
                <li>The right to withdraw your consent for the processing of your data at any time.</li>
            </ul>
             <p>To exercise these rights, please contact our Grievance Officer using the details below.</p>
          </LegalSection>

          <LegalSection title="9. Contact and Grievance Officer">
            <p>If you have any questions, concerns, or complaints about this Privacy Policy, or wish to exercise your rights, please contact our appointed Grievance Officer:</p>
            <div className="mt-2 bg-slate-100 p-4 rounded-lg">
                <p className="font-semibold">OPAIMS Grievance Officer</p>
                <p>Registered Address: Sahibabad, Ghaziabad, Uttar Pradesh, India</p>
                <p>Website: <a href="http://www.opaims.com" target="_blank" rel="noopener noreferrer" className="text-sky-600 hover:underline">www.opaims.com</a></p>
                <p>Email: <a href="mailto:support@opaims.com" className="text-sky-600 hover:underline">support@opaims.com</a></p>
            </div>
          </LegalSection>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
};
export default PrivacyPage;
