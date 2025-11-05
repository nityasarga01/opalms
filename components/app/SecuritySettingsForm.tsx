
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import ArchiveBoxXMarkIcon from '../icons/ArchiveBoxXMarkIcon';
import NoSymbolIcon from '../icons/NoSymbolIcon';

const SecuritySettingsForm: React.FC = () => {
    const { user, changePassword, deactivateAccount, deleteAccount } = useAuth();
    const { showToast } = useToast();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            showToast('New passwords do not match.', 'error');
            return;
        }
        if (newPassword.length < 6) {
            showToast('New password must be at least 6 characters long.', 'error');
            return;
        }
        setIsLoading(true);
        try {
            await changePassword(currentPassword, newPassword);
            showToast('Password updated successfully!', 'success');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update password.';
            showToast(message, 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDeactivate = async () => {
        try {
            await deactivateAccount();
            showToast('Account deactivated. You can reactivate by logging in again.', 'info');
            // App will redirect on context change
        } catch (error) {
            showToast('Failed to deactivate account.', 'error');
        }
    };
    
    const handleDelete = async () => {
        if (deleteConfirmationText !== user?.email) {
            showToast('Confirmation text does not match.', 'error');
            return;
        }
        try {
            await deleteAccount();
            showToast('Account has been permanently deleted.', 'info');
             // App will redirect on context change
        } catch (error) {
            showToast('Failed to delete account.', 'error');
        }
    };


    return (
        <>
        <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100">Change Password</h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400">Update your password for enhanced security.</p>
                </div>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-slate-300">Current Password</label>
                        <input
                            id="currentPassword"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                        />
                    </div>
                    <div>
                        <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-slate-300">New Password</label>
                        <input
                            id="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            minLength={6}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                        />
                    </div>
                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-slate-300">Confirm New Password</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                        />
                    </div>
                </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800/50 text-right rounded-b-lg border-t dark:border-slate-700">
                <Button type="submit" variant="secondary" disabled={isLoading}>
                    {isLoading ? 'Updating...' : 'Update Password'}
                </Button>
            </div>
        </form>

        {/* Danger Zone */}
        <div className="p-6 mt-6 border-t border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 rounded-b-lg">
             <h3 className="text-lg font-semibold text-red-800 dark:text-red-300">Danger Zone</h3>
             <div className="mt-4 space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                        <p className="font-medium text-gray-900 dark:text-slate-200">Deactivate your account</p>
                        <p className="text-sm text-gray-600 dark:text-slate-400">Your account will be disabled. You can reactivate it by logging in again.</p>
                    </div>
                    <Button variant="outline" className="border-red-500 text-red-600 hover:bg-red-100 dark:text-red-400 dark:border-red-400 dark:hover:bg-red-900/50 mt-2 md:mt-0" onClick={() => setIsDeactivateModalOpen(true)}>Deactivate</Button>
                </div>
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                        <p className="font-medium text-gray-900 dark:text-slate-200">Delete your account</p>
                        <p className="text-sm text-gray-600 dark:text-slate-400">Permanently delete your account and all of its content. This action is irreversible.</p>
                    </div>
                    <Button variant="outline" className="border-red-500 text-red-600 hover:bg-red-100 dark:text-red-400 dark:border-red-400 dark:hover:bg-red-900/50 mt-2 md:mt-0" onClick={() => setIsDeleteModalOpen(true)}>Delete Account</Button>
                </div>
             </div>
        </div>
        
        {/* Deactivate Modal */}
        {isDeactivateModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md">
                    <div className="p-6 text-center">
                        <ArchiveBoxXMarkIcon className="w-12 h-12 mx-auto text-yellow-500"/>
                        <h3 className="text-lg font-semibold mt-4">Deactivate Account</h3>
                        <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">Are you sure you want to deactivate your account? You can always reactivate it by simply logging back in.</p>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 dark:bg-slate-700/50 flex justify-end space-x-3">
                        <Button variant="outline" onClick={() => setIsDeactivateModalOpen(false)}>Cancel</Button>
                        <Button className="bg-yellow-500 hover:bg-yellow-600 text-black" onClick={handleDeactivate}>Deactivate</Button>
                    </div>
                </div>
            </div>
        )}
        
        {/* Delete Modal */}
        {isDeleteModalOpen && (
             <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md">
                    <div className="p-6">
                        <div className="text-center">
                            <NoSymbolIcon className="w-12 h-12 mx-auto text-red-500"/>
                            <h3 className="text-lg font-semibold mt-4">Delete Account</h3>
                            <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">This action is permanent and cannot be undone. To confirm, please type your email address below.</p>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="deleteConfirm" className="block text-sm font-medium text-center text-gray-700 dark:text-slate-300">
                                Type <strong className="text-red-600 dark:text-red-400">{user?.email}</strong> to confirm.
                            </label>
                            <input 
                                id="deleteConfirm"
                                type="text"
                                value={deleteConfirmationText}
                                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm dark:bg-slate-700"
                            />
                        </div>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 dark:bg-slate-700/50 flex justify-end space-x-3">
                        <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
                        <Button className="bg-red-600 hover:bg-red-700 text-white" disabled={deleteConfirmationText !== user?.email} onClick={handleDelete}>Delete Account</Button>
                    </div>
                </div>
            </div>
        )}

        </>
    );
};

export default SecuritySettingsForm;