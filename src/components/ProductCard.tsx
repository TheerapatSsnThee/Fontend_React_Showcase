import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Product } from '../types';
import { updateCartItem } from '../store/cartSlice';
import { AppDispatch } from '../store/store';
import { toast } from 'react-toastify';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const dispatch = useDispatch<AppDispatch>();
  
  const imageUrl = product.images && product.images.length > 0 
    ? `http://localhost:3001${product.images[0].url}` 
    : 'https://via.placeholder.com/400x300.png?text=No+Image';

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    dispatch(updateCartItem({ productId: product.id, quantity: 1 }));
    toast.success(`'${product.title}' ถูกเพิ่มลงในตะกร้าแล้ว`);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-lg">
      <Link to={`/products/${product.id}`} className="flex flex-col h-full">
        <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-t-lg bg-gray-200 xl:aspect-h-8 xl:aspect-w-7">
          <img
            src={imageUrl}
            alt={product.title}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        
        <div className="p-4 flex flex-col items-center text-center flex-grow">
          <h3 className="text-sm font-medium text-gray-900 min-h-[40px] line-clamp-2">
            {product.title}
          </h3>
          <p className="mt-1 text-lg font-semibold text-gray-700">
            {Number(product.price).toFixed(2)} THB
          </p>
        </div>

        <div className="p-4 pt-0 mt-auto">
          <button
            onClick={handleAddToCartClick}
            className="w-full rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors duration-200"
          >
            เพิ่มลงตะกร้า
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;