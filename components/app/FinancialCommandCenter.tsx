import React, { useMemo } from 'react';
import { Project, MOU } from './ProjectFormModal';
import { differenceInMonths, format, addMonths, eachMonthOfInterval, isWithinInterval } from 'date-fns';
import LineChart from './LineChart';

interface FinancialCommandCenterProps {
    totalBudget: number;
    totalFunded: number;
    totalSpent: number;
    currency: string;
    projects: Project[];
}

const FinancialCommandCenter: React.FC<FinancialCommandCenterProps> = ({ totalBudget, totalFunded, totalSpent, currency, projects }) => {
    
    const fundingCoverage = totalBudget > 0 ? (totalFunded / totalBudget) * 100 : 0;
    const utilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    const symbol = currency === 'INR' ? '₹' : '$';

    const formatCurrency = (amount: number) => {
        if (currency === 'INR') {
            if (amount >= 10000000) return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
            if (amount >= 100000) return `${symbol}${(amount / 100000).toFixed(1)}L`;
        } else {
             if (amount >= 1000000) return `${symbol}${(amount / 1000000).toFixed(1)}M`;
        }
        if (amount >= 1000) return `${symbol}${(amount / 1000).toFixed(1)}K`;
        return `${symbol}${amount.toLocaleString()}`;
    };

    const burnRateData = useMemo(() => {
        if (projects.length === 0 || totalBudget === 0) return { labels: [], datasets: [], max: 0 };

        const portfolioStart = new Date(Math.min(...projects.map(p => new Date(p.startDate).getTime())));
        const portfolioEnd = new Date(Math.max(...projects.map(p => new Date(p.endDate).getTime())));
        
        const totalMonths = differenceInMonths(portfolioEnd, portfolioStart) + 1;
        if (totalMonths <= 1) return { labels: [], datasets: [], max: 0 };

        const idealMonthlyBurn = totalBudget / totalMonths;
        const labels: string[] = [];
        const actualSpending: number[] = [];
        const idealSpending: number[] = [];
        
        let cumulativeActual = 0;
        let cumulativeIdeal = 0;

        const intervalMonths = eachMonthOfInterval({ start: portfolioStart, end: portfolioEnd });

        intervalMonths.forEach(monthStart => {
            labels.push(format(monthStart, 'MMM yy'));
            
            const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);

            const monthlyExpenses = projects.flatMap(p => p.expenses)
                .filter(e => {
                    const expenseDate = new Date(e.date);
                    return expenseDate >= monthStart && expenseDate <= monthEnd;
                })
                .reduce((sum, e) => sum + e.amount, 0);

            cumulativeActual += monthlyExpenses;
            cumulativeIdeal += idealMonthlyBurn;
            
            actualSpending.push(cumulativeActual);
            idealSpending.push(cumulativeIdeal);
        });

        const datasets = [
            { label: 'Actual Spend', values: actualSpending, color: '#3b82f6' },
            { label: 'Ideal Spend', values: idealSpending, color: '#64748b', isDashed: true },
        ];

        return { labels, datasets, max: Math.max(...actualSpending, ...idealSpending, totalBudget) };

    }, [projects, totalBudget]);


    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Financial Command Center</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Funding Analysis */}
                <div>
                    <h4 className="font-semibold text-gray-600 mb-2">Funding Analysis</h4>
                    <div className="space-y-3">
                         <div className="w-full bg-slate-200 rounded-full h-6 relative">
                            <div 
                                className="bg-green-500 h-6 rounded-full absolute"
                                style={{ width: `${fundingCoverage}%` }}
                                title={`Funded: ${formatCurrency(totalFunded)}`}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-bold text-white">
                                    {fundingCoverage.toFixed(0)}% Funded
                                </span>
                            </div>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="font-medium">Total Budget: {formatCurrency(totalBudget)}</span>
                            <span className="font-medium text-green-700">Secured: {formatCurrency(totalFunded)}</span>
                        </div>
                    </div>

                    <h4 className="font-semibold text-gray-600 mb-2 mt-4">Budget Utilization</h4>
                     <div className="space-y-3">
                         <div className="w-full bg-slate-200 rounded-full h-6 relative">
                            <div 
                                className="bg-blue-500 h-6 rounded-full absolute"
                                style={{ width: `${utilization}%` }}
                                title={`Spent: ${formatCurrency(totalSpent)}`}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-bold text-white">
                                    {utilization.toFixed(0)}% Spent
                                </span>
                            </div>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="font-medium text-blue-700">Spent: {formatCurrency(totalSpent)}</span>
                             <span className="font-medium text-gray-700">Remaining: {formatCurrency(totalBudget - totalSpent)}</span>
                        </div>
                    </div>
                </div>

                {/* Burn Rate Chart */}
                <div className="h-96">
                    {burnRateData.labels.length > 0 ? (
                       <LineChart 
                            title="Portfolio Burn Rate"
                            currencySymbol={symbol}
                            data={{
                                labels: burnRateData.labels,
                                datasets: burnRateData.datasets
                            }}
                       />
                    ) : (
                        <div className="flex items-center justify-center h-full text-sm text-gray-400 bg-slate-50 rounded-lg">Not enough data for burn rate.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FinancialCommandCenter;