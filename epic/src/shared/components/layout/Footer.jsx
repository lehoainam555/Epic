import React from 'react';
import { FaFacebook, FaTwitter, FaYoutube } from 'react-icons/fa';
import EpicGamesLogo from '../../../assets/EpicGames_Logo.png';

const Footer = () => {
  return (
    <footer className="bg-epic-dark border-t border-gray-800 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Social Icons & Logo */}
        <div className="flex flex-col items-center gap-6 mb-8">
          <div className="flex items-center gap-6">
            <a href="#" aria-label="Facebook" className="text-gray-400 hover:text-white transition-colors">
              <FaFacebook size={24} />
            </a>
            <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-white transition-colors">
              <FaTwitter size={24} />
            </a>
            <a href="#" aria-label="YouTube" className="text-gray-400 hover:text-white transition-colors">
              <FaYoutube size={24} />
            </a>
          </div>
          <img src={EpicGamesLogo} alt="Epic Games" className="h-10" />
        </div>

        {/* Description */}
        <div className="text-center text-gray-500 text-sm space-y-4 max-w-4xl mx-auto">
          <p>
            &copy; 2024, Epic Games, Inc. All rights reserved. Epic, Epic Games, the Epic Games logo, 
            Fortnite, the Fortnite logo, Unreal, Unreal Engine, the Unreal Engine logo, Unreal Tournament, 
            and the Unreal Tournament logo are trademarks or registered trademarks of Epic Games, Inc. 
            in the United States of America and elsewhere.
          </p>
          <p>
            Our websites may contain links to other sites and resources provided by third parties. 
            These links are provided for your convenience only. Epic Games has no control over the 
            contents of those sites or resources.
          </p>
          
          {/* Policy Links */}
          <div className="flex items-center justify-center gap-4 pt-4">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Terms of Service
            </a>
            <span className="text-gray-600">|</span>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Privacy Policy
            </a>
            <span className="text-gray-600">|</span>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Store Refund Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
