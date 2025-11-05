import React, { useState, useMemo } from 'react';
import { Project } from './ProjectFormModal';
import Button from '../Button';
import FinancialsIcon from '../icons/FinancialsIcon';
import PlusIcon from '../icons/PlusIcon';
// FIX: Changed default import of parseISO to a named import and consolidated.
import { format, compareDesc, parseISO } from 'date-fns';

const COLORS = ['bg-sky-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500'];

interface FinancialsWidgetProps {
  project: Project;
  onLogExpense: () => void;
}

const FinancialsWidget: React.FC<FinancialsWidgetProps> = ({ project, onLogExpense }) => {
    const [activeTab, setActiveTab] = useState<'breakdown' | 'transactions'>('breakdown');

    const { totalSpent, budgetAmount, remainingAmount, budgetUtilization, expensesByCategory, totalExpenses, recentExpenses } = useMemo(() => {
        const expenses = project.expenses || [];
        const spent = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
        const budget = project.budget?.amount || 0;
        
        const byCategory: Record<string, number> = {};
        expenses.forEach(exp => {
            const category = exp.category || 'Uncategorized';
            byCategory[category] = (byCategory[category] || 0) + Number(exp.amount || 0);
        });
        
        const sortedByCategory = Object.fromEntries(
            Object.entries(byCategory).sort(([, a], [, b]) => b - a)
        );

        const sortedExpenses = [...expenses].sort((a, b) => compareDesc(parseISO(a.date), parseISO(b.date)));

        return {
            totalSpent: spent,
            budgetAmount: budget,
            remainingAmount: budget - spent,
            budgetUtilization: budget > 0 ? (spent / budget) * 100 : 0,
            expensesByCategory: sortedByCategory,
            totalExpenses: expenses.length,
            recentExpenses: sortedExpenses.slice(0, 3)
        };
    }, [project.expenses, project.budget]);
    
    const fundingSourceText = project.mouId ? "MOU Funded" : "Self-Funded";

    return (
        <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-700 flex items-center text-lg">
                    <FinancialsIcon className="w-5 h-5 mr-2" />
                    Finances <span className="text-xs ml-2 bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{fundingSourceText}</span>
                </h3>
                <Button size="sm" variant="outline" onClick={onLogExpense} leftIcon={<PlusIcon className="w-4 h-4" />}>
                    Log Expense
                </Button>
            </div>
            {/* Summary */}
            <div className="mb-4">
                <div className="flex justify-between items-baseline mb-1">
                    <span className="text-sm font-medium text-gray-600">Total Spent</span>
                    <span className="text-lg font-bold text-gray-800">
                        {project.budget?.currency || '$'}{totalSpent.toLocaleString()}
                    </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                    <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${budgetUtilization}%` }}></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{budgetUtilization.toFixed(0)}% of Budget</span>
                    <span>Budget: {project.budget?.currency || '$'}{budgetAmount.toLocaleString()}</span>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="mb-4 pt-4 border-t border-slate-200">
                 <h4 className="text-sm font-semibold text-gray-600 mb-2">Recent Transactions</h4>
                 <div className="space-y-2">
                     {recentExpenses.length > 0 ? recentExpenses.map(exp => (
                         <div key={exp.id} className="flex justify-between items-center text-sm">
                             <span className="text-gray-700 truncate pr-2">{exp.description}</span>
                             <span className="font-medium text-gray-800 flex-shrink-0">{project.budget?.currency || '$'}{exp.amount.toLocaleString()}</span>
                         </div>
                     )) : <p className="text-center text-sm text-gray-400 py-2">No expenses logged yet.</p>}
                 </div>
            </div>


            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('breakdown')}
                        className={`whitespace-nowrap py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'breakdown' ? 'border-sky-500 text-sky-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Breakdown
                    </button>
                    <button
                        onClick={() => setActiveTab('transactions')}
                        className={`whitespace-nowrap py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'transactions' ? 'border-sky-500 text-sky-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        All Transactions ({totalExpenses})
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            <div className="mt-4 min-h-[150px]">
                {activeTab === 'breakdown' ? (
                    <div className="space-y-2">
                        {Object.entries(expensesByCategory).length === 0 ? (
                            <p className="text-center text-sm text-gray-500 py-6">No expenses to break down.</p>
                        ) : (
                            Object.entries(expensesByCategory).map(([category, amount], index) => (
                                <div key={category} className="text-sm">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-medium text-gray-700">{category}</span>
                                        <span className="font-semibold">{project.budget?.currency || '$'}{amount.toLocaleString()}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div className={`${COLORS[index % COLORS.length]} h-2 rounded-full`} style={{ width: `${(amount / totalSpent) * 100}%`}}></div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                         {(project.expenses || []).sort((a,b) => compareDesc(parseISO(a.date), parseISO(b.date))).map(exp => (
                            <div key={exp.id} className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded-md">
                                <div>
                                    <p className="font-medium text-gray-800">{exp.description}</p>
                                    <p className="text-xs text-gray-500">{format(parseISO(exp.date), 'dd MMM yyyy')}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">{project.budget?.currency || '$'}{exp.amount.toLocaleString()}</p>
                                    <p className="text-xs text-gray-500 capitalize">{exp.category}</p>
                                </div>
                            </div>
                        ))}
                         {(project.expenses || []).length === 0 && (
                            <p className="text-center text-sm text-gray-500 py-6">No transactions logged.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FinancialsWidget;