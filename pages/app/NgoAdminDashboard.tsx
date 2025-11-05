
import React, { useState, useEffect, useMemo } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { Project, sanitizeProject, MOU } from '../../components/app/ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import StatCard from '../../components/app/StatCard';
import ProjectsIcon from '../../components/icons/ProjectsIcon';
import BudgetIcon from '../../components/icons/BudgetIcon';
import UsersIcon from '../../components/icons/UsersIcon';
import FinancialCommandCenter from '../../components/app/FinancialCommandCenter';
import Button from '../../components/Button';
import MouPerformanceMatrix from '../../components/app/MouPerformanceMatrix';
import QuantitativeProgressWidget from '../../components/app/QuantitativeProgressWidget';
import PortfolioHealthWidget from '../../components/app/PortfolioHealthWidget';
import PortfolioActivityFeedWidget from '../../components/app/PortfolioActivityFeedWidget';
import ArrowTrendingUpIcon from '../../components/icons/ArrowTrendingUpIcon';

// New Imports
import AttentionNeededWidget from '../../components/app/AttentionNeededWidget';
import SdgDistributionChart from '../../components/app/SdgDistributionChart';
import ImpactHotspotsMap from '../../components/app/ImpactHotspotsMap';
import TeamWorkloadWidget from '../../components/app/TeamWorkloadWidget';
import ImpactByCategoryChart from '../../components/app/ImpactByCategoryChart';
import PortfolioTimelineWidget from '../../components/app/PortfolioTimelineWidget';
import PartnerEcosystemWidget from '../../components/app/PartnerEcosystemWidget';


