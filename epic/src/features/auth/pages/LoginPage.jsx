import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuthStore } from '../store';
import { authService } from '../service';
import EpicGamesLogo from '../../../assets/EpicGames_Logo.png';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const toggleVisibility = useCallback(() => {
    setIsPasswordVisible(prev => !prev);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const response = await authService.login({ username, password });
      const data = response.data.data || response.data;
      const accessToken = data.accountToken;
      const refreshToken = data.refreshToken;
      const user = data.username || username;
      const success = response.data.success !== undefined ? response.data.success : data.loginStateFlag;

      if (success && accessToken) {
        login(accessToken, refreshToken, user);
        
        // Check role and redirect
        const { isAdmin } = useAuthStore.getState();
        if (isAdmin()) {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        setErrorMessage(response.data.message || 'Login failed. Please try again.');
      }
    } catch (error) {
      const statusCode = error.response?.status || 500;
      const serverError = error.response?.data?.message || 'Server error. Please try again.';
      setErrorMessage(
        statusCode === 401
          ? 'Invalid credentials. Please check your username or password.'
          : serverError
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-epic-dark flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-epic-gray rounded-lg p-8 shadow-xl">
          {/* Logo */}
          <Link to="/" className="flex justify-center mb-8">
            <img src={EpicGamesLogo} alt="Epic Games" className="h-12" />
          </Link>

          <h1 className="text-2xl font-bold text-white text-center mb-8">SIGN IN</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-4 py-3 bg-epic-dark text-white rounded-lg border border-gray-700 focus:border-epic-blue focus:outline-none transition-colors"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={isPasswordVisible ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-epic-dark text-white rounded-lg border border-gray-700 focus:border-epic-blue focus:outline-none transition-colors pr-12"
              />
              <button
                type="button"
                onClick={toggleVisibility}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {isPasswordVisible ? <FaEye /> : <FaEyeSlash />}
              </button>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="text-red-500 text-sm text-center">{errorMessage}</div>
            )}

            {/* Forgot Password */}
            <div className="text-right">
              <Link to="/forgot_pass" className="text-epic-blue hover:text-epic-blue-hover text-sm">
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-epic-blue hover:bg-epic-blue-hover disabled:bg-gray-600 text-white font-medium rounded-lg transition-colors"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>

            {/* Register Link */}
            <div className="text-center pt-4">
              <Link to="/register" className="text-epic-blue hover:text-epic-blue-hover">
                Create account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
