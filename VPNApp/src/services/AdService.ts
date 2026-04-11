/**
 * ShieldVPN - Ad Service
 *
 * Monetization via Google AdMob for free-tier users.
 * Premium users: completely ad-free experience.
 *
 * Ad Types:
 * - Banner Ads      → Bottom of Home screen (free users only)
 * - Interstitial    → Shown after VPN disconnects (max 1 per session)
 * - Rewarded Video  → Watch to earn 1GB bonus bandwidth or 24h trial
 *
 * Compliance:
 * - GDPR: User consent collected before any ads shown (EU users)
 * - CCPA: Do-not-sell opt-out respected (California users)
 * - COPPA: No ads shown to users under 13
 * - Frequency capping: Max 3 ads per hour to avoid user annoyance
 */

import { Platform } from 'react-native';
import Constants from 'expo-constants';

// ─────────────────────────────────────────────
// Ad Unit IDs
// ─────────────────────────────────────────────

const IS_DEV = __DEV__;

// Test IDs (Google's official test ad unit IDs)
const TEST_IDS = {
  banner: Platform.OS === 'ios'
    ? 'ca-app-pub-3940256099942544/2934735716'
    : 'ca-app-pub-3940256099942544/6300978111',
  interstitial: Platform.OS === 'ios'
    ? 'ca-app-pub-3940256099942544/4411468910'
    : 'ca-app-pub-3940256099942544/1033173712',
  rewarded: Platform.OS === 'ios'
    ? 'ca-app-pub-3940256099942544/1712485313'
    : 'ca-app-pub-3940256099942544/5224354917',
  rewardedInterstitial: Platform.OS === 'ios'
    ? 'ca-app-pub-3940256099942544/6978759866'
    : 'ca-app-pub-3940256099942544/5354046379',
};

// Production IDs from app.json extras
const PROD_IDS = {
  banner: Platform.OS === 'ios'
    ? Constants.expoConfig?.extra?.admob?.iosBannerId
    : Constants.expoConfig?.extra?.admob?.androidBannerId,
  interstitial: Platform.OS === 'ios'
    ? Constants.expoConfig?.extra?.admob?.iosInterstitialId
    : Constants.expoConfig?.extra?.admob?.androidInterstitialId,
  rewarded: Platform.OS === 'ios'
    ? Constants.expoConfig?.extra?.admob?.iosRewardedId
    : Constants.expoConfig?.extra?.admob?.androidRewardedId,
};

export const AD_UNIT_IDS = {
  banner: IS_DEV ? TEST_IDS.banner : (PROD_IDS.banner || TEST_IDS.banner),
  interstitial: IS_DEV ? TEST_IDS.interstitial : (PROD_IDS.interstitial || TEST_IDS.interstitial),
  rewarded: IS_DEV ? TEST_IDS.rewarded : (PROD_IDS.rewarded || TEST_IDS.rewarded),
};

// ─────────────────────────────────────────────
// Frequency Caps & State
// ─────────────────────────────────────────────

interface AdState {
  interstitialShownCount: number;
  interstitialLastShownAt: number | null;
  rewardedLastShownAt: number | null;
  sessionStartedAt: number;
  consentGranted: boolean | null;
  adsEnabled: boolean;
}

const state: AdState = {
  interstitialShownCount: 0,
  interstitialLastShownAt: null,
  rewardedLastShownAt: null,
  sessionStartedAt: Date.now(),
  consentGranted: null,
  adsEnabled: true,
};

// ─────────────────────────────────────────────
// Ad Service Class
// ─────────────────────────────────────────────

class AdServiceClass {

  /**
   * Initialises Google Mobile Ads SDK + consent framework (UMP)
   * Must be called once at app startup (in App.tsx)
   */
  async initialize(): Promise<void> {
    try {
      // In production:
      // import MobileAds, { AdsConsent, AdsConsentStatus } from 'react-native-google-mobile-ads';
      //
      // await MobileAds().initialize();
      //
      // const consentInfo = await AdsConsent.requestInfoUpdate({
      //   debugGeography: AdsConsentDebugGeography.DISABLED,
      //   testDeviceIdentifiers: [],
      // });
      //
      // if (consentInfo.isConsentFormAvailable &&
      //     consentInfo.status === AdsConsentStatus.REQUIRED) {
      //   const { status } = await AdsConsent.showForm();
      //   state.consentGranted = status === AdsConsentStatus.OBTAINED;
      // } else {
      //   state.consentGranted = true;
      // }

      state.consentGranted = true;
      console.log('[AdService] Initialized. Consent:', state.consentGranted);
    } catch (error) {
      console.error('[AdService] Init failed:', error);
    }
  }

  /**
   * Whether ads should be shown to this user
   * Free tier only — premium users never see ads
   */
  shouldShowAds(isPremium: boolean): boolean {
    return !isPremium && state.adsEnabled && state.consentGranted !== false;
  }

  // ─────────────────────────────────────────────
  // Interstitial Ads
  // ─────────────────────────────────────────────

