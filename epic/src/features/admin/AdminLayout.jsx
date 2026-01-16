import { AdminHeader, AdminSidebar } from './components';
import AdminRoutes from './AdminRoutes';
import './styles/admin.css';

const AdminLayout = () => {
  return (
    <div className="App">
      <AdminHeader />
      <div className="SideMenuAndPageContent">
        <AdminSidebar />
        <AdminRoutes />
      </div>
    </div>
  );
};

export default AdminLayout;
