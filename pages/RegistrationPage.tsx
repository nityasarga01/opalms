import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth, UserRole } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';


const RegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    password: '',
    confirmPassword: '',
    role: '' as UserRole | '',
    organizationName: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      showToast("Passwords do not match!", 'error');
      return;
    }
    if (!formData.role) {
      showToast("Please select a role.", 'error');
      return;
    }
     if (!agreedToTerms || !agreedToPrivacy) {
      showToast("You must agree to the Terms and Privacy Policy.", 'error');
      return;
    }
    setIsLoading(true);
    try {
      const successMessage = await register({
        fullName: formData.fullName,
        email: formData.email,
        contactNumber: formData.contactNumber,
        password: formData.password,
        role: formData.role as UserRole,
        organizationName: formData.organizationName,
      });
      showToast(successMessage, 'success', 10000); // Show toast for 10 seconds
      navigate('/login');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const userRoles: { value: UserRole, label: string }[] = [
    { value: 'team_member', label: 'Team Member' },
    { value: 'project_manager', label: 'Project Manager' },
    { value: 'ngo_admin', label: 'Organization Admin' },
    // Super Admin removed for security
  ];
  
  const roleDescriptions: Record<UserRole, string> = {
    ngo_admin: 'Full access to manage projects, users, and settings for your organization.',
    project_manager: 'Can create and manage assigned projects and team tasks.',
    team_member: 'Can view projects and collaborate on assigned tasks.',
    super_admin: '', // Not selectable
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-xl bg-white p-8 sm:p-10 rounded-xl shadow-2xl my-8 hover:shadow-2xl transition-shadow duration-300">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <span className="text-4xl font-bold text-sky-700">OPAIMS <span className="text-yellow-500">2</span></span>
          </Link>
          <h1 className="text-3xl font-semibold text-gray-800">Create Your Account</h1>
          <p className="mt-2 text-gray-600">Join OPAIMS and start driving results with purpose.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              value={formData.fullName}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
              placeholder="e.g., Jane Doe"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
                placeholder="you@example.com"
              />
            </div>
             <div>
              <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Contact Number
              </label>
              <input
                id="contactNumber"
                name="contactNumber"
                type="tel"
                value={formData.contactNumber}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
                placeholder="e.g., 9876543210"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
              placeholder="••••••••"
            />
            <p className="mt-1 text-xs text-gray-500">Min. 6 characters</p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={formData.confirmPassword}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
              placeholder="••••••••"
            />
          </div>
          
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              I am registering as a/an... <span className="text-red-500">*</span>
            </label>
            <select
              id="role"
              name="role"
              required
              value={formData.role}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm bg-white transition-all duration-150"
            >
              <option value="" disabled>-- Select Your Role --</option>
              {userRoles.map(role => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </select>
             <p className="mt-2 text-xs text-gray-500 h-8 transition-all duration-300">
                {formData.role ? roleDescriptions[formData.role as UserRole] : 'Please select your role in the organization.'}
            </p>
          </div>

          <div>
            <label htmlFor="organizationName" className="block text-sm font-medium text-gray-700 mb-1">
              Organization Name <span className="text-red-500">*</span>
            </label>
            <input
              id="organizationName"
              name="organizationName"
              type="text"
              required
              value={formData.organizationName}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
              placeholder="Your Organization / Company / Foundation Name"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-start">
                <input id="terms" name="terms" type="checkbox" checked={agreedToTerms} onChange={e => setAgreedToTerms(e.target.checked)} className="h-4 w-4 mt-0.5 rounded border-gray-300 text-sky-600 focus:ring-sky-500" />
                <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                    I agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer" className="font-medium text-sky-600 hover:underline">Terms & Conditions</Link>. <span className="text-red-500">*</span>
                </label>
            </div>
             <div className="flex items-start">
                <input id="privacy" name="privacy" type="checkbox" checked={agreedToPrivacy} onChange={e => setAgreedToPrivacy(e.target.checked)} className="h-4 w-4 mt-0.5 rounded border-gray-300 text-sky-600 focus:ring-sky-500" />
                <label htmlFor="privacy" className="ml-2 block text-sm text-gray-700">
                    I have read and agree to the <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="font-medium text-sky-600 hover:underline">Privacy Policy</Link>. <span className="text-red-500">*</span>
                </label>
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              fullWidth
              variant="secondary"
              size="lg"
              disabled={isLoading || !agreedToTerms || !agreedToPrivacy}
            >
              {isLoading ? 'Registering...' : 'Register with Purpose'}
            </Button>
          </div>
        </form>
        <p className="mt-8 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-sky-600 hover:text-sky-500">
            Sign in here
          </Link>
        </p>
      </div>
       <footer className="text-center pb-8">
        <p className="text-sm text-gray-500">&copy; {currentYear} OPAIMS. Guiding your impact.</p>
      </footer>
    </div>
  );
};

export default RegistrationPage;