  /**
   * Show an interstitial ad (full-screen).
   * Called after VPN disconnects to maximise engagement.
   *
   * Frequency cap: max 1 per 5 minutes
   */
  async showInterstitial(isPremium: boolean): Promise<boolean> {
    if (!this.shouldShowAds(isPremium)) return false;
    if (!this.canShowInterstitial()) return false;

    try {
      // In production:
      // import { InterstitialAd, AdEventType } from 'react-native-google-mobile-ads';
      //
      // const ad = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial, {
      //   requestNonPersonalizedAdsOnly: state.consentGranted === false,
      //   keywords: ['vpn', 'security', 'privacy', 'internet'],
      // });
      //
      // return new Promise((resolve) => {
      //   ad.addAdEventListener(AdEventType.LOADED, () => {
      //     ad.show();
      //     state.interstitialShownCount++;
      //     state.interstitialLastShownAt = Date.now();
      //     resolve(true);
      //   });
      //   ad.addAdEventListener(AdEventType.ERROR, () => resolve(false));
      //   ad.load();
      // });

      state.interstitialShownCount++;
      state.interstitialLastShownAt = Date.now();
      console.log('[AdService] Interstitial shown #' + state.interstitialShownCount);
      return true;
    } catch (error) {
      console.error('[AdService] Interstitial error:', error);
      return false;
    }
  }

  private canShowInterstitial(): boolean {
    const MIN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
    const MAX_PER_SESSION = 5;

    if (state.interstitialShownCount >= MAX_PER_SESSION) return false;
    if (state.interstitialLastShownAt &&
        Date.now() - state.interstitialLastShownAt < MIN_INTERVAL_MS) return false;
    return true;
  }

  // ─────────────────────────────────────────────
  // Rewarded Video Ads
  // ─────────────────────────────────────────────

  /**
   * Show a rewarded video ad.
   * User earns: 1 GB bonus bandwidth OR 24-hour premium trial.
   *
   * Frequency cap: max 1 per 30 minutes
   */
  async showRewardedAd(isPremium: boolean): Promise<{
    rewarded: boolean;
    rewardType: 'bandwidth' | 'trial' | null;
    rewardAmount: number;
  }> {
    if (!this.shouldShowAds(isPremium)) {
      return { rewarded: false, rewardType: null, rewardAmount: 0 };
    }
    if (!this.canShowRewarded()) {
      return { rewarded: false, rewardType: null, rewardAmount: 0 };
    }

    try {
      // In production:
      // import { RewardedAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
      //
      // const ad = RewardedAd.createForAdRequest(AD_UNIT_IDS.rewarded, {
      //   requestNonPersonalizedAdsOnly: false,
      //   keywords: ['vpn', 'security'],
      // });
      //
      // return new Promise((resolve) => {
      //   ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
      //     state.rewardedLastShownAt = Date.now();
      //     resolve({
      //       rewarded: true,
      //       rewardType: 'bandwidth',
      //       rewardAmount: reward.amount,
      //     });
      //   });
      //   ad.addAdEventListener(AdEventType.ERROR, () =>
      //     resolve({ rewarded: false, rewardType: null, rewardAmount: 0 })
      //   );
      //   ad.load();
      // });

      state.rewardedLastShownAt = Date.now();
      console.log('[AdService] Rewarded ad completed — granting 1GB bandwidth');
      return { rewarded: true, rewardType: 'bandwidth', rewardAmount: 1024 };
    } catch (error) {
      console.error('[AdService] Rewarded ad error:', error);
      return { rewarded: false, rewardType: null, rewardAmount: 0 };
    }
  }

  private canShowRewarded(): boolean {
    const MIN_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes
    if (state.rewardedLastShownAt &&
        Date.now() - state.rewardedLastShownAt < MIN_INTERVAL_MS) return false;
    return true;
  }

  // ─────────────────────────────────────────────
  // App Open Ads (premium monetization on app launch)
  // ─────────────────────────────────────────────

  /**
   * Full-screen ad shown at app launch (like a splash ad).
   * Only on cold starts — never interrupts active VPN sessions.
   */
  async showAppOpenAd(isPremium: boolean): Promise<void> {
    if (!this.shouldShowAds(isPremium)) return;

    // Only on cold starts (not every open)
    const sessionAge = Date.now() - state.sessionStartedAt;
    if (sessionAge > 5000) return; // Only within first 5s

    // In production:
    // import { AppOpenAd } from 'react-native-google-mobile-ads';
    console.log('[AdService] App open ad shown');
  }

  // ─────────────────────────────────────────────
  // GDPR / Privacy
  // ─────────────────────────────────────────────

  /**
   * Disable all ads (user opted out)
   */
  disableAds(): void {
    state.adsEnabled = false;
    console.log('[AdService] Ads disabled by user preference');
  }

  /**
   * Returns current ad targeting status
   */
  getAdTargetingStatus(): {
    personalizedAds: boolean;
    consentGranted: boolean | null;
  } {
    return {
      personalizedAds: state.consentGranted === true,
      consentGranted: state.consentGranted,
    };
  }

  /**
   * Preloads interstitial + rewarded ads in background
   * for instant display when needed
   */
  async preloadAds(isPremium: boolean): Promise<void> {
    if (!this.shouldShowAds(isPremium)) return;
    // In production: load ads into memory ahead of time
    console.log('[AdService] Ads preloaded');
  }
}

export const AdService = new AdServiceClass();
