// src/pages/admin/ProductManagementPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { fetchAdminProducts, deleteAdminProduct } from '../../store/adminSlice';
import { Product } from '../../types';
import { Link } from 'react-router-dom';
import { FaEdit, FaTrash, FaPlus, FaImages } from 'react-icons/fa';
import ImageManagementModal from './ImageManagementModal';

const ProductManagementPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, status, error } = useSelector((state: RootState) => state.admin);
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchAdminProducts());
    }
  }, [status, dispatch]);

  const handleDeleteProduct = (id: number) => {
    if (window.confirm('คุณต้องการลบสินค้านี้หรือไม่?')) {
      dispatch(deleteAdminProduct(id));
    }
  };
  
  const handleProductUpdate = () => {
    // Re-fetch all products to ensure UI is consistent.
    // A more advanced implementation might update the state directly.
    dispatch(fetchAdminProducts());
  };

  return (
    <>
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">จัดการสินค้า</h1>
            <Link
            to="/admin/products/new"
            className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-indigo-700"
            >
            <FaPlus /> เพิ่มสินค้าใหม่
            </Link>
        </div>

        {status === 'loading' && (
            <div className="text-center text-gray-600">กำลังโหลดสินค้า...</div>
        )}
        {status === 'failed' && (
            <div className="text-center text-red-600">เกิดข้อผิดพลาด: {error}</div>
        )}

        {status === 'succeeded' && products.length === 0 && (
            <div className="text-center text-gray-600 mt-8">
                <p>ยังไม่มีสินค้าในระบบ</p>
            </div>
        )}

        {status === 'succeeded' && products.length > 0 && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">สินค้า</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ราคา</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">หมวดหมู่</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">สต็อก</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product: Product) => (
                    <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                        <img src={`http://localhost:3001${product.images?.[0]?.url}`} alt={product.title} className="w-10 h-10 rounded-md mr-4 object-cover" />
                        {product.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">฿{Number(product.price).toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category?.name || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.stock_quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => setSelectedProduct(product)} className="text-green-600 hover:text-green-900 mr-4">
                            <FaImages />
                        </button>
                        <Link to={`/admin/products/edit/${product.id}`} className="text-indigo-600 hover:text-indigo-900 mr-4">
                            <FaEdit />
                        </Link>
                        <button onClick={() => handleDeleteProduct(product.id)} className="text-red-600 hover:text-red-900">
                            <FaTrash />
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        )}
      </div>
      
      {selectedProduct && (
        <ImageManagementModal 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)}
            onUpdate={handleProductUpdate}
        />
      )}
    </>
  );
};

export default ProductManagementPage;