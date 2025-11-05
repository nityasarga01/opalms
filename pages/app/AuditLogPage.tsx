import React, { useState, useEffect, useMemo } from 'react';
import { getLogs, AuditLogEntry } from '../../services/auditLogService';
import { User } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import ClipboardDocumentListIcon from '../../components/icons/ClipboardDocumentListIcon';
import Avatar from '../../components/app/Avatar';

const AuditLogPage: React.FC = () => {
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [userFilter, setUserFilter] = useState<string>('all');
    const [actionFilter, setActionFilter] = useState<string>('all');

    useEffect(() => {
        // FIX: Await the async getLogs function before setting state.
        const fetchLogs = async () => {
            const fetchedLogs = await getLogs();
            setLogs(fetchedLogs);
        };
        fetchLogs();

        const savedUsers = localStorage.getItem('opaims-users');
        if (savedUsers) {
            setUsers(JSON.parse(savedUsers));
        }
    }, []);

    const actionTypes = useMemo(() => {
        return [...new Set(logs.map(log => log.action))];
    }, [logs]);

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            const userMatch = userFilter === 'all' || log.actor.id === userFilter;
            const actionMatch = actionFilter === 'all' || log.action === actionFilter;
            return userMatch && actionMatch;
        });
    }, [logs, userFilter, actionFilter]);

    const getUserById = (id: string) => users.find(u => u.id === id);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <ClipboardDocumentListIcon className="w-8 h-8 mr-3" />
                    Audit Log
                </h1>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                <div className="flex items-center space-x-4 mb-4">
                    <h3 className="text-lg font-semibold text-gray-700">Recent Events</h3>
                    <select value={userFilter} onChange={e => setUserFilter(e.target.value)} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm bg-white">
                        <option value="all">All Users</option>
                        {users.map(user => <option key={user.id} value={user.id}>{user.fullName}</option>)}
                    </select>
                    <select value={actionFilter} onChange={e => setActionFilter(e.target.value)} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm bg-white">
                        <option value="all">All Actions</option>
                        {actionTypes.map(action => <option key={action} value={action}>{action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                    </select>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actor</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredLogs.map(log => {
                                const actor = getUserById(log.actor.id) || log.actor;
                                return (
                                    <tr key={log.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <Avatar name={actor.fullName} imageUrl={actor.avatarUrl} className="w-8 h-8 mr-3"/>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{actor.fullName}</div>
                                                    <div className="text-xs text-gray-500">{actor.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {log.action.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{log.details}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format(new Date(log.timestamp), 'PPpp')}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AuditLogPage;