import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../service';
import EpicGamesLogo from '../../../assets/EpicGames_Logo.png';

const ForgotPasswordPage = () => {
  const [formData, setFormData] = useState({ username: '', email: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      const response = await authService.forgotPassword({
        Username: formData.username,
        Email: formData.email,
      });

      if (response.data?.forgotPasswordState) {
        setSuccessMessage(response.data.message || 'Password reset email sent!');
        setFormData({ username: '', email: '' });
      } else {
        setErrorMessage(response.data?.message || 'Failed to process request.');
      }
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

          <h1 className="text-2xl font-bold text-white text-center mb-8">Forgot Password</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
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
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>

            {/* Links */}
            <div className="flex justify-between pt-4 text-sm">
              <Link to="/login" className="text-epic-blue hover:text-epic-blue-hover">
                Sign in
              </Link>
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

export default ForgotPasswordPage;
