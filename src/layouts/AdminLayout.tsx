// src/layouts/AdminLayout.tsx
import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FaTachometerAlt, FaBox, FaUsers, FaShoppingCart, FaPercent, FaSignOutAlt, FaStore, FaTags } from 'react-icons/fa';
import { AppDispatch } from '../store/store';
import { logout } from '../store/authSlice';

const Sidebar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <FaTachometerAlt /> },
    { name: 'Products', path: '/admin/products', icon: <FaBox /> },
    { name: 'Categories', path: '/admin/categories', icon: <FaTags /> },
    { name: 'Orders', path: '/admin/orders', icon: <FaShoppingCart /> },
    { name: 'Users', path: '/admin/users', icon: <FaUsers /> },
    { name: 'Promotions', path: '/admin/promotions', icon: <FaPercent /> },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4 flex flex-col justify-between">
      <div>
        <div className="text-2xl font-bold mb-8">Admin Panel</div>
        <nav>
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.name}>
                <Link
                  to={item.path}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition-colors duration-200"
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div>
        <Link
          to="/"
          className="flex w-full items-center gap-3 p-3 rounded-lg text-left hover:bg-indigo-600 transition-colors duration-200 mb-2"
        >
          <FaStore />
          <span>Go to Store</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 p-3 rounded-lg text-left hover:bg-red-600 transition-colors duration-200"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

const AdminLayout: React.FC = () => {
  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;