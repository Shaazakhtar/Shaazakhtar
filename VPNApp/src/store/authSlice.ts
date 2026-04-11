import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SecureStorage } from '../utils/storage';
import { STORAGE_KEYS } from '../constants/config';
import { hashPassword, generateSessionToken } from '../utils/encryption';

export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: string;
  avatarUrl?: string;
  isEmailVerified: boolean;
  twoFactorEnabled: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginAttempts: number;
  isLockedOut: boolean;
  lockoutUntil: number | null;
  biometricEnabled: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  loginAttempts: 0,
  isLockedOut: false,
  lockoutUntil: null,
  biometricEnabled: false,
};

// ─────────────────────────────────────────────
// Async Thunks
// ─────────────────────────────────────────────

export const loginUser = createAsyncThunk(
  'auth/login',
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      // In production: POST to /api/auth/login
      // Simulated auth response
      await new Promise(resolve => setTimeout(resolve, 1000));

      const token = await generateSessionToken();
      const user: User = {
        id: 'user_' + Math.random().toString(36).slice(2),
        email,
        username: email.split('@')[0],
        createdAt: new Date().toISOString(),
        isEmailVerified: true,
        twoFactorEnabled: false,
      };

      await SecureStorage.set(STORAGE_KEYS.AUTH_TOKEN, token);
      await SecureStorage.setObject(STORAGE_KEYS.USER_PROFILE, user);

      return { user, token };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    { email, password, username }: { email: string; password: string; username: string },
    { rejectWithValue }
  ) => {
    try {
      // Hash password before sending to server
      const { hash, salt } = await hashPassword(password);

      // In production: POST to /api/auth/register with hash+salt
      await new Promise(resolve => setTimeout(resolve, 1500));

      const token = await generateSessionToken();
      const user: User = {
        id: 'user_' + Math.random().toString(36).slice(2),
        email,
        username,
        createdAt: new Date().toISOString(),
        isEmailVerified: false,
        twoFactorEnabled: false,
      };

      await SecureStorage.set(STORAGE_KEYS.AUTH_TOKEN, token);
      await SecureStorage.setObject(STORAGE_KEYS.USER_PROFILE, user);

      return { user, token };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Registration failed');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await SecureStorage.delete(STORAGE_KEYS.AUTH_TOKEN);
      await SecureStorage.delete(STORAGE_KEYS.USER_PROFILE);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const token = await SecureStorage.get(STORAGE_KEYS.AUTH_TOKEN);
      const user = await SecureStorage.getObject<User>(STORAGE_KEYS.USER_PROFILE);

      if (!token || !user) return null;
      return { token, user };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// ─────────────────────────────────────────────
// Slice
// ─────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
      state.biometricEnabled = action.payload;
    },
    incrementLoginAttempts: state => {
      state.loginAttempts += 1;
      if (state.loginAttempts >= 5) {
        state.isLockedOut = true;
        state.lockoutUntil = Date.now() + 5 * 60 * 1000; // 5 minutes
      }
    },
    resetLoginAttempts: state => {
      state.loginAttempts = 0;
      state.isLockedOut = false;
      state.lockoutUntil = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: builder => {
    // Login
    builder
      .addCase(loginUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.loginAttempts = 0;
        state.isLockedOut = false;
        state.lockoutUntil = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(registerUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Logout
    builder
      .addCase(logoutUser.fulfilled, state => {
        return { ...initialState };
      });

    // Restore Session
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        }
      });
  },
});

export const {
  clearError,
  setBiometricEnabled,
  incrementLoginAttempts,
  resetLoginAttempts,
  updateUser,
} = authSlice.actions;

export default authSlice.reducer;
