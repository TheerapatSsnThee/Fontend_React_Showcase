import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserRole } from './types';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Global Components
import ProtectedRoute from './components/ProtectedRoute';
import NotFoundPage from './pages/NotFoundPage';

// Main Pages
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage';
import ProfilePage from './pages/ProfilePage';
import OrderDetailPage from './pages/OrderDetailPage';
import OrderSuccessPage from './pages/OrderSuccessPage';


// Auth Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RegisterSuccessPage from './pages/RegisterSuccessPage';

// Admin Pages
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProductManagementPage from './pages/admin/ProductManagementPage';
import OrderManagementPage from './pages/admin/OrderManagementPage';
import PromotionManagementPage from './pages/admin/PromotionManagementPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import ProductFormPage from './pages/admin/ProductFormPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';
import ProductEditPage from './pages/admin/ProductEditPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* === Public Routes & User-facing Layout === */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          
          {/* USER Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={[UserRole.USER, UserRole.ADMIN, UserRole.STAFF]} />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/orders/:orderId" element={<OrderDetailPage />} />
            <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
          </Route>
        </Route>

        {/* === Auth Routes (No Layout) === */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register-success" element={<RegisterSuccessPage />} />

        {/* === ADMIN Protected Routes === */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.STAFF]} />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<ProductManagementPage />} />
            <Route path="products/new" element={<ProductFormPage />} />
            <Route path="products/edit/:productId" element={<ProductEditPage />} />
            <Route path="orders" element={<OrderManagementPage />} />
            <Route path="promotions" element={<PromotionManagementPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="categories" element={<CategoryManagementPage />} />
          </Route>
        </Route>

        {/* === Not Found Route === */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer 
        position="bottom-right" 
        autoClose={3000} 
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </Router>
  );
}

export default App;