const OrganizationAdminDashboard: React.FC = () => {
    const navigate = ReactRouterDOM.useNavigate();
    const [projects, setProjects] = useState<Project[]>([]);
    const [mous, setMous] = useState<MOU[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    
    useEffect(() => {
        const savedProjects = localStorage.getItem('opaims-projects');
        const savedMous = localStorage.getItem('opaims-mous');
        const savedUsers = localStorage.getItem('opaims-users');

        if (savedProjects) {
            try {
                const parsedProjects: Project[] = JSON.parse(savedProjects).map(sanitizeProject);
                setProjects(parsedProjects);
            } catch (e) {
                console.error("Failed to parse projects for dashboard", e);
                setProjects([]);
            }
        }
        if (savedMous) {
            try {
                const parsedMous: MOU[] = JSON.parse(savedMous);
                setMous(parsedMous);
            } catch (e) {
                console.error("Failed to parse MOUs for dashboard", e);
                setMous([]);
            }
        }
        if (savedUsers) {
            try {
                setAllUsers(JSON.parse(savedUsers));
            } catch(e) {
                 console.error("Failed to parse users for dashboard", e);
                setAllUsers([]);
            }
        }
    }, []);

    const { portfolioData, impactByCategoryData } = useMemo(() => {
        if (projects.length === 0) return { portfolioData: null, impactByCategoryData: {} };

        const totalProjects = projects.length;
        const totalBudget = projects.reduce((sum, p) => sum + (p.budget?.amount || 0), 0);
        const totalSpent = projects.flatMap(p => p.expenses || []).reduce((sum, e) => sum + e.amount, 0);
        const totalBeneficiaries = projects.reduce((sum, p) => sum + (p.demographics?.beneficiaryCount || 0), 0);
        const portfolioCurrency = projects[0]?.budget?.currency || 'USD';

        const allTasks = projects.flatMap(p => p.tasks || []);
        const completedTasks = allTasks.filter(t => t.status === 'Done').length;
        const taskCompletionPercentage = allTasks.length > 0 ? (completedTasks / allTasks.length) * 100 : 0;

        const kpiProgressData = projects.flatMap(p =>
            (p.kpis || []).map(kpi => {
                const activityContributions = (p.activities || [])
                    .flatMap(a => a.kpiContributions)
                    .filter(c => c.kpiId === kpi.id)
                    .reduce((sum, c) => sum + c.value, 0);
        
                const taskContributions = (p.tasks || [])
                    .filter(t => t.status === 'Done')
                    .flatMap(t => t.kpiContributions || [])
                    .filter(c => c.kpiId === kpi.id)
                    .reduce((sum, c) => sum + c.value, 0);

                const baseline = parseFloat(kpi.baselineValue || '0');
                const totalAchieved = baseline + activityContributions + taskContributions;
                const target = parseFloat(kpi.targetValue || '0');
                const progress = target > 0 ? (totalAchieved / target) * 100 : 0;
                return { progress: Math.min(100, Math.max(0, progress)) };
            })
        );
        
        const avgKpiProgress = kpiProgressData.length > 0 
            ? kpiProgressData.reduce((acc, kpi) => acc + kpi.progress, 0) / kpiProgressData.length 
            : 0;

        const totalFunded = mous.reduce((mouSum, mou) => mouSum + (mou.fundingAmount || 0), 0);
        
        const formatCurrency = (amount: number) => {
            const symbol = portfolioCurrency === 'INR' ? '₹' : '$';
            if (portfolioCurrency === 'INR') {
                if (amount >= 10000000) return `${symbol}${(amount / 10000000).toFixed(2)} Cr`;
                if (amount >= 100000) return `${symbol}${(amount / 100000).toFixed(2)} L`;
            } else {
                 if (amount >= 1000000) return `${symbol}${(amount / 1000000).toFixed(2)}M`;
            }
            if (amount >= 1000) return `${symbol}${(amount / 1000).toFixed(1)}K`;
            return `${symbol}${amount.toLocaleString()}`;
        };
        
        const impactByCategory: Record<string, number> = {};
        projects.forEach(p => {
            const pCategories = p.categories && p.categories.length > 0 ? p.categories : ['Uncategorized'];
            const beneficiaries = p.demographics?.beneficiaryCount || 0;
            if (beneficiaries > 0) {
                pCategories.forEach(category => {
                    impactByCategory[category] = (impactByCategory[category] || 0) + beneficiaries;
                });
            }
        });


        return {
            portfolioData: {
                totalProjects,
                totalBudget,
                totalBudgetFormatted: formatCurrency(totalBudget),
                totalSpent,
                totalBeneficiaries,
                portfolioCurrency,
                taskCompletionPercentage,
                avgKpiProgress,
                totalFunded,
            },
            impactByCategoryData: impactByCategory,
        };
    }, [projects, mous]);

    if (projects.length === 0) {
        return (
            <div className="p-8 text-center bg-white rounded-lg shadow-md">
                <ProjectsIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold text-gray-700">Welcome to your Dashboard!</h2>
                <p className="text-gray-500 mt-1 mb-4">No projects found. Create a project to see your portfolio data here.</p>
                <Button variant="secondary" onClick={() => navigate('/app/projects')}>Create First Project</Button>
            </div>
        );
    }
    
    if (!portfolioData) {
        return <div className="p-8 text-center">Loading dashboard data...</div>
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Portfolio Command Center</h1>
            
             {/* Stat Cards - At-a-Glance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Projects" value={portfolioData.totalProjects.toString()} icon={<ProjectsIcon className="w-6 h-6 text-blue-600" />} />
                <StatCard 
                    title="Portfolio Budget" 
                    value={portfolioData.totalBudgetFormatted}
                    icon={<BudgetIcon className="w-6 h-6 text-green-600" />}
                    description={`${portfolioData.portfolioCurrency} ${portfolioData.totalSpent.toLocaleString()} Spent`}
                />
                <StatCard title="Total Beneficiaries" value={portfolioData.totalBeneficiaries.toLocaleString()} icon={<UsersIcon className="w-6 h-6 text-purple-600" />} />
                <StatCard title="Avg. KPI Progress" value={`${portfolioData.avgKpiProgress.toFixed(0)}%`} icon={<ArrowTrendingUpIcon className="w-6 h-6 text-yellow-600" />} description="Across all defined KPIs" />
            </div>

            {/* Strategic Overview Section */}
            <div className="pt-4">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Strategic Overview</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <ImpactHotspotsMap projects={projects} />
                    </div>
                    <div className="space-y-6">
                        <SdgDistributionChart projects={projects} />
                        <PartnerEcosystemWidget projects={projects} mous={mous} />
                    </div>
                </div>
            </div>

            {/* Performance Dashboard Section */}
             <div className="pt-4">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Performance Dashboard</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <QuantitativeProgressWidget
                        kpiProgress={portfolioData.avgKpiProgress}
                        taskCompletion={portfolioData.taskCompletionPercentage}
                    />
                    <PortfolioHealthWidget projects={projects} />
                    <AttentionNeededWidget projects={projects} />
                </div>
                <div className="mt-6">
                    <PortfolioTimelineWidget projects={projects} />
                </div>
            </div>
            
            {/* Operational Deep-Dive Section */}
            <div className="pt-4">
                 <h2 className="text-2xl font-semibold text-gray-700 mb-4">Operational Deep-Dive</h2>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Main Content Area */}
                    <div className="lg:col-span-3 space-y-6">
                         <FinancialCommandCenter
                            totalBudget={portfolioData.totalBudget}
                            totalFunded={portfolioData.totalFunded}
                            totalSpent={portfolioData.totalSpent}
                            currency={portfolioData.portfolioCurrency}
                            projects={projects}
                        />
                        <MouPerformanceMatrix projects={projects} mous={mous} />
                        <ImpactByCategoryChart data={impactByCategoryData} />
                    </div>
                    {/* Sidebar Area */}
                    <div className="lg:col-span-2 space-y-6">
                        <TeamWorkloadWidget projects={projects} />
                        <PortfolioActivityFeedWidget projects={projects} users={allUsers} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrganizationAdminDashboard;
