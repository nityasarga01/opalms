

import React from 'react';
import { Project } from './ProjectFormModal';
import LocationIcon from '../icons/LocationIcon';

interface ImpactHotspotsMapProps {
    projects: Project[];
}

// A simple hashing function to generate pseudo-random coordinates from a string
const getCoordsFromName = (name: string, mapWidth: number, mapHeight: number) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const x = Math.abs(hash % (mapWidth - 40)) + 20; // with padding
    
    hash = 0;
    for (let i = name.length - 1; i >= 0; i--) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const y = Math.abs(hash % (mapHeight - 40)) + 20; // with padding
    return { x, y };
};

const ImpactHotspotsMap: React.FC<ImpactHotspotsMapProps> = ({ projects }) => {
    const mapWidth = 500;
    const mapHeight = 300;
    
    const projectHotspots = projects.map(project => {
        const { x, y } = getCoordsFromName(project.geography || project.name, mapWidth, mapHeight);
        const size = Math.log(project.demographics.beneficiaryCount || 1) * 3 + 5; // Scale size by beneficiaries
        return {
            id: project.id,
            x,
            y,
            size,
            name: project.name,
            location: project.geography,
            beneficiaries: project.demographics.beneficiaryCount,
        };
    });

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Geographical Impact Hotspots</h3>
            <div className="bg-slate-200 rounded-lg overflow-hidden relative" style={{ height: `${mapHeight}px` }}>
                {/* Placeholder map background */}
                <img src="https://subtlepatterns.com/patterns/gplaypattern.png" className="absolute inset-0 w-full h-full object-cover opacity-20" alt="" />
                <svg width="100%" height="100%" viewBox={`0 0 ${mapWidth} ${mapHeight}`}>
                    {projectHotspots.map(hotspot => (
                        <g key={hotspot.id} transform={`translate(${hotspot.x}, ${hotspot.y})`}>
                            <circle
                                cx="0"
                                cy="0"
                                r={hotspot.size}
                                className="fill-sky-500 opacity-60 hover:opacity-90 transition-opacity"
                            />
                             <circle
                                cx="0"
                                cy="0"
                                r={hotspot.size}
                                className="fill-transparent stroke-sky-700"
                                strokeWidth="1"
                            />
                            <title>{`${hotspot.name}\nLocation: ${hotspot.location}\nBeneficiaries: ${hotspot.beneficiaries}`}</title>
                        </g>
                    ))}
                </svg>
            </div>
            <p className="text-xs text-center text-gray-500 mt-2">
                A visual representation of project locations. Circle size corresponds to beneficiary count. (Mock representation)
            </p>
        </div>
    );
};

export default ImpactHotspotsMap;
