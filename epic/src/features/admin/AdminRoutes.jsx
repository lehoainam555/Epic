import { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import {
  DashboardPage,
  GameManagement,
  AccountManagement,
  AccountGameManagement,
  DiscountManagement,
  PublisherManagement,
  CartManagement,
} from './pages';

const AdminRoutes = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const userRole = decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

        if (userRole !== 'Admin') {
          toast.warn('Bạn không có quyền truy cập!', { position: 'top-center' });
          setTimeout(() => navigate('/'), 0);
        }
      } catch (error) {
        toast.error('Token không hợp lệ, vui lòng đăng nhập lại!', { position: 'top-center' });
        navigate('/login');
      }
    } else {
      toast.warn('Bạn chưa đăng nhập, vui lòng đăng nhập!', { position: 'top-center' });
      navigate('/login');
    }
  }, [token, navigate]);

  return (
    <div className="PageContent">
      <ToastContainer />
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/admingame" element={<GameManagement />} />
        <Route path="/adminaccountgame" element={<AccountGameManagement />} />
        <Route path="/adminaccount" element={<AccountManagement />} />
        <Route path="/admindiscount" element={<DiscountManagement />} />
        <Route path="/adminpublisher" element={<PublisherManagement />} />
        <Route path="/admincard" element={<CartManagement />} />
      </Routes>
    </div>
  );
};

export default AdminRoutes;
