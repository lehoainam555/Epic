import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaShoppingCart } from 'react-icons/fa';
import { useAuthStore } from '../../../features/auth/store';
import { useCartStore } from '../../../features/cart/store';
import EpicGamesLogo from '../../../assets/EpicGames_Logo.png';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const { isAuthenticated, username, logout, isAdmin } = useAuthStore();
  const { getItemCount, fetchCart } = useCartStore();
  const itemCount = getItemCount();
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);

  // Fetch cart count when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, location.pathname, fetchCart]);

  // Hide/show navbar on scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollPos = window.pageYOffset;
      setIsNavbarVisible(prevScrollPos > currentScrollPos || currentScrollPos < 10);
      setPrevScrollPos(currentScrollPos);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prevScrollPos]);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/');
  }, [logout, navigate]);

  const handleUserProfile = useCallback(() => {
    navigate('/userprofile');
  }, [navigate]);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 bg-epic-dark/95 backdrop-blur-sm border-b border-gray-800 transition-transform duration-300 ${isNavbarVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex-shrink-0">
            <img src={EpicGamesLogo} alt="Epic Games" className="h-8" />
          </Link>
          <ul className="hidden md:flex items-center gap-6">
            <li>
              <Link to="/" className="text-white hover:text-epic-blue transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/store" className="text-white hover:text-epic-blue transition-colors">
                Store
              </Link>
            </li>
            <li>
              <Link to="/library" className="text-white hover:text-epic-blue transition-colors">
                Library
              </Link>
            </li>
          </ul>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {!isHomePage && (
            <Link to="/cart" className="relative p-2 text-white hover:text-epic-blue transition-colors">
              <FaShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-epic-blue text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <div
              className="relative"
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
            >
              <button className="px-4 py-2 text-white hover:text-epic-blue transition-colors">
                {username}
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-epic-gray rounded-lg shadow-xl border border-gray-700 overflow-hidden">
                  <button
                    onClick={handleUserProfile}
                    className="w-full px-4 py-3 text-left text-white hover:bg-epic-dark transition-colors"
                  >
                    User Profile
                  </button>
                  {isAdmin() && (
                    <button
                      onClick={() => navigate('/admin')}
                      className="w-full px-4 py-3 text-left text-white hover:bg-epic-dark transition-colors"
                    >
                      Admin Page
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left text-white hover:bg-epic-dark transition-colors border-t border-gray-700"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 bg-epic-blue hover:bg-epic-blue-hover text-white rounded-lg transition-colors"
            >
              Sign In
            </Link>
          )}

          <button className="hidden md:block px-4 py-2 border border-white text-white hover:bg-white hover:text-epic-dark rounded-lg transition-colors">
            Download
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
