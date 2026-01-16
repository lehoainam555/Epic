import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { jwtDecode } from 'jwt-decode';
import { config } from '../../core/config';
import { tokenManager } from '../../core/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      refreshToken: null,
      username: null,
      role: null,
      isAuthenticated: false,

      login: (accessToken, refreshToken, username) => {
        let role = 'User';
        try {
          const decoded = jwtDecode(accessToken);
          role = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 'User';
        } catch (e) {
          console.error('Failed to decode token', e);
        }
        
        // Save tokens to localStorage for API interceptor
        tokenManager.setTokens(accessToken, refreshToken);
        
        set({ 
          token: accessToken,
          refreshToken,
          username, 
          role, 
          isAuthenticated: true 
        });
      },

      updateTokens: (accessToken, refreshToken) => {
        let role = 'User';
        try {
          const decoded = jwtDecode(accessToken);
          role = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 'User';
        } catch (e) {
          console.error('Failed to decode token', e);
        }
        
        // Update tokens in localStorage
        tokenManager.setTokens(accessToken, refreshToken);
        
        set({ 
          token: accessToken,
          refreshToken,
          role
        });
      },

      logout: () => {
        const { username, refreshToken } = get();
        
        // Clear cart for user
        if (username) {
          localStorage.removeItem(`${config.storage.cartPrefix}${username}`);
        }
        
        // Revoke refresh token on server (fire and forget)
        if (refreshToken) {
          fetch(`${config.api.baseUrl}/Auth/RevokeToken`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${get().token}`
            },
            body: JSON.stringify({ refreshToken })
          }).catch(() => {});
        }
        
        // Clear tokens
        tokenManager.clearTokens();
        
        set({ 
          token: null,
          refreshToken: null,
          username: null, 
          role: null, 
          isAuthenticated: false 
        });
      },

      isAdmin: () => {
        const { role } = get();
        return role === 'Admin' || role === 'Moderator';
      },

      isTokenExpired: () => {
        const { token } = get();
        return tokenManager.isTokenExpired(token);
      },

      getTokenExpiry: () => {
        const { token } = get();
        return tokenManager.getTokenExpiry(token);
      },

      getToken: () => get().token,
      getRefreshToken: () => get().refreshToken,
      getUsername: () => get().username,
      getRole: () => get().role,
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        username: state.username,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Register global function for api interceptor to update tokens
if (typeof window !== 'undefined') {
  window.__updateAuthTokens = (accessToken, refreshToken) => {
    useAuthStore.getState().updateTokens(accessToken, refreshToken);
  };
}
