
import React from 'react';

const MastercardIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="38" height="24" viewBox="0 0 38 24" {...props}>
    <path d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.3-3-3-3z" fill="#222"/>
    <circle cx="15" cy="12" r="7" fill="#EB001B"/>
    <circle cx="23" cy="12" r="7" fill="#F79E1B"/>
    <path d="M20 12a7.5 7.5 0 01-5-7.1 7.5 7.5 0 000 14.2 7.5 7.5 0 015-7.1z" fill="#FF5F00"/>
  </svg>
);
export default MastercardIcon;
