
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project, MOU } from './ProjectFormModal';
import MouIcon from '../icons/MouIcon';
import Button from '../Button';

interface MouPerformanceMatrixProps {
    projects: Project[];
    mous: MOU[];
}

interface PerformanceData {
    id: string;
    partnerName: string;
    funding: number;
    x: number; // budget utilization
    y: number; // task completion
    projectCount: number;
}

interface TooltipData extends PerformanceData {
    chartX: number; 
    chartY: number; 
}

const MouPerformanceMatrix: React.FC<MouPerformanceMatrixProps> = ({ projects, mous }) => {
    const navigate = useNavigate();
    const [tooltipData, setTooltipData] = useState<TooltipData | null>(null);

    const performanceData = useMemo((): PerformanceData[] => {
        return mous.map(mou => {
            if (!mou.fundingAmount || mou.fundingAmount === 0) return null;

            const linkedProjects = projects.filter(p => p.mouId === mou.id);
            const projectCount = linkedProjects.length;

            if (projectCount === 0) {
                return {
                    id: mou.id,
                    partnerName: mou.partnerName,
                    funding: mou.fundingAmount || 0,
                    x: 0,
                    y: 0,
                    projectCount,
                };
            }

            const totalBudget = linkedProjects.reduce((sum, p) => sum + (p.budget?.amount || 0), 0);
            const totalSpent = linkedProjects.flatMap(p => p.expenses || []).reduce((sum, e) => sum + e.amount, 0);
            const budgetUtilization = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

            const totalTasks = linkedProjects.flatMap(p => p.tasks || []).length;
            const completedTasks = linkedProjects.flatMap(p => p.tasks || []).filter(t => t.status === 'Done').length;
            const taskCompletion = totalTasks > 0 ? Math.min(100, (completedTasks / totalTasks) * 100) : 0;
            
            return {
                id: mou.id,
                partnerName: mou.partnerName,
                funding: mou.fundingAmount || 0,
                x: budgetUtilization,
                y: taskCompletion,
                projectCount,
            };
        }).filter((d): d is PerformanceData => d !== null);
    }, [projects, mous]);

    const maxFunding = Math.max(...performanceData.map(d => d.funding), 1);
    
    const currency = projects[0]?.budget?.currency || 'USD';
    const symbol = currency === 'INR' ? '₹' : '$';

    if (performanceData.length === 0) {
        return (
             <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 text-center flex flex-col items-center justify-center h-full min-h-[400px]">
                <div className="p-4 bg-slate-100 rounded-full mb-4">
                    <MouIcon className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">MOU Performance Matrix</h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto mb-4">This chart will appear once you link projects to MOUs that have a specified funding amount.</p>
                <Button variant="outline" size="sm" onClick={() => navigate('/app/mou-tracker')}>
                    Go to MOU Tracker
                </Button>
            </div>
        )
    }

    // Chart dimensions and padding
    const yAxisWidth = 30; // space for Y axis labels
    const xAxisHeight = 30; // space for X axis labels
    const topPadding = 10;
    const rightPadding = 10;

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-gray-700 mb-1">MOU Performance Matrix</h3>
            <p className="text-sm text-gray-500 mb-6">Analyze partner performance based on budget utilization and task completion. Bubble size reflects funding amount.</p>
            
            <div className="w-full" style={{ height: '350px' }}>
                <div className="relative w-full h-full">
                    {/* Y-AXIS LABEL */}
                    <div className="absolute left-0 top-0 h-full flex items-center justify-center" style={{ width: `${yAxisWidth}px`}}>
                        <span className="transform -rotate-90 whitespace-nowrap text-xs font-medium text-gray-500 tracking-wide">Task Completion (%) →</span>
                    </div>

                    {/* X-AXIS LABEL */}
                     <div className="absolute bottom-0 w-full flex items-center justify-center" style={{ height: `${xAxisHeight}px`, left: `${yAxisWidth}px`, right: `${rightPadding}px` }}>
                        <span className="text-xs font-medium text-gray-500 tracking-wide">Budget Utilization (%) →</span>
                    </div>

                    {/* CHART AREA */}
                    <div className="absolute" style={{ left: `${yAxisWidth}px`, top: `${topPadding}px`, right: `${rightPadding}px`, bottom: `${xAxisHeight}px` }}>
                        <div className="relative w-full h-full">
                            {/* Grid lines & Quadrants */}
                            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                                <div className="border-r border-b border-dashed border-slate-300 bg-yellow-50/70"></div>
                                <div className="border-b border-dashed border-slate-300 bg-green-50/70"></div>
                                <div className="border-r border-dashed border-slate-300 bg-orange-50/70"></div>
                                <div className="bg-red-50/70"></div>
                            </div>

                             {/* Quadrant Labels */}
                             <div className="absolute top-2 right-2 text-xs font-semibold text-green-700 bg-white/70 px-2 py-0.5 rounded">High Performers</div>
                             <div className="absolute top-2 left-2 text-xs font-semibold text-yellow-700 bg-white/70 px-2 py-0.5 rounded">Underutilized</div>
                             <div className="absolute bottom-2 left-2 text-xs font-semibold text-orange-700 bg-white/70 px-2 py-0.5 rounded">Lagging</div>
                             <div className="absolute bottom-2 right-2 text-xs font-semibold text-red-700 bg-white/70 px-2 py-0.5 rounded">At Risk</div>

                             {/* Axis Lines */}
                             <div className="absolute top-0 bottom-0 left-0 w-px bg-slate-300"></div>
                             <div className="absolute left-0 right-0 bottom-0 h-px bg-slate-300"></div>
                            
                            {/* Axis Ticks */}
                            {[0, 25, 50, 75, 100].map(val => (
                                <React.Fragment key={`tick-${val}`}>
                                    <span className="absolute text-xs text-gray-400" style={{bottom: `${val}%`, left: -5, transform: 'translate(-100%, 50%)'}}>{val}</span>
                                    <span className="absolute text-xs text-gray-400" style={{left: `${val}%`, bottom: -5, transform: 'translate(-50%, 100%)'}}>{val}</span>
                                </React.Fragment>
                            ))}


                            {/* Tooltip */}
                            {tooltipData && (
                                <div
                                    className="absolute bg-slate-800 text-white p-3 rounded-lg shadow-xl text-xs z-20 transition-opacity duration-200 pointer-events-none"
                                    style={{
                                        left: `${tooltipData.chartX}%`,
                                        bottom: `calc(${tooltipData.chartY}% + 10px)`,
                                        transform: 'translateX(-50%)',
                                    }}
                                >
                                    <p className="font-bold text-base mb-1">{tooltipData.partnerName}</p>
                                    <p><strong>Funding:</strong> {symbol}{tooltipData.funding.toLocaleString()}</p>
                                    <p><strong>Projects:</strong> {tooltipData.projectCount}</p>
                                    <p><strong>Budget Use:</strong> {tooltipData.x.toFixed(1)}%</p>
                                    <p><strong>Task Completion:</strong> {tooltipData.y.toFixed(1)}%</p>
                                </div>
                            )}

                             {/* Data Points */}
                            {performanceData.map(d => {
                                const bubbleSize = Math.max(12, (d.funding / maxFunding) * 60);
                                return (
                                    <div
                                        key={d.id}
                                        className="absolute bg-sky-500/80 rounded-full transition-all duration-300 ease-out hover:z-10 hover:ring-4 hover:ring-sky-300/50 border-2 border-sky-600/50 cursor-pointer"
                                        style={{
                                            left: `calc(${d.x}% - ${bubbleSize / 2}px)`,
                                            bottom: `calc(${d.y}% - ${bubbleSize / 2}px)`,
                                            width: `${bubbleSize}px`,
                                            height: `${bubbleSize}px`,
                                        }}
                                        onMouseEnter={() => setTooltipData({ ...d, chartX: d.x, chartY: d.y })}
                                        onMouseLeave={() => setTooltipData(null)}
                                        onClick={() => navigate(`/app/mou-tracker/${d.id}`)}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MouPerformanceMatrix;
