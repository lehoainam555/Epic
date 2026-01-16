import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { authService } from '../service';
import EpicGamesLogo from '../../../assets/EpicGames_Logo.png';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const toggleVisibility = useCallback(() => {
    setIsPasswordVisible(prev => !prev);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match!');
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        Username: formData.username,
        Email: formData.email,
        Password: formData.password,
        ConfirmPassword: formData.confirmPassword,
      };

      await authService.register(payload);
      setSuccessMessage('Registration successful! Redirecting to login...');
      
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'An error occurred. Please try again.');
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

          <h1 className="text-2xl font-bold text-white text-center mb-8">REGISTER</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-epic-dark text-white rounded-lg border border-gray-700 focus:border-epic-blue focus:outline-none transition-colors"
              />
            </div>

            {/* Username */}
            <div>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-epic-dark text-white rounded-lg border border-gray-700 focus:border-epic-blue focus:outline-none transition-colors"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={isPasswordVisible ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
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

            {/* Confirm Password */}
            <div className="relative">
              <input
                type={isPasswordVisible ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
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

            {/* Messages */}
            {errorMessage && (
              <div className="text-red-500 text-sm text-center">{errorMessage}</div>
            )}
            {successMessage && (
              <div className="text-green-500 text-sm text-center">{successMessage}</div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-epic-blue hover:bg-epic-blue-hover disabled:bg-gray-600 text-white font-medium rounded-lg transition-colors"
            >
              {isLoading ? 'Creating account...' : 'Register'}
            </button>

            {/* Login Link */}
            <div className="text-center pt-4">
              <span className="text-gray-400">Already have an account? </span>
              <Link to="/login" className="text-epic-blue hover:text-epic-blue-hover">
                Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
