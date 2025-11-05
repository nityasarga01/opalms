
import React, { useMemo } from 'react';
import { Project, Task } from './ProjectFormModal';
import { differenceInDays, format } from 'date-fns';

interface GanttChartViewProps {
  project: Project;
}

const GanttChartView: React.FC<GanttChartViewProps> = ({ project }) => {
  const { tasks, startDate, endDate } = project;

  const { projectDuration, chartTasks, gridLines } = useMemo(() => {
    if (!startDate || !endDate) {
        return { projectDuration: 0, chartTasks: [], gridLines: [] };
    }
    const projStart = new Date(startDate);
    const projEnd = new Date(endDate);

    if (isNaN(projStart.getTime()) || isNaN(projEnd.getTime())) {
        return { projectDuration: 0, chartTasks: [], gridLines: [] };
    }

    const projectDuration = differenceInDays(projEnd, projStart) + 1;

    const chartTasks = tasks.map(task => {
      const taskStart = task.createdAt ? new Date(task.createdAt) : projStart;
      const taskEnd = task.dueDate ? new Date(task.dueDate) : new Date(taskStart.getTime() + 7 * 24 * 60 * 60 * 1000); // Default 7 days duration
      
      const offset = differenceInDays(taskStart, projStart);
      const duration = differenceInDays(taskEnd, taskStart) + 1;

      return {
        ...task,
        gantt: {
          offset: Math.max(0, offset),
          duration: Math.max(1, duration),
        },
      };
    }).sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const gridLines = Array.from({ length: projectDuration }, (_, i) => i);

    return { projectDuration, chartTasks, gridLines };
  }, [tasks, startDate, endDate]);

  if (tasks.length === 0 || projectDuration <= 0) {
    return (
        <div className="text-center p-8 bg-white rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-700">No Tasks or Invalid Dates for Timeline</h3>
            <p className="text-sm text-gray-500">Add tasks and ensure the project has valid start and end dates to see the Gantt chart.</p>
        </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm overflow-x-auto">
      <div className="gantt-chart" style={{ width: `${projectDuration * 40}px`, minWidth: '100%' }}>
        {/* Header */}
        <div className="gantt-header grid" style={{ gridTemplateColumns: `150px repeat(${projectDuration}, 40px)` }}>
            <div className="font-semibold text-sm p-2 border-r border-b border-slate-200 sticky left-0 bg-white z-10">Task Name</div>
            {gridLines.map(day => (
                <div key={day} className="text-xs text-center p-2 border-b border-r border-slate-200">
                    D{day+1}
                </div>
            ))}
        </div>
        {/* Rows */}
        <div className="gantt-body relative">
           {/* Grid background */}
            <div className="grid absolute inset-0" style={{ gridTemplateColumns: `150px repeat(${projectDuration}, 40px)`}}>
                <div className="sticky left-0 bg-white z-0"></div>
                {gridLines.map(day => (
                    <div key={day} className="h-full border-r border-slate-100"></div>
                ))}
            </div>

            {chartTasks.map((task, index) => (
                <div key={task.id} className="grid items-center" style={{ gridTemplateColumns: `150px repeat(${projectDuration}, 40px)`, height: '40px' }}>
                    <div className="text-sm p-2 truncate border-r border-b border-slate-200 sticky left-0 bg-white z-10" title={task.title}>
                        {task.title}
                    </div>
                    <div className="h-full col-start-2 col-span-full relative border-b border-slate-200">
                         <div 
                            className="absolute top-1/2 -translate-y-1/2 h-6 bg-sky-500 hover:bg-sky-600 rounded-md transition-colors"
                            style={{
                                left: `${task.gantt.offset * 40}px`,
                                width: `${task.gantt.duration * 40}px`
                            }}
                            title={`${task.title} (Duration: ${task.gantt.duration} days)`}
                         >
                            <span className="text-xs text-white px-2 truncate absolute inset-0 flex items-center">{task.title}</span>
                         </div>
                    </div>
                </div>
            ))}

            {/* Dependency Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
                {chartTasks.flatMap((task, taskIndex) => 
                    task.dependencyIds.map(depId => {
                        const dependencyTask = chartTasks.find(t => t.id === depId);
                        const dependencyTaskIndex = chartTasks.findIndex(t => t.id === depId);
                        if (!dependencyTask) return null;

                        const startX = (dependencyTask.gantt.offset + dependencyTask.gantt.duration) * 40;
                        const startY = dependencyTaskIndex * 40 + 20;
                        const endX = task.gantt.offset * 40;
                        const endY = taskIndex * 40 + 20;

                        return (
                             <path 
                                key={`${task.id}-${depId}`}
                                d={`M ${startX} ${startY} L ${startX + 20} ${startY} L ${startX + 20} ${endY} L ${endX} ${endY}`}
                                stroke="#f59e0b"
                                strokeWidth="2"
                                fill="none"
                                markerEnd="url(#arrow)"
                            />
                        )
                    })
                )}
                 <defs>
                    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
                    </marker>
                </defs>
            </svg>
        </div>
      </div>
    </div>
  );
};

export default GanttChartView;
