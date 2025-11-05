
import React, { useMemo } from 'react';
import { Project } from './ProjectFormModal';
import { SDG_GOALS } from './SdgGoals';
import SdgIcon from '../icons/SdgIcon';

interface SdgDistributionChartProps {
    projects: Project[];
}

const SdgDistributionChart: React.FC<SdgDistributionChartProps> = ({ projects }) => {
    
    const sdgDistribution = useMemo(() => {
        const counts: { [key: number]: number } = {};
        
        projects.forEach(project => {
            (project.sdgIds || []).forEach(id => {
                counts[id] = (counts[id] || 0) + 1;
            });
        });

        return Object.entries(counts)
            .map(([id, count]) => {
                const goal = SDG_GOALS.find(g => g.id === parseInt(id));
                return {
                    id: parseInt(id),
                    name: goal?.name || 'Unknown',
                    color: goal?.color || '#cccccc',
                    count,
                };
            })
            .sort((a, b) => b.count - a.count);

    }, [projects]);

    if (sdgDistribution.length === 0) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 text-center flex flex-col items-center justify-center h-full">
                <SdgIcon color="#cccccc" className="w-16 h-16 opacity-30 mb-4">
                  <title>No SDGs Linked</title>
                </SdgIcon>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">SDG Focus Distribution</h3>
                <p className="text-sm text-gray-500">No SDGs have been linked to your projects yet.</p>
            </div>
        )
    }

    const maxCount = Math.max(...sdgDistribution.map(d => d.count), 1);

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-full">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">SDG Focus Distribution</h3>
            <div className="space-y-3">
                {sdgDistribution.map(sdg => (
                    <div key={sdg.id} className="grid grid-cols-12 gap-2 items-center text-sm" title={`SDG ${sdg.id}: ${sdg.name}`}>
                        <div className="col-span-1 flex-shrink-0">
                            <SdgIcon color={sdg.color} className="w-6 h-6">
                                <title>{`SDG ${sdg.id}: ${sdg.name}`}</title>
                            </SdgIcon>
                        </div>
                        <div className="col-span-5 text-gray-600">
                           {sdg.name}
                        </div>
                        <div className="col-span-5">
                            <div className="w-full bg-slate-100 rounded-full h-4">
                                <div 
                                    className="h-4 rounded-full" 
                                    style={{ 
                                        width: `${(sdg.count / maxCount) * 100}%`,
                                        backgroundColor: sdg.color,
                                    }}
                                ></div>
                            </div>
                        </div>
                        <div className="col-span-1 text-right font-semibold text-gray-700">
                            {sdg.count}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SdgDistributionChart;
