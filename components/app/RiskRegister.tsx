
import React, { useState } from 'react';
import { Project, Risk } from './ProjectFormModal';
import Button from '../Button';
import ShieldCheckIcon from '../icons/ShieldCheckIcon';
import FlagIcon from '../icons/FlagIcon';

interface RiskRegisterProps {
    project: Project;
    onAddRisk: (risk: Omit<Risk, 'id'>) => void;
}

const getImpactChipClass = (impact: 'Low' | 'Medium' | 'High') => {
    switch (impact) {
        case 'High': return 'text-red-600 bg-red-100';
        case 'Medium': return 'text-yellow-600 bg-yellow-100';
        case 'Low': return 'text-green-600 bg-green-100';
    }
};

const getStatusChipClass = (status: 'Open' | 'Mitigating' | 'Closed') => {
    switch(status) {
        case 'Open': return 'bg-red-100 text-red-800';
        case 'Mitigating': return 'bg-yellow-100 text-yellow-800';
        case 'Closed': return 'bg-green-100 text-green-800';
    }
}

const RiskRegister: React.FC<RiskRegisterProps> = ({ project, onAddRisk }) => {
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [description, setDescription] = useState('');
    const [impact, setImpact] = useState<'Low' | 'Medium' | 'High'>('Medium');
    const [mitigationPlan, setMitigationPlan] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!description.trim()) {
            alert("Risk description cannot be empty.");
            return;
        }
        onAddRisk({ description, impact, status: 'Open', mitigationPlan });
        // Reset form
        setDescription('');
        setImpact('Medium');
        setMitigationPlan('');
        setIsFormVisible(false);
    }
    
    return (
        <div className="bg-white p-5 rounded-lg shadow-sm">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 flex items-center">
                <ShieldCheckIcon className="w-5 h-5 mr-2" /> Risk Register
            </h3>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {project.risks.length === 0 && <p className="text-sm text-center text-gray-500 py-4">No risks logged yet.</p>}
                {project.risks.map(risk => (
                    <div key={risk.id} className="text-sm p-3 bg-slate-50 rounded-md border border-slate-200">
                        <div className="flex justify-between items-start mb-1">
                            <p className="text-gray-800 font-medium pr-2">{risk.description}</p>
                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getImpactChipClass(risk.impact)} flex items-center`}>
                                <FlagIcon className="w-3 h-3 mr-1" />
                                {risk.impact}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 italic mb-2">Mitigation: {risk.mitigationPlan || "Not defined"}</p>
                         <div className="flex justify-end">
                             <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusChipClass(risk.status)}`}>{risk.status}</span>
                         </div>
                    </div>
                ))}
            </div>

            {isFormVisible && (
                <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t space-y-3">
                    <div>
                        <label className="text-xs font-medium text-gray-600">Risk Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full text-sm mt-1 p-2 border rounded-md" required/>
                    </div>
                     <div>
                        <label className="text-xs font-medium text-gray-600">Impact</label>
                        <select value={impact} onChange={e => setImpact(e.target.value as any)} className="w-full text-sm mt-1 p-2 border rounded-md bg-white">
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-600">Mitigation Plan</label>
                        <textarea value={mitigationPlan} onChange={e => setMitigationPlan(e.target.value)} rows={2} className="w-full text-sm mt-1 p-2 border rounded-md"/>
                    </div>
                    <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setIsFormVisible(false)}>Cancel</Button>
                        <Button type="submit" variant="secondary" size="sm">Add Risk</Button>
                    </div>
                </form>
            )}

            {!isFormVisible && (
                <div className="mt-4 pt-4 border-t">
                    <Button fullWidth variant="outline" size="sm" onClick={() => setIsFormVisible(true)}>Log New Risk</Button>
                </div>
            )}
        </div>
    );
};

export default RiskRegister;
