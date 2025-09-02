// src/pages/CartPage.tsx
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchCart, updateCartItem, removeItemFromCart, clearCartApi } from '../store/cartSlice';
import { FaPlus, FaMinus, FaTrash } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';

const CartPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { items: cartItems, status } = useSelector((state: RootState) => state.cart);

  useEffect(() => {
    // Fetch cart from backend when component mounts
    if (status === 'idle') {
      dispatch(fetchCart());
    }
  }, [status, dispatch]);

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  const handleUpdateQuantity = (productId: number, variantId: number | null, newQuantity: number) => {
    if (newQuantity > 0) {
      // The quantity passed to the backend is the *change* in quantity
      // To set a specific quantity, we'd need a different backend endpoint.
      // For now, we'll simulate it by removing and re-adding, or just fetch after.
      // A better approach is to have a dedicated update endpoint.
      // But using the existing addItem (hincrby) is simpler.
      // Let's assume the user clicks +1 or -1.
      const currentItem = cartItems.find(item => item.product.id === productId && item.variantId === variantId);
      if (currentItem) {
        const quantityChange = newQuantity - currentItem.quantity;
        dispatch(updateCartItem({ productId, variantId: variantId ?? undefined, quantity: quantityChange }));
      }
    }
  };

  const handleRemoveFromCart = (productId: number, variantId: number | null) => {
    dispatch(removeItemFromCart({ productId, variantId: variantId ?? undefined }));
  };
  
  const handleClearCart = () => {
    if (window.confirm('คุณต้องการล้างตะกร้าสินค้าทั้งหมดหรือไม่?')) {
      dispatch(clearCartApi());
    }
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-900">ตะกร้าสินค้าของคุณ</h1>
      
      {status === 'loading' && <p className="text-center">กำลังโหลดตะกร้า...</p>}
      
      {status === 'succeeded' && cartItems.length === 0 ? (
        <div className="text-center text-gray-500 mt-10">
          <p>ไม่มีสินค้าในตะกร้า</p>
          <Link to="/products" className="mt-4 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
            ดูสินค้าทั้งหมด
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Item List */}
          <div className="w-full lg:w-3/4">
            <div className="bg-white shadow-md rounded-lg p-6">
              {cartItems.map((item) => (
                <div key={`${item.product.id}-${item.variantId}`} className="flex items-center justify-between py-4 border-b last:border-b-0">
                  <div className="flex items-center gap-4">
                    <img 
                      src={`http://localhost:3001${item.product.images?.[0]?.url}` || 'https://via.placeholder.com/100x100.png?text=No+Image'}
                      alt={item.product.title}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">{item.product.title}</h2>
                      <p className="text-sm text-gray-600">฿{Number(item.product.price).toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border rounded-md">
                      <button 
                        onClick={() => handleUpdateQuantity(item.product.id, item.variantId, item.quantity - 1)}
                        className="px-3 py-1 text-gray-600 hover:text-gray-900"
                        disabled={item.quantity <= 1}
                      >
                        <FaMinus />
                      </button>
                      <span className="px-4 py-1 border-x text-center w-12">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdateQuantity(item.product.id, item.variantId, item.quantity + 1)}
                        className="px-3 py-1 text-gray-600 hover:text-gray-900"
                      >
                        <FaPlus />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => handleRemoveFromCart(item.product.id, item.variantId)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash size={20} />
                    </button>
                  </div>
                </div>
              ))}
              <div className="mt-6 text-right">
                <button
                  onClick={handleClearCart}
                  className="px-4 py-2 text-sm font-semibold text-red-600 border border-red-600 rounded-md hover:bg-red-600 hover:text-white"
                >
                  ล้างตะกร้า
                </button>
              </div>
            </div>
          </div>
          
          {/* Summary */}
          <div className="w-full lg:w-1/4">
            <div className="bg-white shadow-md rounded-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold mb-4">สรุปยอด</h2>
              <div className="flex justify-between text-lg font-semibold mb-4">
                <span className="text-gray-700">ราคารวม (สินค้า {cartItems.length} ชนิด)</span>
                <span className="font-semibold text-gray-900">฿{subtotal.toFixed(2)}</span>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="mt-4 w-full rounded-md bg-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                ชำระเงิน
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;