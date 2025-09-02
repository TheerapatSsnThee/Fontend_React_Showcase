// src/store/productSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { Product } from '../types';
import { AxiosError } from 'axios';

// Type Guards
function isAxiosError(error: unknown): error is AxiosError {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}
interface ApiError {
  message: string;
}
function isApiError(data: unknown): data is ApiError {
  return typeof data === 'object' && data !== null && 'message' in data && typeof (data as ApiError).message === 'string';
}

// ProductState Interface
interface ProductState {
  products: Product[];
  productDetail: Product | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  productDetail: null,
  status: 'idle',
  error: null,
};

// Async Thunks
export const fetchProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/products');
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while fetching products.');
    }
  }
);

// 🔥 โค้ดที่เพิ่มเข้ามาเพื่อแก้ปัญหา Error
export const fetchProductById = createAsyncThunk<Product, number, { rejectValue: string }>(
  'products/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/products/${productId}`);
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue(`An unexpected error occurred while fetching product ID ${productId}.`);
    }
  }
);

export const createProduct = createAsyncThunk<Product, FormData, { rejectValue: string }>(
  'admin/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/products', productData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('Failed to create product.');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch All Products
      .addCase(fetchProducts.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
        state.status = 'succeeded';
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // Fetch Product By ID
      .addCase(fetchProductById.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchProductById.fulfilled, (state, action: PayloadAction<Product>) => {
        state.status = 'succeeded';
        state.productDetail = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(createProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        state.status = 'succeeded';
        state.products.push(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export default productSlice.reducer;