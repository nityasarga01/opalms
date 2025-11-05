
import React, { useState, useEffect } from 'react';
import { Project, Task } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import TaskCard from './TaskCard';
import PlusIcon from '../icons/PlusIcon';
import Button from '../Button';

interface KanbanBoardProps {
    project: Project;
    onEditTask: (task: Task) => void;
    allUsers: User[];
    onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

const columns = [
    { id: 'To Do', title: 'To Do' },
    { id: 'In Progress', title: 'In Progress' },
    { id: 'Done', title: 'Done' },
];

const KanbanBoard: React.FC<KanbanBoardProps> = ({ project, onEditTask, allUsers, onUpdateTask }) => {
    const [tasks, setTasks] = useState(project.tasks);

    // FIX: Sync local state with props to prevent stale data issues.
    useEffect(() => {
        setTasks(project.tasks);
    }, [project.tasks]);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
        e.dataTransfer.setData('taskId', taskId);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: 'To Do' | 'In Progress' | 'Done') => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        const task = tasks.find(t => t.id === taskId);
        
        if (task && task.status !== newStatus) {
            // Optimistic UI update for a smooth user experience
            const updatedTasks = tasks.map(t => 
                t.id === taskId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t
            );
            setTasks(updatedTasks);
            
            // FIX: Call the prop to update the state in the parent component.
            onUpdateTask(taskId, { status: newStatus });
        }
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    return (
        <div className="flex flex-col md:flex-row gap-4 overflow-x-auto p-1">
            {columns.map(column => (
                <div key={column.id} className="bg-slate-100 rounded-lg p-3 flex-shrink-0 w-full md:w-80">
                    <h3 className="font-semibold text-gray-700 mb-3 px-1">{column.title}</h3>
                    <div 
                        onDrop={(e) => handleDrop(e, column.id as any)}
                        onDragOver={handleDragOver}
                        className="space-y-3 min-h-[200px]"
                    >
                        {tasks
                            .filter(task => task.status === column.id)
                            .map(task => (
                                <div key={task.id} onDragStart={(e) => handleDragStart(e, task.id)}>
                                    <TaskCard task={task} onEditTask={onEditTask} users={allUsers} />
                                </div>
                            ))
                        }
                    </div>
                     <Button fullWidth variant="ghost" onClick={() => onEditTask({} as Task)} className="mt-3 text-sm" leftIcon={<PlusIcon className="w-4 h-4"/>}>
                        Add task
                    </Button>
                </div>
            ))}
        </div>
    );
};

export default KanbanBoard;
