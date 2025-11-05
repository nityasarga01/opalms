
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

const TermsPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <LandingNavbar />
      <main className="flex-grow pt-28 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-6">Terms and Conditions</h1>
          <p className="text-sm text-gray-500 mb-8">Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

          <LegalSection title="1. Agreement to Terms">
            <p>These Terms and Conditions ("Terms") constitute a legally binding agreement made between you, whether personally or on behalf of an entity (“you”) and **OPAIMS (Organization Project & Impact Management System)** ("we," "us," or "our"), concerning your access to and use of the www.opaims.com website as well as any other media form, media channel, mobile website or mobile application related, linked, or otherwise connected thereto (collectively, the “Service”).</p>
            <p>You agree that by accessing the Service, you have read, understood, and agree to be bound by all of these Terms. If you do not agree with all of these Terms, then you are expressly prohibited from using the Service and you must discontinue use immediately. Our Privacy Policy, available <Link to="/privacy" className="text-sky-600 hover:underline">here</Link>, is incorporated into these Terms by reference.</p>
          </LegalSection>

          <LegalSection title="2. User Eligibility and Accounts">
            <p>The Service is intended for users who are at least 18 years old. Persons under the age of 18 are not permitted to use or register for the Service.</p>
            <p>You are responsible for maintaining the confidentiality of your account credentials (username and password). You agree to accept responsibility for any and all activities or actions that occur under your account.</p>
          </LegalSection>
          
          <LegalSection title="3. User Data and Responsibilities">
            <p>You are solely responsible for all data, including project information, financial records, Monitoring & Evaluation (M&E) LogFrames, reports, and any other content that you or your organization's users upload, post, or otherwise transmit via the Service ("User Data").</p>
            <p>You represent and warrant that you have all necessary rights, licenses, and permissions to your User Data and that your User Data does not infringe or violate the rights of any third party. We take no responsibility and assume no liability for any User Data. You are responsible for maintaining your own backups of your User Data.</p>
          </LegalSection>

          <LegalSection title="4. Artificial Intelligence (AI) Features">
            <p>Our Service utilizes artificial intelligence models, including Google's Gemini API, to provide features such as report generation and data analysis ("AI Features"). The content produced by these AI Features is for assistance purposes only.</p>
            <p>You acknowledge that AI-generated content may be inaccurate, incomplete, or otherwise flawed. You are solely and exclusively responsible for independently verifying, validating, and approving all AI-generated content before any use or reliance. OPAIMS disclaims all liability for any loss or damage arising from your use of or reliance on AI Features.</p>
          </LegalSection>

          <LegalSection title="5. Intellectual Property Rights">
            <p>Other than the User Data which you own, under these Terms, OPAIMS and/or its licensors own all the intellectual property rights and materials contained in this Service, including all software, text, graphics, and logos. You are granted a limited, non-exclusive, non-transferable license only for purposes of utilizing the Service as intended.</p>
            <p>You grant OPAIMS a worldwide, non-exclusive, royalty-free license to use, process, store, and display your User Data solely to the extent necessary to provide, maintain, and improve the Service for you and your organization.</p>
          </LegalSection>

          <LegalSection title="6. Termination">
              <p>We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever and without limitation, including but not limited to a breach of the Terms.</p>
              <p>If we terminate or suspend your account for any reason, you are prohibited from registering and creating a new account under your name, a fake or borrowed name, or the name of any third party, even if you may be acting on behalf of the third party. Upon termination, your right to use the Service will cease immediately.</p>
          </LegalSection>
          
          <LegalSection title="7. Disclaimer of Warranties">
            <p>The Service is provided "as is," and "as available" with all faults, and OPAIMS expresses no representations or warranties, of any kind related to this Service or the materials contained on this Service. Also, nothing contained on this Service shall be interpreted as providing professional advice to you.</p>
          </LegalSection>

          <LegalSection title="8. Limitation of Liability">
            <p>In no event shall OPAIMS, nor any of its officers, directors, and employees, be held liable for anything arising out of or in any way connected with your use of this Service whether such liability is under contract, tort or otherwise. OPAIMS, including its officers, directors, and employees shall not be held liable for any indirect, consequential, or special liability arising out of or in any way related to your use of this Service.</p>
          </LegalSection>
          
          <LegalSection title="9. Indemnification">
            <p>You hereby agree to indemnify to the fullest extent OPAIMS from and against any and/or all liabilities, costs, demands, causes of action, damages, and expenses (including reasonable attorney’s fees) arising in any way related to your breach of any of the provisions of these Terms.</p>
          </LegalSection>
          
          <LegalSection title="10. Dispute Resolution">
             <p>The parties agree to first attempt to negotiate any dispute (except those disputes expressly provided below) informally for at least thirty (30) days before initiating arbitration or court proceedings. Such informal negotiations commence upon written notice from one party to the other.</p>
             <p>If the parties are unable to resolve a dispute through informal negotiations, the dispute will be finally and exclusively resolved by binding arbitration. The arbitration shall be commenced and conducted under the Arbitration and Conciliation Act, 1996 of India.</p>
          </LegalSection>

          <LegalSection title="11. Governing Law & Jurisdiction">
            <p>These Terms and any dispute or claim arising out of or in connection with them shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions.</p>
            <p>You irrevocably agree that the courts at **Ghaziabad, Uttar Pradesh, India** shall have exclusive jurisdiction to settle any dispute or claim that arises out of or in connection with these Terms or their subject matter or formation (including non-contractual disputes or claims) that is not resolved by arbitration.</p>
          </LegalSection>
          
          <LegalSection title="12. Changes to These Terms">
            <p>We reserve the right, in our sole discretion, to make changes or modifications to these Terms at any time and for any reason. We will alert you about any changes by updating the "Last Updated" date of these Terms. It is your responsibility to periodically review these Terms to stay informed of updates.</p>
          </LegalSection>

          <LegalSection title="13. Contact Us">
            <p>To resolve a complaint regarding the Service or to receive further information regarding use of the Service, please contact us at:</p>
            <div className="mt-2 bg-slate-100 p-4 rounded-lg">
                <p className="font-semibold">OPAIMS</p>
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
export default TermsPage;
