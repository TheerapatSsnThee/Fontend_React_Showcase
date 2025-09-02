// src/pages/HomePage.tsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/productSlice';
import { AppDispatch, RootState } from '../store/store';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';

const HomePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, status, error } = useSelector((state: RootState) => state.products);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-6 py-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-6 text-center">สินค้าแนะนำ</h2>

        {status === 'loading' && (
          <div className="text-center text-gray-600">กำลังโหลดสินค้า...</div>
        )}
        {status === 'failed' && (
          <div className="text-center text-red-600">เกิดข้อผิดพลาด: {error}</div>
        )}

        {status === 'succeeded' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {products.slice(0, 8).map((product: Product) => ( // 🛠️ Corrected: explicitly using the Product type
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {status === 'succeeded' && (
          <div className="mt-12 text-center">
            <a href="/products" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
              ดูสินค้าทั้งหมด
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;