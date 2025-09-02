import React, { useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { logout } from '../store/authSlice';
import { fetchCart } from '../store/cartSlice';
import { FaShoppingCart, FaSignOutAlt, FaTachometerAlt, FaClipboardList, FaUserCircle } from 'react-icons/fa';
import { UserRole } from '../types';

const Navbar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { items: cartItems, status: cartStatus } = useSelector((state: RootState) => state.cart);

  useEffect(() => {
    if (isAuthenticated && cartStatus === 'idle') {
      dispatch(fetchCart());
    }
  }, [isAuthenticated, cartStatus, dispatch]);

  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="bg-white shadow sticky top-0 z-20">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-gray-800 hover:text-indigo-600 transition-colors duration-200">
            E-Commerce Shop
          </Link>
          <div className="flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <div className="relative group">
                    <button className="text-gray-600 flex items-center gap-2 focus:outline-none">
                        <FaUserCircle size={20} /> สวัสดี, {user?.nickname}
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20 opacity-0 group-hover:opacity-100 transition-opacity invisible group-hover:visible">
                        <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                            <FaUserCircle /> ข้อมูลส่วนตัว
                        </Link>
                        <Link to="/my-orders" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                            <FaClipboardList /> คำสั่งซื้อ
                        </Link>
                        {user?.role === UserRole.ADMIN && (
                            <Link to="/admin" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                <FaTachometerAlt /> Admin Panel
                            </Link>
                        )}
                        <hr className="my-1"/>
                        <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-gray-100">
                            <FaSignOutAlt /> ออกจากระบบ
                        </button>
                    </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-indigo-600">
                  Login
                </Link>
                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
                  Register
                </Link>
              </>
            )}
            
            <Link to="/cart" className="relative text-gray-600 hover:text-indigo-600">
              <FaShoppingCart size={24} />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
};

const MainLayout: React.FC = () => {
  return (
    <div className="relative min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-grow container mx-auto px-6 py-8">
        <Outlet />
      </main>
      <footer className="bg-gray-800 text-white py-4 mt-auto">
        <div className="container mx-auto text-center">
          © Theerapat_SsnThee Project
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;