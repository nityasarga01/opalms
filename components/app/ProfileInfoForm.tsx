import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import Avatar from './Avatar';
import CameraIcon from '../icons/CameraIcon';

const ProfileInfoForm: React.FC = () => {
    const { user, updateCurrentUser } = useAuth();
    const { showToast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form fields state
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [contactNumber, setContactNumber] = useState(user?.contactNumber || '');
    const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatarUrl || null);
    
    // Initial state to compare against for changes
    const [initialState, setInitialState] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        contactNumber: user?.contactNumber || '',
        avatarUrl: user?.avatarUrl || null,
    });
    
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            const state = {
                fullName: user.fullName || '',
                email: user.email || '',
                contactNumber: user.contactNumber || '',
                avatarUrl: user.avatarUrl || null,
            };
            setFullName(state.fullName);
            setEmail(state.email);
            setContactNumber(state.contactNumber);
            setAvatarPreview(state.avatarUrl);
            setInitialState(state);
        }
    }, [user]);

    const hasChanges = 
        fullName !== initialState.fullName ||
        email !== initialState.email ||
        contactNumber !== initialState.contactNumber ||
        avatarPreview !== initialState.avatarUrl;

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fullName.trim()) {
            showToast('Full name cannot be empty.', 'error');
            return;
        }
        if (!email.trim()) {
            showToast('Email cannot be empty.', 'error');
            return;
        }
        setIsLoading(true);
        try {
            const updatedUserData = {
                fullName,
                email,
                contactNumber,
                avatarUrl: avatarPreview || undefined,
            };
            const updatedUser = await updateCurrentUser(updatedUserData);
            showToast('Profile updated successfully!', 'success');
            if (updatedUser) {
                // After successful save, update the initial state to the new state
                setInitialState({
                    fullName: updatedUser.fullName,
                    email: updatedUser.email,
                    contactNumber: updatedUser.contactNumber || '',
                    avatarUrl: updatedUser.avatarUrl || null
                });
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update profile.';
            showToast(message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) return null;

    return (
        <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
                    <p className="text-sm text-gray-500">Update your photo and personal details here.</p>
                </div>
                <div className="flex items-center space-x-6">
                    <div className="relative">
                        <Avatar name={user.fullName} imageUrl={avatarPreview || undefined} className="w-24 h-24 text-3xl" />
                        <button
                            type="button"
                            onClick={handleAvatarClick}
                            className="absolute -bottom-1 -right-1 bg-white rounded-full p-2 border border-gray-300 shadow-sm hover:bg-gray-100 transition"
                            aria-label="Change profile picture"
                        >
                            <CameraIcon className="w-5 h-5 text-gray-600" />
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/png, image/jpeg, image/gif"
                        />
                    </div>
                    <div>
                        <p className="font-bold text-gray-700">{user.fullName}</p>
                        <p className="text-sm text-gray-500">{user.role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                        />
                    </div>
                    <div className="md:col-span-2">
                         <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700">Contact Number</label>
                        <input
                            id="contactNumber"
                            type="tel"
                            value={contactNumber}
                            onChange={(e) => setContactNumber(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                            placeholder="e.g., 9876543210"
                        />
                    </div>
                </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 text-right rounded-b-lg">
                <Button type="submit" variant="secondary" disabled={isLoading || !hasChanges}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </form>
    );
};

export default ProfileInfoForm;
