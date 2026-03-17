import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
// We will add more slices here like userSlice, skillSlice, exchangeSlice

const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

export default store;
