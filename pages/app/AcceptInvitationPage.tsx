import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { useToast } from '../../contexts/ToastContext';
import { apiClient } from '../../utils/apiClient';

const AcceptInvitationPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);

  const [formData, setFormData] = useState({
    fullName: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const verifyToken = async () => {
        const hash = window.location.hash;
        const queryIndex = hash.indexOf('?');

        if (queryIndex === -1) {
            setError('No invitation token was found in the URL.');
            setIsVerifying(false);
            return;
        }

        const queryString = hash.substring(queryIndex);
        const params = new URLSearchParams(queryString);
        const urlToken = params.get('token');

        if (!urlToken) {
            setError('No invitation token was found.');
            setIsVerifying(false);
            return;
        }
        
        try {
            // This endpoint on the backend should verify the token and return the invited user's email
            const { data } = await apiClient(`/auth/verify-invitation?token=${urlToken}`);
            setToken(urlToken);
            setEmail(data.email);
            setFormData(prev => ({ ...prev, fullName: data.fullName || '' }));
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'This invitation link is invalid or has already been used.');
        } finally {
            setIsVerifying(false);
        }
    };
    
    verifyToken();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      showToast("Passwords do not match!", 'error');
      return;
    }
    if (!token) {
      showToast("An error occurred. Invitation token is missing.", "error");
      return;
    }

    setIsLoading(true);
    try {
      await apiClient('/auth/accept-invitation', {
          method: 'POST',
          body: {
              token,
              fullName: formData.fullName,
              password: formData.password
          }
      });
      
      showToast("Account activated successfully! Please log in with your new credentials.", 'success');
      navigate('/login');

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl hover:shadow-2xl transition-shadow duration-300">
        <div className="text-center mb-8">
          <Link to="/" className="text-4xl font-bold text-sky-700">
            OPAIMS <span className="text-yellow-500">2</span>
          </Link>
          <h2 className="mt-2 text-2xl font-semibold text-gray-700">Accept Your Invitation</h2>
        </div>
        
        {isVerifying && <p className="text-center text-gray-600">Verifying invitation...</p>}

        {error && !isVerifying && (
            <div className="text-center p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700 font-semibold">{error}</p>
                 <Link to="/" className="text-sky-600 hover:underline mt-2 inline-block">Go to Homepage</Link>
            </div>
        )}

        {email && !error && !isVerifying && (
            <>
                <p className="text-center text-gray-600 mb-6">You've been invited to join. Complete your account setup for <span className="font-semibold text-gray-800">{email}</span>.</p>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name <span className="text-red-500">*</span></label>
                        <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 sm:text-sm"
                        placeholder="e.g., Jane Doe"
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Create Password <span className="text-red-500">*</span></label>
                        <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        minLength={6}
                        value={formData.password}
                        onChange={handleChange}
                        className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 sm:text-sm"
                        placeholder="••••••••"
                        />
                    </div>
                     <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm Password <span className="text-red-500">*</span></label>
                        <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        minLength={6}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 sm:text-sm"
                        placeholder="••••••••"
                        />
                    </div>
                    <div>
                        <Button type="submit" fullWidth variant="secondary" size="lg" disabled={isLoading}>
                        {isLoading ? 'Activating...' : 'Activate Account'}
                        </Button>
                    </div>
                </form>
            </>
        )}
      </div>
    </div>
  );
};

export default AcceptInvitationPage;