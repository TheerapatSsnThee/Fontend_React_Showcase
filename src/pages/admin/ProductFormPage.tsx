import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store/store';
import { createProduct } from '../../store/productSlice';
import { fetchCategories } from '../../store/categorySlice';
import { Category } from '../../types';
import { FaPlus, FaTrash } from 'react-icons/fa';

interface Variant {
  name: string;
  value: string;
  stock_quantity: number;
}

const ProductFormPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { categories, status: categoryStatus } = useSelector((state: RootState) => state.categories);
  const { status, error } = useSelector((state: RootState) => state.products);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [images, setImages] = useState<FileList | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);

  useEffect(() => {
    if (categoryStatus === 'idle') {
      dispatch(fetchCategories());
    }
  }, [categoryStatus, dispatch]);

  const handleAddVariant = () => {
    setVariants([...variants, { name: '', value: '', stock_quantity: 0 }]);
  };

  const handleRemoveVariant = (index: number) => {
    const newVariants = variants.filter((_, i) => i !== index);
    setVariants(newVariants);
  };

  const handleVariantChange = (index: number, field: keyof Variant, value: string | number) => {
    const newVariants = [...variants];
    (newVariants[index] as any)[field] = value;
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!images || categoryId === '') {
      return alert('กรุณากรอกข้อมูลให้ครบถ้วนและเลือกรูปภาพ');
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', String(price));
    formData.append('stock_quantity', String(stock));
    formData.append('category_id', String(categoryId));
    formData.append('variants', JSON.stringify(variants));

    for (let i = 0; i < images.length; i++) {
      formData.append('images', images[i]);
    }
    
    const result = await dispatch(createProduct(formData));
    if (createProduct.fulfilled.match(result)) {
        alert('เพิ่มสินค้าสำเร็จ!');
        navigate('/admin/products');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">เพิ่มสินค้าใหม่</h1>
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
        
        {/* Product Details */}
        <div>
          <label className="block text-sm font-medium text-gray-700">ชื่อสินค้า</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">รายละเอียด</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">ราคา</label>
            <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">จำนวนในสต็อก (รวม)</label>
            <input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">หมวดหมู่</label>
          <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
            <option value="" disabled>เลือกหมวดหมู่</option>
            {categories.map((cat: Category) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">รูปภาพ (เลือกได้หลายรูป)</label>
          <input type="file" multiple onChange={(e) => setImages(e.target.files)} className="mt-1 block w-full" accept="image/*" required />
        </div>

        {/* Variants Section */}
        <div className="border-t pt-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">ตัวเลือกสินค้า (เช่น สี, ขนาด)</h2>
                <button type="button" onClick={handleAddVariant} className="flex items-center gap-2 bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300">
                    <FaPlus size={12} /> เพิ่มตัวเลือก
                </button>
            </div>
            <div className="space-y-4">
                {variants.map((variant, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-center p-4 bg-gray-50 rounded-md">
                        <div className="col-span-4">
                            <label className="block text-xs font-medium text-gray-600">ชื่อ (เช่น สี)</label>
                            <input type="text" value={variant.name} onChange={(e) => handleVariantChange(index, 'name', e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" placeholder="เช่น สี" />
                        </div>
                        <div className="col-span-4">
                            <label className="block text-xs font-medium text-gray-600">ค่า (เช่น แดง)</label>
                            <input type="text" value={variant.value} onChange={(e) => handleVariantChange(index, 'value', e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" placeholder="เช่น แดง"/>
                        </div>
                        <div className="col-span-3">
                            <label className="block text-xs font-medium text-gray-600">จำนวน</label>
                            <input type="number" value={variant.stock_quantity} onChange={(e) => handleVariantChange(index, 'stock_quantity', Number(e.target.value))} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                        </div>
                        <div className="col-span-1 flex items-end">
                            <button type="button" onClick={() => handleRemoveVariant(index)} className="text-red-500 hover:text-red-700 p-2">
                                <FaTrash />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        
        {error && <p className="text-red-500 text-sm text-center">{`เกิดข้อผิดพลาด: ${error}`}</p>}

        <button type="submit" disabled={status === 'loading'} className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 font-semibold">
          {status === 'loading' ? 'กำลังบันทึก...' : 'บันทึกสินค้า'}
        </button>
      </form>
    </div>
  );
};

export default ProductFormPage;