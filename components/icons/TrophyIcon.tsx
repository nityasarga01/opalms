import React from 'react';

const TrophyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9a9.75 9.75 0 011.316-5.322A4.839 4.839 0 0112 12c1.027 0 1.99.192 2.844.532A9.75 9.75 0 0116.5 18.75z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12V5.25m0 17.25V18.75m0-13.5L14.25 3h-4.5L12 5.25zm-3.75 9.75h7.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21.75c-3.446 0-6.25-2.015-6.25-4.5h12.5c0 2.485-2.804 4.5-6.25 4.5z" />
    </svg>
);
export default TrophyIcon;
