/**
 * ShieldVPN - Ad Banner Component
 *
 * Shows a Google AdMob banner at the bottom of the screen.
 * Only displayed for free-tier users — invisible to premium users.
 *
 * Ad size: BANNER (320×50) on phones, LEADERBOARD (728×90) on tablets
 * Position: Fixed at the bottom of content area (above tab bar)
 *
 * In production: replace the simulated UI with:
 *   import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { AD_UNIT_IDS } from '../services/AdService';
import { useAppSelector } from '../hooks/useAppDispatch';

const { width } = Dimensions.get('window');

// ─────────────────────────────────────────────
// Simulated Ad Content (shown in dev/demo)
// ─────────────────────────────────────────────
const DEMO_ADS = [
  {
    id: 'ad1',
    sponsor: '1Password',
    text: 'Secure your passwords with 1Password — 3 months FREE',
    icon: '🔑',
    gradient: ['#1A6FEE', '#0F4FB5'] as string[],
  },
  {
    id: 'ad2',
    sponsor: 'ProtonMail',
    text: 'ProtonMail: Encrypted email. Privacy guaranteed.',
    icon: '✉️',
    gradient: ['#6D4AFF', '#4A2EB5'] as string[],
  },
  {
    id: 'ad3',
    sponsor: 'Brave Browser',
    text: 'Brave Browser — Block ads & earn crypto rewards',
    icon: '🦁',
    gradient: ['#FF6B35', '#E05A2A'] as string[],
  },
];

interface Props {
  style?: object;
}

export default function AdBanner({ style }: Props) {
  const { currentPlan, isActive } = useAppSelector(s => s.subscription);
  const isPremium = currentPlan !== 'free' && isActive;

  const [dismissed, setDismissed] = useState(false);
  const [currentAdIndex] = useState(() => Math.floor(Math.random() * DEMO_ADS.length));

  // Don't render for premium users or if dismissed
  if (isPremium || dismissed) return null;

  const currentAd = DEMO_ADS[currentAdIndex];

  return (
    <View style={[styles.container, style]}>
      {/* Production AdMob Banner: */}
      {/* <BannerAd
            unitId={AD_UNIT_IDS.banner}
            size={BannerAdSize.BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: false }}
            onAdLoaded={() => console.log('[AdBanner] Loaded')}
            onAdFailedToLoad={e => console.warn('[AdBanner] Failed:', e)}
          /> */}

      {/* Demo Banner (replace with AdMob in production) */}
      <LinearGradient
        colors={[Colors.backgroundCard, Colors.backgroundCardAlt]}
        style={styles.bannerCard}
      >
        <View style={styles.adLabel}>
          <Text style={styles.adLabelText}>AD</Text>
        </View>

        <LinearGradient
          colors={currentAd.gradient}
          style={styles.adIconBg}
        >
          <Text style={styles.adIcon}>{currentAd.icon}</Text>
        </LinearGradient>

        <Text style={styles.adText} numberOfLines={1}>
          {currentAd.text}
        </Text>

        <TouchableOpacity style={styles.adCTA}>
          <Text style={styles.adCTAText}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setDismissed(true)}
          style={styles.dismissButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.dismissIcon}>✕</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Remove ads upsell */}
      <TouchableOpacity style={styles.removeAdsRow}>
        <Text style={styles.removeAdsText}>
          🚀 <Text style={styles.removeAdsHighlight}>Go Premium</Text> to remove all ads
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  adLabel: {
    backgroundColor: Colors.textDisabled,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  adLabelText: {
    fontSize: 8,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  adIconBg: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  adIcon: { fontSize: 16 },
  adText: {
    flex: 1,
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
    lineHeight: Typography.size.xs * 1.4,
  },
  adCTA: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    flexShrink: 0,
  },
  adCTAText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  dismissButton: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  dismissIcon: {
    fontSize: 10,
    color: Colors.textTertiary,
  },
  removeAdsRow: {
    alignItems: 'center',
    paddingVertical: 4,
    backgroundColor: Colors.background,
  },
  removeAdsText: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
  },
  removeAdsHighlight: {
    color: Colors.primary,
    fontWeight: Typography.weight.semibold,
  },
});
