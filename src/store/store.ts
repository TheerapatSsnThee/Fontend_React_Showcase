// src/store/store.ts
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import productReducer from './productSlice';
import cartReducer from './cartSlice';
import categoryReducer from './categorySlice';
import adminReducer from './adminSlice';
import orderReducer from './orderSlice';
import userReducer from './userSlice';
import promotionReducer from './promotionSlice'; // 🛠️ Import promotionSlice

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    categories: categoryReducer,
    admin: adminReducer,
    adminOrders: orderReducer,
    adminUsers: userReducer,
    adminPromotions: promotionReducer, // 🛠️ เพิ่ม promotionReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;