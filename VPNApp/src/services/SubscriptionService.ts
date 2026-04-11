/**
 * ShieldVPN - Subscription & In-App Purchase Service
 * Handles premium subscriptions via App Store and Google Play
 */

import { Platform } from 'react-native';
import { SUBSCRIPTION_PLANS, PlanId as PlanIdType } from '../constants/config';

type PlanId = 'free' | 'premium_monthly' | 'premium_annual' | 'premium_lifetime';

export interface SubscriptionStatus {
  isPremium: boolean;
  planId: PlanId;
  expiresAt: Date | null;
  isTrialActive: boolean;
  trialEndsAt: Date | null;
  autoRenew: boolean;
}

class SubscriptionServiceClass {

  /**
   * Returns available products from the App Store / Play Store
   * In production: uses expo-in-app-purchases or react-native-iap
   */
  async getAvailableProducts(): Promise<{
    id: string;
    title: string;
    description: string;
    price: string;
    localizedPrice: string;
    currency: string;
  }[]> {
    const platform = Platform.OS;

    return [
      {
        id: SUBSCRIPTION_PLANS.MONTHLY.productId[platform as 'ios' | 'android'],
        title: 'ShieldVPN Premium Monthly',
        description: '100+ servers, unlimited bandwidth, military-grade encryption',
        price: '9.99',
        localizedPrice: '$9.99/month',
        currency: 'USD',
      },
      {
        id: SUBSCRIPTION_PLANS.ANNUAL.productId[platform as 'ios' | 'android'],
        title: 'ShieldVPN Premium Annual',
        description: 'Everything in Monthly — 2 months FREE',
        price: '59.99',
        localizedPrice: '$59.99/year ($4.99/mo)',
        currency: 'USD',
      },
      {
        id: SUBSCRIPTION_PLANS.LIFETIME.productId[platform as 'ios' | 'android'],
        title: 'ShieldVPN Lifetime',
        description: 'Pay once, use forever',
        price: '149.99',
        localizedPrice: '$149.99 one-time',
        currency: 'USD',
      },
    ];
  }

  /**
   * Initiates a purchase flow
   * iOS: StoreKit 2 (modern API)
   * Android: Google Play Billing Library 6+
   */
  async purchase(productId: string): Promise<{
    success: boolean;
    transactionId?: string;
    receipt?: string;
    error?: string;
  }> {
    // In production: calls IAPManager.buySubscription(productId)
    // Then verifies the receipt server-side to prevent fraud

    console.log(`[SubscriptionService] Initiating purchase for ${productId}`);

    // Simulate purchase
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      transactionId: 'TXN_' + Math.random().toString(36).slice(2, 12).toUpperCase(),
      receipt: 'receipt_base64_data_would_be_here',
    };
  }

  /**
   * Verifies a purchase receipt server-side
   * Prevents receipt fraud / replay attacks
   */
  async verifyReceipt(receipt: string, platform: 'ios' | 'android'): Promise<{
    valid: boolean;
    planId?: PlanId;
    expiresAt?: Date;
  }> {
    // In production: POST to /api/subscription/verify
    // Server validates with Apple/Google servers and stores in DB

    console.log('[SubscriptionService] Verifying receipt...');
    return {
      valid: true,
      planId: 'premium_monthly',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
  }

  /**
   * Restores previous purchases
   * Required by App Store / Play Store guidelines
   */
  async restorePurchases(): Promise<{
    restored: boolean;
    planId?: PlanId;
    error?: string;
  }> {
    console.log('[SubscriptionService] Restoring purchases...');
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { restored: false }; // Demo: no purchases to restore
  }

  /**
   * Checks if user has an active premium subscription
   */
  isPremiumActive(expiresAt: Date | null): boolean {
    if (!expiresAt) return false;
    return expiresAt > new Date();
  }

  /**
   * Returns the plan name for a given plan ID
   */
  getPlanName(planId: PlanId): string {
    const names: Record<PlanId, string> = {
      free: 'Free',
      premium_monthly: 'Premium Monthly',
      premium_annual: 'Premium Annual',
      premium_lifetime: 'Lifetime',
    };
    return names[planId] || 'Unknown';
  }

  /**
   * Deep link to subscription management
   * iOS: App Store subscription settings
   * Android: Google Play subscription page
   */
  openSubscriptionManagement(): void {
    // iOS: Linking.openURL('https://apps.apple.com/account/subscriptions')
    // Android: Linking.openURL('https://play.google.com/store/account/subscriptions')
    console.log('[SubscriptionService] Opening subscription management...');
  }
}

export const SubscriptionService = new SubscriptionServiceClass();
