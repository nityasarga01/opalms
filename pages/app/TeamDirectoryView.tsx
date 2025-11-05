
import React, { useState, useEffect, useMemo } from 'react';
import { User, useAuth } from '../../contexts/AuthContext';
import { Project, sanitizeProject } from '../../components/app/ProjectFormModal';
import UserCard from '../../components/app/UserCard';

const TeamDirectoryView: React.FC = () => {
    const { user: currentUser } = useAuth();
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const savedUsers = localStorage.getItem('opaims-users');
        const savedProjects = localStorage.getItem('opaims-projects');
        if (savedUsers) setAllUsers(JSON.parse(savedUsers));
        if (savedProjects) setAllProjects(JSON.parse(savedProjects).map(sanitizeProject));
    }, []);

    const filteredUsers = useMemo(() => {
        return allUsers.filter(user => 
            user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allUsers, searchTerm]);


    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Team Directory</h2>
                <div className="mt-2">
                    <input
                        type="search"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"
                    />
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredUsers.map(user => (
                    <UserCard key={user.id} user={user} projects={allProjects} />
                ))}
            </div>
            {filteredUsers.length === 0 && (
                <p className="text-center text-gray-500 py-10">No users found.</p>
            )}
        </div>
    );
};

export default TeamDirectoryView;
