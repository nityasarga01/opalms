
import React, { useState } from 'react';
import CategoryIcon from '../icons/CategoryIcon';
import LocationIcon from '../icons/LocationIcon';

export interface BreakdownData {
    name: string;
    projectCount: number;
    beneficiaries: number;
    budget: number;
    spent: number;
    avgKpiProgress: number;
}

interface PortfolioBreakdownWidgetProps {
    byCategory: BreakdownData[];
    byGeography: BreakdownData[];
    currency: string;
}

const PortfolioBreakdownWidget: React.FC<PortfolioBreakdownWidgetProps> = ({ byCategory, byGeography, currency }) => {
    const [activeTab, setActiveTab] = useState<'category' | 'geography'>('category');
    
    const data = activeTab === 'category' ? byCategory : byGeography;
    const symbol = currency === 'INR' ? '₹' : '$';

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-700">Portfolio Breakdown</h3>
                <div className="flex space-x-1 p-1 bg-slate-100 rounded-full mt-2 sm:mt-0">
                    <button onClick={() => setActiveTab('category')} className={`px-3 py-1 text-sm font-semibold rounded-full flex items-center ${activeTab === 'category' ? 'bg-white shadow' : 'text-gray-600'}`}>
                        <CategoryIcon className="w-4 h-4 mr-1.5" /> By Category
                    </button>
                    <button onClick={() => setActiveTab('geography')} className={`px-3 py-1 text-sm font-semibold rounded-full flex items-center ${activeTab === 'geography' ? 'bg-white shadow' : 'text-gray-600'}`}>
                        <LocationIcon className="w-4 h-4 mr-1.5" /> By Geography
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-4 py-2 text-left font-semibold text-slate-600 capitalize">{activeTab}</th>
                            <th className="px-4 py-2 text-right font-semibold text-slate-600">Projects</th>
                            <th className="px-4 py-2 text-right font-semibold text-slate-600">Beneficiaries</th>
                            <th className="px-4 py-2 text-right font-semibold text-slate-600">Budget</th>
                            <th className="px-4 py-2 text-right font-semibold text-slate-600">Spent</th>
                            <th className="px-4 py-2 text-right font-semibold text-slate-600">KPI Progress</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.map(item => (
                            <tr key={item.name} className="hover:bg-slate-50">
                                <td className="px-4 py-3 font-medium text-gray-800 truncate" title={item.name}>{item.name}</td>
                                <td className="px-4 py-3 text-right text-gray-600">{item.projectCount}</td>
                                <td className="px-4 py-3 text-right text-gray-600">{item.beneficiaries.toLocaleString()}</td>
                                <td className="px-4 py-3 text-right text-gray-600">{symbol}{item.budget.toLocaleString()}</td>
                                <td className="px-4 py-3 text-right text-gray-600">{symbol}{item.spent.toLocaleString()}</td>
                                <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end">
                                        <div className="w-20 bg-slate-200 rounded-full h-2 mr-2">
                                            <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${item.avgKpiProgress}%`}}></div>
                                        </div>
                                        <span className="font-semibold text-gray-700 w-8">{item.avgKpiProgress.toFixed(0)}%</span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center text-gray-500 py-8">No data available for this breakdown.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PortfolioBreakdownWidget;
