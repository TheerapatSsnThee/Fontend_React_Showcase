// src/store/cartSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { Product } from '../types';
import type { AppDispatch, RootState } from './store';

// Interface for items coming from the backend cart
export interface CartItemFromApi {
  product_id: number;
  variant_id: number | null;
  quantity: number;
}

// Interface for items displayed in the UI (with full product details)
export interface CartItemDisplay {
  product: Product;
  variantId: number | null;
  quantity: number;
}

interface CartState {
  items: CartItemDisplay[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: CartState = {
  items: [],
  status: 'idle',
  error: null,
};

// Thunk to fetch cart contents from the backend
export const fetchCart = createAsyncThunk<CartItemDisplay[], void, { rejectValue: string }>(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<CartItemFromApi[]>('/cart');
      const itemsFromApi = response.data;
      
      if (itemsFromApi.length === 0) {
        return [];
      }
      
      const productPromises = itemsFromApi.map(item => api.get<Product>(`/products/${item.product_id}`));
      const productResponses = await Promise.all(productPromises);
      const productsById = Object.fromEntries(productResponses.map(res => [res.data.id, res.data]));

      const displayItems: CartItemDisplay[] = itemsFromApi.map(item => ({
        product: productsById[item.product_id],
        variantId: item.variant_id,
        quantity: item.quantity,
      }));
      
      return displayItems;
    } catch (error) {
      return rejectWithValue('Failed to fetch cart.');
    }
  }
);

// Thunk to add/update an item in the backend cart
export const updateCartItem = createAsyncThunk<void, { productId: number; variantId?: number; quantity: number }, { dispatch: AppDispatch }>(
  'cart/updateCartItem',
  async (item, { dispatch }) => {
    await api.post('/cart/items', {
      product_id: item.productId,
      variant_id: item.variantId,
      quantity: item.quantity,
    });
    dispatch(fetchCart());
  }
);

// --- เพิ่มส่วนนี้ ---
// Thunk to remove an item from the backend cart
export const removeItemFromCart = createAsyncThunk<void, { productId: number; variantId?: number }, { dispatch: AppDispatch }>(
    'cart/removeItemFromCart',
    async ({ productId, variantId }, { dispatch }) => {
        const itemKey = `${productId}:${variantId || 0}`;
        await api.delete(`/cart/items/${itemKey}`);
        dispatch(fetchCart());
    }
);

// Thunk to clear the entire cart from the backend
export const clearCartApi = createAsyncThunk<void, void, { dispatch: AppDispatch }>(
    'cart/clearCartApi',
    async (_, { dispatch }) => {
        await api.delete('/cart');
        dispatch(fetchCart());
    }
);
// --- สิ้นสุดส่วนที่เพิ่ม ---


const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Used to clear the cart on the frontend instantly after a successful checkout
    clearCartLocal: (state) => {
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCart.fulfilled, (state, action: PayloadAction<CartItemDisplay[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;