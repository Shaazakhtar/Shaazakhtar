import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SUBSCRIPTION_PLANS } from '../constants/config';

export type PlanId = 'free' | 'premium_monthly' | 'premium_annual' | 'premium_lifetime';

export interface SubscriptionState {
  currentPlan: PlanId;
  isActive: boolean;
  expiresAt: string | null;
  startedAt: string | null;
  autoRenew: boolean;
  isLoading: boolean;
  error: string | null;
  purchaseHistory: Purchase[];
  trialUsed: boolean;
  trialEndsAt: string | null;
}

export interface Purchase {
  id: string;
  planId: PlanId;
  amount: number;
  currency: string;
  purchasedAt: string;
  platform: 'ios' | 'android';
  transactionId: string;
}

const initialState: SubscriptionState = {
  currentPlan: 'free',
  isActive: false,
  expiresAt: null,
  startedAt: null,
  autoRenew: true,
  isLoading: false,
  error: null,
  purchaseHistory: [],
  trialUsed: false,
  trialEndsAt: null,
};

// ─────────────────────────────────────────────
// Async Thunks
// ─────────────────────────────────────────────

export const purchaseSubscription = createAsyncThunk(
  'subscription/purchase',
  async (
    { planId, platform }: { planId: PlanId; platform: 'ios' | 'android' },
    { rejectWithValue }
  ) => {
    try {
      // In production: integrate with expo-in-app-purchases
      // iOS: StoreKit / App Store Connect
      // Android: Google Play Billing Library

      await new Promise(resolve => setTimeout(resolve, 2000));

      const plan = Object.values(SUBSCRIPTION_PLANS).find(p => p.id === planId);
      if (!plan) throw new Error('Invalid plan');

      const now = new Date();
      let expiresAt: Date;

      if (planId === 'premium_monthly') {
        expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      } else if (planId === 'premium_annual') {
        expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      } else {
        expiresAt = new Date('2099-12-31');
      }

      const purchase: Purchase = {
        id: 'purchase_' + Math.random().toString(36).slice(2),
        planId,
        amount: 'price' in plan ? plan.price : 0,
        currency: plan.currency,
        purchasedAt: now.toISOString(),
        platform,
        transactionId: 'txn_' + Math.random().toString(36).slice(2, 12).toUpperCase(),
      };

      return {
        planId,
        purchase,
        expiresAt: expiresAt.toISOString(),
        startedAt: now.toISOString(),
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Purchase failed');
    }
  }
);

export const restorePurchases = createAsyncThunk(
  'subscription/restore',
  async (_, { rejectWithValue }) => {
    try {
      // In production: calls StoreKit/Google Play to restore purchases
      await new Promise(resolve => setTimeout(resolve, 1500));
      return null; // No purchases to restore (demo)
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const cancelSubscription = createAsyncThunk(
  'subscription/cancel',
  async (_, { rejectWithValue }) => {
    try {
      // In production: directs user to App Store / Play Store subscription settings
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const startFreeTrial = createAsyncThunk(
  'subscription/freeTrial',
  async (_, { rejectWithValue }) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const now = new Date();
      const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return { trialEndsAt: trialEndsAt.toISOString() };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// ─────────────────────────────────────────────
// Slice
// ─────────────────────────────────────────────

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    setAutoRenew: (state, action: PayloadAction<boolean>) => {
      state.autoRenew = action.payload;
    },
  },
  extraReducers: builder => {
    // Purchase
    builder
      .addCase(purchaseSubscription.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(purchaseSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPlan = action.payload.planId;
        state.isActive = true;
        state.expiresAt = action.payload.expiresAt;
        state.startedAt = action.payload.startedAt;
        state.purchaseHistory.unshift(action.payload.purchase);
      })
      .addCase(purchaseSubscription.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Restore Purchases
    builder
      .addCase(restorePurchases.pending, state => {
        state.isLoading = true;
      })
      .addCase(restorePurchases.fulfilled, state => {
        state.isLoading = false;
      })
      .addCase(restorePurchases.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Cancel
    builder
      .addCase(cancelSubscription.fulfilled, state => {
        state.autoRenew = false;
      });

    // Free Trial
    builder
      .addCase(startFreeTrial.fulfilled, (state, action) => {
        state.currentPlan = 'premium_monthly';
        state.isActive = true;
        state.trialUsed = true;
        state.trialEndsAt = action.payload.trialEndsAt;
        state.expiresAt = action.payload.trialEndsAt;
      });
  },
});

export const { clearError, setAutoRenew } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;
