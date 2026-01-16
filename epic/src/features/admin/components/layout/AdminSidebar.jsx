import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'antd';
import {
  AppstoreOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  MdOutlineLogout,
  MdDiscount,
  MdOutlineWarehouse,
  MdOutlineShoppingCart,
} from 'react-icons/md';

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedKeys, setSelectedKeys] = useState('/');

  useEffect(() => {
    setSelectedKeys(location.pathname);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const menuItems = [
    { label: 'Dashboard', icon: <AppstoreOutlined />, key: '/admin' },
    { label: 'Game', icon: <ShopOutlined />, key: '/admin/admingame' },
    { label: 'Account Game', icon: <ShoppingCartOutlined />, key: '/admin/adminaccountgame' },
    { label: 'Account', icon: <UserOutlined />, key: '/admin/adminaccount' },
    { label: 'Discount', icon: <MdDiscount />, key: '/admin/admindiscount' },
    { label: 'Publisher', icon: <MdOutlineWarehouse />, key: '/admin/adminpublisher' },
    { label: 'Cart', icon: <MdOutlineShoppingCart />, key: '/admin/admincard' },
    { label: 'Logout', icon: <MdOutlineLogout />, key: '/' },
  ];

  const handleMenuClick = (item) => {
    if (item.key === '/') {
      handleLogout();
    } else {
      navigate(item.key);
    }
  };

  return (
    <div className="SideMenu">
      <Menu
        className="SideMenuVertical"
        mode="vertical"
        onClick={handleMenuClick}
        selectedKeys={[selectedKeys]}
        items={menuItems}
      />
    </div>
  );
};

export default AdminSidebar;
