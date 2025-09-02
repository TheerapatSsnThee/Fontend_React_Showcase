// src/store/orderSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { Order, OrderStatus } from '../types';
import { AxiosError } from 'axios';

interface AdminOrderState {
  orders: Order[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AdminOrderState = {
  orders: [],
  status: 'idle',
  error: null,
};

// 🛠️ Type Guard เพื่อตรวจสอบว่าเป็น AxiosError
function isAxiosError(error: unknown): error is AxiosError {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}

// 🛠️ Type Guard เพื่อตรวจสอบว่าข้อมูลมี property 'message'
interface ApiError {
  message: string;
}

function isApiError(data: unknown): data is ApiError {
  return typeof data === 'object' && data !== null && 'message' in data && typeof (data as ApiError).message === 'string';
}

// 🛠️ Async Thunk สำหรับดึงคำสั่งซื้อทั้งหมด (สำหรับ Admin)
export const fetchAdminOrders = createAsyncThunk<Order[], void, { rejectValue: string }>(
  'admin/fetchAdminOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/orders');
      return response.data.data; // 🛠️ Backend ส่งข้อมูลในรูปแบบ { data: [...], ... }
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while fetching orders.');
    }
  }
);

// 🛠️ Async Thunk สำหรับอัปเดตสถานะคำสั่งซื้อ
export const updateOrderStatus = createAsyncThunk<Order, { orderId: number; status: OrderStatus }, { rejectValue: string }>(
  'admin/updateOrderStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/orders/${orderId}/status`, { status });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while updating order status.');
    }
  }
);

const orderSlice = createSlice({
  name: 'adminOrders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // กรณี Fetch คำสั่งซื้อทั้งหมด
      .addCase(fetchAdminOrders.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action: PayloadAction<Order[]>) => {
        state.status = 'succeeded';
        state.orders = action.payload;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // กรณีอัปเดตสถานะ
      .addCase(updateOrderStatus.fulfilled, (state, action: PayloadAction<Order>) => {
        const index = state.orders.findIndex(order => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload; // 🛠️ อัปเดตข้อมูลคำสั่งซื้อใน state
        }
      });
  },
});

export default orderSlice.reducer;