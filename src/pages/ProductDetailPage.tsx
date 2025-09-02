import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchProductById } from '../store/productSlice';
import { updateCartItem } from '../store/cartSlice';
import { FaShoppingCart } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();

  const { productDetail, status, error } = useSelector((state: RootState) => state.products);
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState<string | undefined>(undefined);
  const [selectedVariantId, setSelectedVariantId] = useState<number | undefined>(undefined);

  const availableStock = useMemo(() => {
    if (!productDetail) return 0;
    if (selectedVariantId) {
      const variant = productDetail.variants.find(v => v.id === selectedVariantId);
      return variant ? variant.stock_quantity : 0;
    }
    return productDetail.stock_quantity;
  }, [productDetail, selectedVariantId]);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(Number(id)));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (productDetail?.images && productDetail.images.length > 0) {
      setMainImage(`http://localhost:3001${productDetail.images[0].url}`);
    }
    if (productDetail?.variants && productDetail.variants.length > 0) {
      setSelectedVariantId(productDetail.variants[0].id);
    }
  }, [productDetail]);

  const handleAddToCart = () => {
    if (productDetail) {
      if (quantity > availableStock) {
        toast.error('ขออภัยค่ะ สินค้ามีจำนวนไม่เพียงพอ');
        return;
      }
      if (productDetail.variants.length > 0 && !selectedVariantId) {
        toast.warn('กรุณาเลือกตัวเลือกสินค้า (เช่น สี, ขนาด)');
        return;
      }
      dispatch(updateCartItem({
        productId: productDetail.id,
        variantId: selectedVariantId,
        quantity,
      }));
      toast.success(`${productDetail.title} (จำนวน ${quantity} ชิ้น) ถูกเพิ่มลงในตะกร้าแล้ว`);
    }
  };

  if (status === 'loading') return <div className="text-center py-20">กำลังโหลดข้อมูลสินค้า...</div>;
  if (error) return <div className="text-center py-20 text-red-500">เกิดข้อผิดพลาด: {error}</div>;
  if (!productDetail) return <div className="text-center py-20">ไม่พบข้อมูลสินค้า</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image Gallery */}
        <div>
          <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200 mb-4 shadow-lg">
            <img
              src={mainImage || 'https://via.placeholder.com/600x600.png?text=No+Image'}
              alt={productDetail.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto p-1">
            {productDetail.images.map((image) => (
              <button
                key={image.id}
                onClick={() => setMainImage(`http://localhost:3001${image.url}`)}
                className={`flex-shrink-0 w-24 h-24 rounded-md overflow-hidden border-2 transition-all duration-200 ${mainImage === `http://localhost:3001${image.url}` ? 'border-indigo-500 scale-105' : 'border-transparent'}`}
              >
                <img
                  src={`http://localhost:3001${image.url}`}
                  alt={`Thumbnail ${image.id}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          <span className="text-indigo-600 font-semibold">{productDetail.category.name}</span>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-1 mb-3">{productDetail.title}</h1>
          <p className="text-2xl lg:text-3xl text-gray-800 font-semibold mb-4">
            ฿{Number(productDetail.price).toFixed(2)}
          </p>
          <div className="prose max-w-none text-gray-600 mb-6">
            <p>{productDetail.description}</p>
          </div>

          {/* Variants Selection */}
          {productDetail.variants && productDetail.variants.length > 0 && (
            <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-900 mb-2">{productDetail.variants[0].name}</h3>
                <div className="flex flex-wrap gap-2">
                    {productDetail.variants.map((variant) => (
                        <button key={variant.id} onClick={() => setSelectedVariantId(variant.id)}
                            className={`px-4 py-2 border rounded-md transition-colors ${selectedVariantId === variant.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300'}`}>
                            {variant.value}
                        </button>
                    ))}
                </div>
            </div>
          )}
          
          <div className="flex items-center gap-4 mb-2">
            <label htmlFor="quantity" className="font-medium text-gray-700">จำนวน:</label>
            <input
              type="number"
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              min="1"
              max={availableStock}
              className="w-20 p-2 border-gray-300 rounded-md text-center focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <p className="text-sm text-gray-500 mb-6">
            {availableStock > 0 ? `${availableStock} ชิ้นในสต็อก` : 'สินค้าหมด'}
          </p>

          <button
            onClick={handleAddToCart}
            disabled={availableStock === 0 || quantity > availableStock}
            className="w-full bg-indigo-600 text-white py-3 px-6 rounded-md text-lg font-semibold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors shadow-md disabled:bg-gray-400"
          >
            <FaShoppingCart />
            {availableStock > 0 ? 'เพิ่มลงตะกร้า' : 'สินค้าหมด'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;