import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from './authSlice';
import vpnReducer from './vpnSlice';
import subscriptionReducer from './subscriptionSlice';

// ─────────────────────────────────────────────
// Persist Configuration
// ─────────────────────────────────────────────

const rootPersistConfig = {
  key: 'shieldvpn_root',
  storage: AsyncStorage,
  whitelist: ['subscription'], // Only persist subscription state
};

const authPersistConfig = {
  key: 'shieldvpn_auth',
  storage: AsyncStorage,
  whitelist: ['biometricEnabled'], // Only persist non-sensitive auth prefs
};

const vpnPersistConfig = {
  key: 'shieldvpn_vpn',
  storage: AsyncStorage,
  whitelist: ['settings', 'selectedServer'], // Persist VPN settings
};

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  vpn: persistReducer(vpnPersistConfig, vpnReducer),
  subscription: subscriptionReducer,
});

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

// ─────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: __DEV__,
});

export const persistor = persistStore(store);

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
