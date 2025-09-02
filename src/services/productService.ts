import api from './api';

// Interface สำหรับข้อมูล Product
interface Product {
  id: number;
  title: string;
  price: number;
  category: {
    name: string;
  };
}

// ฟังก์ชันดึงสินค้าทั้งหมด
export const getProducts = () => {
  return api.get<Product[]>('/products');
};

// ฟังก์ชันดึงสินค้าชิ้นเดียวด้วย ID
export const getProductById = (id: string | number) => {
  return api.get<Product>(`/products/${id}`);
};