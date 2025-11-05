
import React from 'react';

interface SdgIconProps extends React.SVGProps<SVGSVGElement> {
  color: string;
}

const SdgIcon: React.FC<SdgIconProps> = ({ color, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    fill={color}
    {...props}
  >
    <path d="M50,2.5A47.5,47.5,0,1,1,2.5,50,47.5,47.5,0,0,1,50,2.5Z" />
  </svg>
);

export default SdgIcon;
