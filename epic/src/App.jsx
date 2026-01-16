import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './features/auth';
import { LoadingSpinner } from './shared/components/ui';

// Lazy load feature pages
const HomePage = lazy(() => import('./features/games/pages/HomePage'));
const StorePage = lazy(() => import('./features/games/pages/StorePage'));
const GamePage = lazy(() => import('./features/games/pages/GamePage'));
const CartPage = lazy(() => import('./features/cart/pages/CartPage'));
const LibraryPage = lazy(() => import('./features/profile/pages/LibraryPage'));
const UserProfilePage = lazy(() => import('./features/profile/pages/UserProfilePage'));

// Auth pages (new feature-based)
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('./features/auth/pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./features/auth/pages/ForgotPasswordPage'));

// Admin - use new feature-based AdminLayout
const AdminLayout = lazy(() => import('./features/admin/AdminLayout'));

// Layout (new shared components)
const Navbar = lazy(() => import('./shared/components/layout/Navbar'));
const Footer = lazy(() => import('./shared/components/layout/Footer'));

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const PageLoader = () => (
  <div className="min-h-screen bg-epic-dark flex items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
);

// Protected admin route
const AdminRoute = ({ children }) => {
  const { isAdmin, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin()) return <Navigate to="/" replace />;
  return children;
};

// User layout with Navbar and Footer
const UserLayout = ({ children }) => (
  <>
    <Suspense fallback={null}><Navbar /></Suspense>
    <main className="min-h-screen pt-16">
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </main>
    <Suspense fallback={null}><Footer /></Suspense>
  </>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Auth routes (no layout) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot_pass" element={<ForgotPasswordPage />} />

            {/* User routes */}
            <Route path="/" element={<UserLayout><HomePage /></UserLayout>} />
            <Route path="/store" element={<UserLayout><StorePage /></UserLayout>} />
            <Route path="/game/:id" element={<UserLayout><GamePage /></UserLayout>} />
            <Route path="/cart" element={<UserLayout><CartPage /></UserLayout>} />
            <Route path="/library" element={<UserLayout><LibraryPage /></UserLayout>} />
            <Route path="/userprofile" element={<UserLayout><UserProfilePage /></UserLayout>} />

            {/* Admin routes */}
            <Route path="/admin/*" element={<AdminRoute><AdminLayout /></AdminRoute>} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
