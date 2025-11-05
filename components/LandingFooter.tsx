
import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button'; // For newsletter button
import FacebookIcon from './icons/FacebookIcon';
import TwitterIcon from './icons/TwitterIcon';
import LinkedInIcon from './icons/LinkedInIcon';
import InstagramIcon from './icons/InstagramIcon';
import YoutubeIcon from './icons/YoutubeIcon';


const LandingFooter: React.FC = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-sky-800 text-sky-100 py-12 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* About OPAIMS */}
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">OPAIMS 2</h3>
            <p className="text-sm text-sky-200 mb-4">
              Empowering purpose-driven organizations with AI-enhanced project and impact management.
            </p>
            <div className="flex space-x-4">
              <a href="#" aria-label="Facebook" className="text-sky-200 hover:text-white transition-colors">
                <FacebookIcon className="w-6 h-6" />
              </a>
              <a href="#" aria-label="Twitter" className="text-sky-200 hover:text-white transition-colors">
                <TwitterIcon className="w-6 h-6" />
              </a>
              <a href="#" aria-label="LinkedIn" className="text-sky-200 hover:text-white transition-colors">
                <LinkedInIcon className="w-6 h-6" />
              </a>
              <a href="#" aria-label="Instagram" className="text-sky-200 hover:text-white transition-colors">
                <InstagramIcon className="w-6 h-6" />
              </a>
              <a href="#" aria-label="YouTube" className="text-sky-200 hover:text-white transition-colors">
                <YoutubeIcon className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2">
              <li><Link to="/#features" className="hover:text-white text-sm transition-colors">Features</Link></li>
              <li><Link to="/#pricing" className="hover:text-white text-sm transition-colors">Pricing</Link></li>
              <li><Link to="/demo" className="hover:text-white text-sm transition-colors">Demo</Link></li>
              <li><Link to="/contact" className="hover:text-white text-sm transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Resources</h4>
             <ul className="space-y-2">
              <li><Link to="/about" className="hover:text-white text-sm transition-colors">About Us</Link></li> {/* Placeholder */}
              <li><Link to="/#faq" className="hover:text-white text-sm transition-colors">FAQ</Link></li>
              <li><Link to="/blog" className="hover:text-white text-sm transition-colors">Blog</Link></li> {/* Placeholder */}
            </ul>
          </div>
          
          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Stay Updated</h4>
            <p className="text-sm text-sky-200 mb-3">Get the latest news and updates from OPAIMS 2.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-2">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-grow p-2.5 rounded-md text-gray-800 text-sm focus:ring-2 focus:ring-yellow-400 outline-none"
                aria-label="Email for newsletter"
              />
              <Button type="submit" variant="primary" size="md" className="sm:w-auto">Subscribe</Button>
            </form>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-sky-700 text-center md:flex md:justify-between md:items-center">
          <p className="text-sm text-sky-200 mb-4 md:mb-0">
            &copy; {currentYear} OPAIMS 2. All rights reserved.
          </p>
          <ul className="flex justify-center md:justify-start space-x-4">
            <li><Link to="/terms" className="hover:text-white text-xs transition-colors">Terms & Conditions</Link></li>
            <li><Link to="/privacy" className="hover:text-white text-xs transition-colors">Privacy Policy</Link></li>
            <li><Link to="/disclaimer" className="hover:text-white text-xs transition-colors">Disclaimer</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
