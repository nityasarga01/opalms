
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Project, sanitizeProject, Expense } from '../../components/app/ProjectFormModal';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/Button';
import FinancialCommandCenter from '../../components/app/FinancialCommandCenter';
import HorizontalBarChart from '../../components/app/HorizontalBarChart';
import ExpenseFormModal from '../../components/app/ExpenseFormModal';
import PlusIcon from '../../components/icons/PlusIcon';
import { format, parseISO, compareDesc } from 'date-fns';
import EditIcon from '../../components/icons/EditIcon';
import TrashIcon from '../../components/icons/TrashIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const FinancialsPage: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<(Expense & { projectId: string }) | null>(null);

    const loadData = useCallback(() => {
        setIsLoading(true);
        const savedProjects = localStorage.getItem('opaims-projects');
        if (savedProjects) {
            setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
    }, [loadData]);

    const financialData = useMemo(() => {
        const totalBudget = projects.reduce((sum, p) => sum + (p.budget?.amount || 0), 0);
        const totalSpent = projects.flatMap(p => p.expenses || []).reduce((sum, e) => sum + e.amount, 0);
        const totalFunded = 0; // This would come from MOUs in a real scenario
        const currency = projects[0]?.budget?.currency || 'USD';

        const expensesByCategory = projects.flatMap(p => p.expenses || [])
            .reduce((acc, exp) => {
                const category = exp.category || 'Uncategorized';
                acc[category] = (acc[category] || 0) + exp.amount;
                return acc;
            }, {} as Record<string, number>);

        const spendingByProject = projects.map(p => ({
            label: p.name,
            value: (p.expenses || []).reduce((sum, e) => sum + e.amount, 0),
        })).sort((a,b) => b.value - a.value);

        return {
            totalBudget, totalSpent, totalFunded, currency,
            expensesByCategory, spendingByProject,
        };
    }, [projects]);
    
    const allExpenses = useMemo(() => {
        return projects.flatMap(p => (p.expenses || []).map(e => ({ ...e, projectId: p.id, projectName: p.name })))
            .sort((a,b) => compareDesc(parseISO(a.date), parseISO(b.date)));
    }, [projects]);
    
    const handleSaveExpense = (expenseData: Omit<Expense, 'id'|'currency'>, projectId: string) => {
        const isEditing = !!editingExpense;
        const updatedProjects = projects.map(p => {
            if (p.id === projectId) {
                const newExpenses = isEditing 
                    ? p.expenses.map(e => e.id === editingExpense!.id ? { ...editingExpense, ...expenseData } : e)
                    : [{...expenseData, id: `exp-${Date.now()}`, currency: p.budget?.currency || 'USD'}, ...p.expenses];
                return { ...p, expenses: newExpenses };
            }
             // If we are editing and moved the expense to a new project
            if (isEditing && p.id === editingExpense!.projectId && p.id !== projectId) {
                return { ...p, expenses: p.expenses.filter(e => e.id !== editingExpense!.id) };
            }
            return p;
        });

        setProjects(updatedProjects);
        localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
        showToast(`Expense ${isEditing ? 'updated' : 'logged'} successfully!`, 'success');
        setIsModalOpen(false);
        setEditingExpense(null);
    };

    const handleDeleteExpense = (expenseId: string, projectId: string) => {
         if (window.confirm('Are you sure you want to delete this expense record?')) {
            const updatedProjects = projects.map(p => {
                if (p.id === projectId) {
                    return { ...p, expenses: p.expenses.filter(e => e.id !== expenseId) };
                }
                return p;
            });
            setProjects(updatedProjects);
            localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
            showToast('Expense deleted.', 'info');
        }
    }

    if (isLoading) {
        return <LoadingSpinner text="Loading financial data..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Portfolio Financials</h1>
                <Button variant="secondary" onClick={() => { setEditingExpense(null); setIsModalOpen(true); }} leftIcon={<PlusIcon className="w-5 h-5"/>}>
                    Log Expense
                </Button>
            </div>

            <FinancialCommandCenter
                totalBudget={financialData.totalBudget}
                totalFunded={financialData.totalFunded}
                totalSpent={financialData.totalSpent}
                currency={financialData.currency}
                projects={projects}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <HorizontalBarChart title="Spending by Category" data={Object.entries(financialData.expensesByCategory).map(([label, value]) => ({label, value}))} currencySymbol={financialData.currency === 'INR' ? '₹' : '$'}/>
                <HorizontalBarChart title="Spending by Project" data={financialData.spendingByProject} currencySymbol={financialData.currency === 'INR' ? '₹' : '$'}/>
            </div>
            
             <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">All Transactions</h3>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left font-medium text-gray-500">Date</th>
                                <th className="px-4 py-2 text-left font-medium text-gray-500">Description</th>
                                <th className="px-4 py-2 text-left font-medium text-gray-500">Project</th>
                                <th className="px-4 py-2 text-left font-medium text-gray-500">Category</th>
                                <th className="px-4 py-2 text-right font-medium text-gray-500">Amount</th>
                                <th className="px-4 py-2 text-right font-medium text-gray-500">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {allExpenses.map(exp => (
                                <tr key={exp.id}>
                                    <td className="px-4 py-2 whitespace-nowrap">{format(parseISO(exp.date), 'dd MMM yyyy')}</td>
                                    <td className="px-4 py-2 font-medium">{exp.description}</td>
                                    <td className="px-4 py-2 text-gray-500">{exp.projectName}</td>
                                    <td className="px-4 py-2"><span className="px-2 py-0.5 text-xs bg-slate-100 rounded-full">{exp.category}</span></td>
                                    <td className="px-4 py-2 text-right font-semibold">{financialData.currency === 'INR' ? '₹' : '$'}{exp.amount.toLocaleString()}</td>
                                    <td className="px-4 py-2 text-right">
                                        <Button variant="ghost" size="sm" onClick={() => { setEditingExpense(exp); setIsModalOpen(true); }} className="p-1"><EditIcon className="w-4 h-4"/></Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteExpense(exp.id, exp.projectId)} className="p-1 text-red-500"><TrashIcon className="w-4 h-4"/></Button>
                                    </td>
                                </tr>
                            ))}
                             {allExpenses.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-500">No expenses logged yet.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <ExpenseFormModal 
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveExpense}
                    expenseData={editingExpense}
                />
            )}
        </div>
    );
};

export default FinancialsPage;
