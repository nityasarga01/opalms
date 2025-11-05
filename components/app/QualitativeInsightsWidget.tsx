
import React, { useState, useMemo } from 'react';
import { Risk, Testimonial, Recommendation } from './ProjectFormModal';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import ExclamationTriangleIcon from '../icons/ExclamationTriangleIcon';
import ChatBubbleLeftRightIcon from '../icons/ChatBubbleLeftRightIcon';
import LightBulbIcon from '../icons/LightBulbIcon';

interface QualitativeInsightsWidgetProps {
    risks: Risk[];
    testimonials: Testimonial[];
    recommendations: Recommendation[];
    onAddTestimonial?: () => void;
    onAddRecommendation?: () => void;
}

const QualitativeInsightsWidget: React.FC<QualitativeInsightsWidgetProps> = ({ risks, testimonials, recommendations, onAddTestimonial, onAddRecommendation }) => {
    const highImpactRisks = risks.filter(r => r.status === 'Open' && r.impact === 'High');
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Qualitative Insights</h3>
            
            <div className="space-y-6">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-gray-700 flex items-center"><ChatBubbleLeftRightIcon className="w-5 h-5 mr-2"/>Beneficiary Stories</h4>
                        {onAddTestimonial && <Button variant="outline" size="sm" onClick={onAddTestimonial} leftIcon={<PlusIcon className="w-4 h-4"/>}>Add</Button>}
                    </div>
                    <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                         {testimonials.length > 0 ? testimonials.map(t => (
                             <blockquote key={t.id} className="p-3 bg-slate-50 border-l-4 border-sky-300">
                                 <p className="italic text-sm text-gray-600">"{t.quote}"</p>
                                 <footer className="text-xs text-gray-800 font-semibold mt-2 text-right">- {t.name}, <span className="text-gray-500 font-normal">{t.role}</span></footer>
                             </blockquote>
                         )) : <p className="text-center text-sm text-gray-500 py-4">No stories recorded yet.</p>}
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-gray-700 flex items-center"><LightBulbIcon className="w-5 h-5 mr-2"/>Team Suggestions</h4>
                        {onAddRecommendation && <Button variant="outline" size="sm" onClick={onAddRecommendation} leftIcon={<PlusIcon className="w-4 h-4"/>}>Add</Button>}
                    </div>
                    <ul className="space-y-2 list-disc list-inside text-sm text-gray-700 max-h-48 overflow-y-auto pr-2">
                         {recommendations.length > 0 ? recommendations.map(r => (
                             <li key={r.id}>{r.text}</li>
                         )) : <p className="text-center text-sm text-gray-500 py-4">No recommendations added.</p>}
                    </ul>
                </div>
                
                 {highImpactRisks.length > 0 && (
                     <div>
                        <h4 className="font-semibold text-gray-700 flex items-center mb-2"><ExclamationTriangleIcon className="w-5 h-5 mr-2"/>High-Impact Risks</h4>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {highImpactRisks.map(risk => (
                                <div key={risk.id} className="p-3 bg-red-50 border-l-4 border-red-400 rounded-r-lg">
                                    <p className="text-sm font-medium text-red-800">{risk.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                 )}
            </div>
        </div>
    );
};

export default QualitativeInsightsWidget;
