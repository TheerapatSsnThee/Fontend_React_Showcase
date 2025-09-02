// src/pages/admin/ImageManagementModal.tsx
import React, { useState, useRef } from 'react';
import { Product, ProductImage } from '../../types';
import api from '../../services/api';
import { FaTrash, FaUpload, FaTimes } from 'react-icons/fa';

interface ImageManagementModalProps {
  product: Product;
  onClose: () => void;
  onUpdate: (updatedProduct: Product) => void;
}

const ImageManagementModal: React.FC<ImageManagementModalProps> = ({ product, onClose, onUpdate }) => {
  const [images, setImages] = useState<ProductImage[]>(product.images);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDeleteImage = async (imageId: number) => {
    if (!window.confirm('คุณต้องการลบรูปภาพนี้ใช่หรือไม่?')) return;
    try {
      await api.delete(`/admin/products/images/${imageId}`);
      const updatedImages = images.filter((img) => img.id !== imageId);
      setImages(updatedImages);
      onUpdate({ ...product, images: updatedImages });
    } catch (error) {
      console.error('Failed to delete image:', error);
      alert('เกิดข้อผิดพลาดในการลบรูปภาพ');
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setIsUploading(true);

    try {
      const response = await api.post<ProductImage>(`/admin/products/${product.id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newImage = response.data;
      const updatedImages = [...images, newImage];
      setImages(updatedImages);
      onUpdate({ ...product, images: updatedImages });
    } catch (error) {
      console.error('Failed to upload image:', error);
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">จัดการรูปภาพสำหรับ: {product.title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <FaTimes size={24} />
          </button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mb-4 h-64 overflow-y-auto p-2 border rounded">
          {images.map((image) => (
            <div key={image.id} className="relative group">
              <img src={`http://localhost:3001${image.url}`} alt="Product" className="w-full h-32 object-cover rounded-md" />
              <button
                onClick={() => handleDeleteImage(image.id)}
                className="absolute top-1 right-1 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <FaTrash />
              </button>
            </div>
          ))}
        </div>
        <div>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-gray-400"
          >
            <FaUpload />
            {isUploading ? 'กำลังอัปโหลด...' : 'เพิ่มรูปภาพใหม่'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageManagementModal;