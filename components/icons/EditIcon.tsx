

import React from 'react';

const EditIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 19.5H8.25V17.118l8.612-8.631z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12.75l-2.016-2.016M6.75 21H17.25a2.25 2.25 0 002.25-2.25V15M3 10.5V21h10.5M3 10.5l3.15-3.15A1.875 1.875 0 017.906 6.75H12a2.25 2.25 0 012.25 2.25v1.5" />
  </svg>
);

export default EditIcon;