
import React, { useMemo } from 'react';
import { Project, MOU } from './ProjectFormModal';
import HandshakeIcon from '../icons/HandshakeIcon';
import Avatar from './Avatar';

interface PartnerEcosystemWidgetProps {
    projects: Project[];
    mous: MOU[];
}

const PartnerEcosystemWidget: React.FC<PartnerEcosystemWidgetProps> = ({ projects, mous }) => {
    
    const partnerData = useMemo(() => {
        const partnerMap: { [key: string]: { funding: number; projectIds: Set<string>; logoUrl?: string } } = {};

        // Iterate through all projects to find funding sources
        projects.forEach(project => {
            let partnerName: string | undefined;
            let logoUrl: string | undefined;

            // Prioritize partner info from a linked MOU if it exists
            if (project.mouId) {
                const mou = mous.find(m => m.id === project.mouId);
                if (mou) {
                    partnerName = mou.partnerName;
                }
            } 
            // Otherwise, use the direct fundingPartner field on the project
            else if (project.fundingPartner?.name) {
                partnerName = project.fundingPartner.name;
                logoUrl = project.fundingPartner.logoUrl;
            }

            if (partnerName) {
                if (!partnerMap[partnerName]) {
                    partnerMap[partnerName] = { funding: 0, projectIds: new Set(), logoUrl: undefined };
                }
                partnerMap[partnerName].funding += project.budget?.amount || 0;
                partnerMap[partnerName].projectIds.add(project.id);
                // Capture the first available logo URL for the partner
                if (logoUrl && !partnerMap[partnerName].logoUrl) {
                    partnerMap[partnerName].logoUrl = logoUrl;
                }
            }
        });

        return Object.entries(partnerMap)
            .map(([name, data]) => ({ 
                name, 
                funding: data.funding, 
                projectCount: data.projectIds.size, 
                logoUrl: data.logoUrl 
            }))
            .filter(p => p.funding > 0)
            .sort((a, b) => b.funding - a.funding)
            .slice(0, 5); // Display top 5 partners

    }, [projects, mous]);
    
    const currency = projects[0]?.budget?.currency || 'USD';
    const symbol = currency === 'INR' ? '₹' : '$';
    
     if (partnerData.length === 0) {
        return (
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 h-full flex flex-col items-center justify-center text-center">
                 <HandshakeIcon className="w-10 h-10 text-gray-300 mb-3" />
                 <h3 className="font-semibold text-gray-700">Partner Ecosystem</h3>
                 <p className="text-sm text-gray-500">No funding partners found.</p>
            </div>
        )
    }

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
             <h3 className="font-semibold text-gray-700 mb-3 text-lg border-b pb-2 flex items-center">
                <HandshakeIcon className="w-5 h-5 mr-2 text-gray-400" />
                Top Funding Partners
            </h3>
            <ul className="space-y-3">
                {partnerData.map(partner => (
                    <li key={partner.name} className="p-2 rounded-md hover:bg-slate-50">
                        <div className="flex items-center justify-between text-sm mb-1">
                            <div className="flex items-center space-x-3 min-w-0">
                                <Avatar name={partner.name} imageUrl={partner.logoUrl} className="w-8 h-8 flex-shrink-0" />
                                <p className="font-medium text-sky-700 truncate pr-2">{partner.name}</p>
                            </div>
                            <p className="font-bold text-gray-800 flex-shrink-0">{symbol}{partner.funding.toLocaleString()}</p>
                        </div>
                        <p className="text-xs text-gray-500 pl-11 -mt-1">{partner.projectCount} Project{partner.projectCount !== 1 ? 's' : ''}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PartnerEcosystemWidget;
