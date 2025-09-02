// src/pages/admin/CategoryManagementPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { fetchCategories, createCategory } from '../../store/categorySlice';
import { Category } from '../../types';
import { FaPlus } from 'react-icons/fa';

const CategoryManagementPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { categories, status, error } = useSelector((state: RootState) => state.categories);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchCategories());
    }
  }, [status, dispatch]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim()) {
      dispatch(createCategory({ name: newCategoryName.trim() }));
      setNewCategoryName('');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">จัดการหมวดหมู่</h1>

      {/* Form for adding a new category */}
      <form onSubmit={handleAddCategory} className="mb-8 bg-white p-6 rounded-lg shadow-md flex items-center gap-4">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="ชื่อหมวดหมู่ใหม่"
          className="flex-grow border-gray-300 rounded-md shadow-sm"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-indigo-700 disabled:bg-gray-400"
        >
          <FaPlus /> เพิ่ม
        </button>
      </form>
      
      {error && <p className="text-red-500 text-sm mb-4">{`Error: ${error}`}</p>}

      {/* Table of existing categories */}
      {status === 'loading' && <div className="text-center">กำลังโหลด...</div>}
      {status === 'succeeded' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ชื่อหมวดหมู่</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categories.map((cat: Category) => (
                <tr key={cat.id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{cat.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{cat.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CategoryManagementPage;
