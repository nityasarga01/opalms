
import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import HomeIcon from '../icons/HomeIcon';
import ChevronRightIcon from '../icons/ChevronRightIcon';

const Breadcrumb: React.FC = () => {
    const location = useLocation();
    const params = useParams();

    // In a real app, you'd fetch project/mou names here. We'll use a mock mapping.
    const nameMapping: { [key: string]: string } = {
        [params.projectId || '']: "Project Details", // Default name
        [params.mouId || '']: "MOU Details",
    };

    const pathnames = location.pathname.split('/').filter(x => x && x !== 'app');
    
    if (pathnames.length === 0 || (pathnames.length === 1 && (pathnames[0] === 'dashboard' || pathnames[0] === 'ngo-dashboard' || pathnames[0] === 'super-admin-dashboard'))) {
        return null; // Don't show on root dashboards
    }

    return (
        <nav className="flex mb-5" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
                <li className="inline-flex items-center">
                    <Link to="/app/dashboard" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-sky-600">
                        <HomeIcon className="w-4 h-4 me-2.5" />
                        Home
                    </Link>
                </li>
                {pathnames.map((value, index) => {
                    const to = `/app/${pathnames.slice(0, index + 1).join('/')}`;
                    const isLast = index === pathnames.length - 1;
                    let crumbName = nameMapping[value] || value.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                    // Specific override for project impact dashboard
                    if (value === 'impact' && pathnames[index-1] === params.projectId) {
                        crumbName = "Impact Dashboard";
                    }

                    return (
                        <li key={to}>
                            <div className="flex items-center">
                                <ChevronRightIcon className="w-3 h-3 text-gray-400 mx-1" />
                                {isLast ? (
                                    <span className="ms-1 text-sm font-medium text-gray-700">{crumbName}</span>
                                ) : (
                                    <Link to={to} className="ms-1 text-sm font-medium text-gray-500 hover:text-sky-600">
                                        {crumbName}
                                    </Link>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};


export default Breadcrumb;
