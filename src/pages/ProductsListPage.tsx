// src/pages/ProductsListPage.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../store/store';
import { fetchProducts } from '../store/productSlice';
import { fetchCategories } from '../store/categorySlice';
import ProductCard from '../components/ProductCard';
import { Product, Category } from '../types';

const ProductsListPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products, status: productStatus, error: productError } = useSelector((state: RootState) => state.products);
  const { categories, status: categoryStatus, error: categoryError } = useSelector((state: RootState) => state.categories);
  
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 100000;
    const highestPrice = Math.max(...products.map(p => Number(p.price)));
    return Math.ceil(highestPrice / 1000) * 1000;
  }, [products]);

  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sort') || 'newest');
  const [priceRange, setPriceRange] = useState(Number(searchParams.get('price')) || maxPrice);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    setPriceRange(Number(searchParams.get('price')) || maxPrice);
  }, [maxPrice, searchParams]);

  useEffect(() => {
    if (productStatus === 'idle') {
      dispatch(fetchProducts());
    }
    if (categoryStatus === 'idle') {
      dispatch(fetchCategories());
    }
  }, [productStatus, categoryStatus, dispatch]);

  const updateSearchParams = (key: string, value: string | number) => {
    const newSearchParams = new URLSearchParams(searchParams);
    if (String(value)) {
      newSearchParams.set(key, String(value));
    } else {
      newSearchParams.delete(key);
    }
    setSearchParams(newSearchParams);
  };
  
  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
    setSortOrder(searchParams.get('sort') || 'newest');
    setPriceRange(Number(searchParams.get('price')) || maxPrice);
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams, maxPrice]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    
    filtered = filtered.filter(p => Number(p.price) <= priceRange);

    if (selectedCategory) {
      filtered = filtered.filter(p => p.category.name === selectedCategory);
    }

    return filtered.sort((a, b) => {
      switch (sortOrder) {
        case 'price-asc': return Number(a.price) - Number(b.price);
        case 'price-desc': return Number(b.price) - Number(a.price);
        case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });
  }, [products, searchTerm, sortOrder, priceRange, selectedCategory]);

  return (
    <div className="flex flex-col lg:flex-row gap-8 py-8">
      <aside className="w-full lg:w-1/4">
        <div className="sticky top-24 p-6 bg-white rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Filters</h3>
          
          <div className="mb-6">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              id="search"
              placeholder="Search products..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              value={searchTerm}
              onChange={e => updateSearchParams('search', e.target.value)}
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <input
              type="range"
              id="price"
              min="0"
              max={maxPrice}
              step="100"
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              value={priceRange}
              onChange={e => updateSearchParams('price', Number(e.target.value))}
            />
            <div className="text-center text-gray-600 mt-2">Up to ฿{priceRange.toLocaleString()}</div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
            {categoryStatus === 'loading' && <p>Loading categories...</p>}
            {categoryStatus === 'failed' && <p>Error: {categoryError}</p>}
            {categoryStatus === 'succeeded' && (
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                value={selectedCategory}
                onChange={e => updateSearchParams('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat: Category) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            )}
          </div>
        </div>
      </aside>

      <main className="w-full lg:w-3/4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <select
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            value={sortOrder}
            onChange={e => updateSearchParams('sort', e.target.value)}
          >
            <option value="newest">Newest to Oldest</option>
            <option value="oldest">Oldest to Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {productStatus === 'loading' && (
          <div className="text-center text-gray-600">กำลังโหลดสินค้า...</div>
        )}
        {productStatus === 'failed' && (
          <div className="text-center text-red-600">เกิดข้อผิดพลาด: {productError}</div>
        )}

        {productStatus === 'succeeded' && filteredAndSortedProducts.length === 0 && (
          <div className="text-center text-gray-600">ไม่พบสินค้าที่ตรงตามเงื่อนไข</div>
        )}

        {productStatus === 'succeeded' && filteredAndSortedProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAndSortedProducts.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductsListPage;