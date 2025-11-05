
import React, { useState, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import Avatar from './Avatar';
import BellIcon from '../icons/BellIcon';
import { formatDistanceToNow } from 'date-fns';
import Button from '../Button';
import PlusCircleIcon from '../icons/PlusCircleIcon';
import QuickAddTaskModal from './QuickAddTaskModal';
import ActivityLogModal from './ActivityLogModal'; // Changed from QuickAddActivityModal

const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const { notifications, unreadCount, markAllAsRead } = useNotifications();
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);

    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);


    if (!user) return null;

    return (
        <>
            <header className="h-20 flex-shrink-0 flex items-center justify-between bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 sticky top-0 z-30">
                {/* Left side */}
                <div className="flex items-center">
                    {/* Placeholder for search or other actions */}
                </div>

                {/* Right side */}
                <div className="flex items-center space-x-2">
                    {/* Quick Add Buttons */}
                     <Button variant="outline" size="sm" onClick={() => setIsActivityModalOpen(true)}>Log Activity</Button>
                     <Button variant="secondary" size="sm" leftIcon={<PlusCircleIcon className="w-5 h-5"/>} onClick={() => setIsTaskModalOpen(true)}>Quick Add Task</Button>
                    
                    {/* Notifications */}
                    <div className="relative">
                        <button onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 relative">
                            <BellIcon className="w-6 h-6 text-gray-500 dark:text-slate-400" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 flex h-4 w-4">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span>
                                </span>
                            )}
                        </button>
                        {isNotifMenuOpen && (
                            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-md shadow-lg border dark:border-slate-700 py-1 z-50">
                                <div className="px-4 py-2 flex justify-between items-center border-b dark:border-slate-700">
                                    <h3 className="font-semibold text-gray-800 dark:text-slate-200">Notifications</h3>
                                    <button onClick={markAllAsRead} className="text-xs text-sky-600 hover:underline">Mark all as read</button>
                                </div>
                                <ul className="max-h-80 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <li className="px-4 py-3 text-sm text-center text-gray-500 dark:text-slate-400">No new notifications</li>
                                    ) : (
                                        notifications.map(notif => (
                                        <li key={notif.id} className={`border-b dark:border-slate-700 ${!notif.isRead ? 'bg-sky-50 dark:bg-sky-900/50' : ''}`}>
                                            <Link to={notif.link} className="block px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700">
                                                <p className="text-sm text-gray-700 dark:text-slate-300">{notif.message}</p>
                                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}</p>
                                            </Link>
                                        </li>
                                    )))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* User Menu */}
                    <div className="relative">
                        <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center space-x-2">
                            <Avatar name={user.fullName} imageUrl={user.avatarUrl} className="w-10 h-10" />
                            <div className="hidden md:block text-left">
                                <p className="font-semibold text-sm text-gray-800 dark:text-slate-200">{user.fullName}</p>
                                <p className="text-xs text-gray-500 dark:text-slate-400">{user.organizationName}</p>
                            </div>
                        </button>
                        {isUserMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg border dark:border-slate-700 py-1 z-50">
                                <Link to="/app/profile-settings" className="block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">Profile & Settings</Link>
                                <button onClick={logout} className="w-full text-left block px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50">
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {isTaskModalOpen && (
                <QuickAddTaskModal
                    isOpen={isTaskModalOpen}
                    onClose={() => setIsTaskModalOpen(false)}
                />
            )}
             {isActivityModalOpen && (
                <ActivityLogModal
                    isOpen={isActivityModalOpen}
                    onClose={() => setIsActivityModalOpen(false)}
                    onSave={(activityData, projectId) => {
                        // This logic is now handled inside the modal itself
                    }}
                />
            )}
        </>
    );
};

export default Navbar;