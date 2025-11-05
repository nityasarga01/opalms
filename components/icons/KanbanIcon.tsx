import React from 'react';

const KanbanIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75H6.75a2.25 2.25 0 00-2.25 2.25v12a2.25 2.25 0 002.25 2.25h2.25M9 3.75v16.5M9 3.75h2.25m2.25-1.5h2.25a2.25 2.25 0 012.25 2.25v16.5a2.25 2.25 0 01-2.25 2.25h-2.25m-2.25-1.5v-1.5m2.25-15h-2.25" />
  </svg>
);

export default KanbanIcon;
