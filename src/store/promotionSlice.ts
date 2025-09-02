// src/store/promotionSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { Promotion } from '../types';
import { AxiosError } from 'axios';

interface AdminPromotionState {
  promotions: Promotion[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AdminPromotionState = {
  promotions: [],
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

export const fetchAdminPromotions = createAsyncThunk<Promotion[], void, { rejectValue: string }>(
  'admin/fetchAdminPromotions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/promotions');
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while fetching promotions.');
    }
  }
);

// 🛠️ Async Thunk สำหรับลบโปรโมชั่น
export const deletePromotion = createAsyncThunk<number, number, { rejectValue: string }>(
  'admin/deletePromotion',
  async (promotionId, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/promotions/${promotionId}`);
      return promotionId; // ส่ง ID ที่ถูกลบกลับไป
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('Failed to delete promotion.');
    }
  }
);

const promotionSlice = createSlice({
  name: 'adminPromotions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminPromotions.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAdminPromotions.fulfilled, (state, action: PayloadAction<Promotion[]>) => {
        state.status = 'succeeded';
        state.promotions = action.payload;
      })
      .addCase(fetchAdminPromotions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // 🛠️ กรณีลบโปรโมชั่น
      .addCase(deletePromotion.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(deletePromotion.fulfilled, (state, action: PayloadAction<number>) => {
        state.status = 'succeeded';
        state.promotions = state.promotions.filter(promo => promo.id !== action.payload);
      })
      .addCase(deletePromotion.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export default promotionSlice.reducer;