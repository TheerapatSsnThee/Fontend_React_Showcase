// src/pages/admin/ProductEditPage.tsx
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store/store';
import { fetchProductById } from '../../store/productSlice';
import { updateAdminProduct } from '../../store/adminSlice';
import { fetchCategories } from '../../store/categorySlice';
import { Category, UpdateProductDto } from '../../types';

const ProductEditPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { productDetail, status: productStatus } = useSelector((state: RootState) => state.products);
  const { categories, status: categoryStatus } = useSelector((state: RootState) => state.categories);
  const { status: updateStatus, error } = useSelector((state: RootState) => state.admin);

  const [formData, setFormData] = useState<UpdateProductDto>({});

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(Number(productId)));
    }
    if (categoryStatus === 'idle') {
      dispatch(fetchCategories());
    }
  }, [productId, categoryStatus, dispatch]);

  useEffect(() => {
    if (productDetail) {
      setFormData({
        title: productDetail.title,
        description: productDetail.description,
        price: Number(productDetail.price),
        category_id: productDetail.category_id,
        stock_quantity: productDetail.stock_quantity,
      });
    }
  }, [productDetail]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;
    
    // Convert numeric fields from string back to number
    const dataToSubmit: UpdateProductDto = {
        ...formData,
        price: Number(formData.price),
        category_id: Number(formData.category_id),
        stock_quantity: Number(formData.stock_quantity)
    };

    const result = await dispatch(updateAdminProduct({ id: Number(productId), data: dataToSubmit }));
    if (updateAdminProduct.fulfilled.match(result)) {
      alert('แก้ไขสินค้าสำเร็จ!');
      navigate('/admin/products');
    }
  };

  if (productStatus === 'loading') return <div className="p-8 text-center">กำลังโหลดข้อมูลสินค้า...</div>;
  if (!productDetail) return <div className="p-8 text-center">ไม่พบข้อมูลสินค้า</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">แก้ไขสินค้า</h1>
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">ชื่อสินค้า</label>
          <input type="text" name="title" value={formData.title || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">รายละเอียด</label>
          <textarea name="description" value={formData.description || ''} onChange={handleChange} rows={4} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">ราคา</label>
            <input type="number" name="price" value={formData.price || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">จำนวนในสต็อก (รวม)</label>
            <input type="number" name="stock_quantity" value={formData.stock_quantity || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">หมวดหมู่</label>
          <select name="category_id" value={formData.category_id || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
            <option value="" disabled>เลือกหมวดหมู่</option>
            {categories.map((cat: Category) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        
        {error && <p className="text-red-500 text-sm text-center">{`เกิดข้อผิดพลาด: ${error}`}</p>}

        <div className="flex gap-4">
            <button type="button" onClick={() => navigate('/admin/products')} className="w-full bg-gray-200 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-300 font-semibold">
                ยกเลิก
            </button>
            <button type="submit" disabled={updateStatus === 'loading'} className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 font-semibold">
                {updateStatus === 'loading' ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
            </button>
        </div>
      </form>
    </div>
  );
};

export default ProductEditPage;