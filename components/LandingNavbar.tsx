
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from './Button';
import MenuIcon from './icons/MenuIcon';
import XIcon from './icons/XIcon';

const navLinks = [
  { label: 'Features', path: '/#features', isSection: true },
  { label: 'How It Works', path: '/#how-it-works', isSection: true },
  { label: 'Pricing', path: '/#pricing', isSection: true },
  { label: 'Demo', path: '/demo', isSection: false },
];

const LandingNavbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const headerClasses = `bg-white shadow-md text-gray-700 fixed w-full top-0 z-50 h-20 flex items-center`;
  const linkClasses = `hover:text-sky-600 transition-colors duration-150`;

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>, path: string, isSection: boolean) => {
    setIsMobileMenuOpen(false);
    if (isSection) {
      e.preventDefault();
      // If already on landing page, scroll to section. Otherwise, navigate to landing page then scroll.
      if (window.location.hash.startsWith('#') || window.location.pathname === '/') {
        const sectionId = path.substring(path.indexOf('#') + 1);
        const section = document.getElementById(sectionId);
        if (section) {
          section.scrollIntoView({ behavior: 'smooth' });
        } else {
           navigate(path); // Fallback if section not found immediately (e.g. page just loaded)
        }
      } else {
        navigate(path);
      }
    } else {
      // For page links, let Link component handle it or use navigate for programmatic navigation
      // navigate(path); // Link component handles this naturally
    }
  };
  
  const handleAuthNav = (path: string) => {
    setIsMobileMenuOpen(false);
    navigate(path);
  }

  return (
    <header className={headerClasses}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-full">
        <Link to="/" className="text-3xl font-bold text-sky-700" onClick={() => setIsMobileMenuOpen(false)}>
          OPAIMS <span className="text-yellow-500">2</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex space-x-6 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className={`text-base font-medium ${linkClasses}`}
              onClick={(e) => handleNavClick(e, link.path, link.isSection)}
            >
              {link.label}
            </Link>
          ))}
          <Button variant="outline" size="md" onClick={() => handleAuthNav('/login')}>
            Sign In
          </Button>
          <Button variant="primary" size="md" onClick={() => handleAuthNav('/register')}>
            Register
          </Button>
        </nav>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-gray-700 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500"
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <XIcon className="w-7 h-7" /> : <MenuIcon className="w-7 h-7" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 w-full bg-white shadow-xl py-5 z-40">
          <nav className="flex flex-col items-center space-y-5">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className={`text-base font-medium ${linkClasses}`}
                onClick={(e) => handleNavClick(e, link.path, link.isSection)}
              >
                {link.label}
              </Link>
            ))}
            <Button 
              variant="outline" 
              size="md" 
              className="w-11/12 max-w-xs" 
              onClick={() => handleAuthNav('/login')}
            >
              Sign In
            </Button>
            <Button 
              variant="primary" 
              size="md" 
              className="w-11/12 max-w-xs" 
              onClick={() => handleAuthNav('/register')}
            >
              Register
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default LandingNavbar;
