
import React, { useState, useMemo } from 'react';
import { Project, Task } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import TaskCard from './TaskCard';

interface PortfolioBoardProps {
    projects: Project[];
    allUsers: User[];
    onEditTask: (task: Task) => void;
}

const columns = [
    { id: 'To Do', title: 'To Do' },
    { id: 'In Progress', title: 'In Progress' },
    { id: 'Done', title: 'Done' },
];

const PortfolioBoard: React.FC<PortfolioBoardProps> = ({ projects, allUsers, onEditTask }) => {

    const allTasks = useMemo(() => {
        return projects.flatMap(p => 
            (p.tasks || []).map(t => ({ ...t, projectName: p.name }))
        );
    }, [projects]);

    // Note: Drag and drop state management across a portfolio is complex
    // and would typically involve a global state manager (like Redux or Zustand)
    // and backend updates. This is a simplified read-only version.

    return (
        <div className="flex flex-col md:flex-row gap-4 overflow-x-auto p-1">
            {columns.map(column => (
                <div key={column.id} className="bg-slate-100 rounded-lg p-3 flex-shrink-0 w-full md:w-80">
                    <h3 className="font-semibold text-gray-700 mb-3 px-1">{column.title}</h3>
                    <div className="space-y-3 min-h-[200px]">
                        {allTasks
                            .filter(task => task.status === column.id)
                            .map(task => (
                                <TaskCard 
                                    key={task.id} 
                                    task={task} 
                                    onEditTask={onEditTask} 
                                    users={allUsers} 
                                />
                            ))
                        }
                         {allTasks.filter(task => task.status === column.id).length === 0 && (
                            <div className="text-center text-sm text-gray-400 pt-10">No tasks in this stage.</div>
                         )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default PortfolioBoard;
