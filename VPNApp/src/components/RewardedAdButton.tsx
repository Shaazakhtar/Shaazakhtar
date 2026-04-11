/**
 * ShieldVPN - Rewarded Ad Button
 *
 * Shows a button that lets free-tier users watch a rewarded video ad
 * in exchange for:
 *   - +1 GB bonus bandwidth
 *   - 24-hour access to premium servers
 *
 * Only visible to free users. Hidden for premium users.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import { useAppSelector } from '../hooks/useAppDispatch';
import { AdService } from '../services/AdService';

interface Props {
  onRewarded?: (type: 'bandwidth' | 'trial', amount: number) => void;
  style?: object;
}

export default function RewardedAdButton({ onRewarded, style }: Props) {
  const { currentPlan, isActive } = useAppSelector(s => s.subscription);
  const isPremium = currentPlan !== 'free' && isActive;

  const [loading, setLoading] = useState(false);
  const [rewardEarned, setRewardEarned] = useState<string | null>(null);

  if (isPremium) return null;

  const handleWatchAd = async () => {
    setLoading(true);
    const result = await AdService.showRewardedAd(false);
    setLoading(false);

    if (result.rewarded && result.rewardType) {
      const rewardMsg = result.rewardType === 'bandwidth'
        ? `+${result.rewardAmount} MB bandwidth`
        : '24h Premium Access';

      setRewardEarned(rewardMsg);
      onRewarded?.(result.rewardType, result.rewardAmount);

      Alert.alert(
        '🎉 Reward Earned!',
        result.rewardType === 'bandwidth'
          ? `You earned +1 GB of bandwidth! Keep watching ads to earn more, or upgrade to Premium for unlimited bandwidth.`
          : `You have 24 hours of Premium access! Upgrade to keep it permanently.`,
        [
          { text: 'Upgrade to Premium', style: 'default' },
          { text: 'Thanks!', style: 'cancel' },
        ]
      );
    } else {
      Alert.alert(
        'No Ad Available',
        'There are no ads available right now. Try again in a few minutes, or upgrade to Premium.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <TouchableOpacity
      onPress={handleWatchAd}
      disabled={loading}
      activeOpacity={0.85}
      style={[styles.container, style]}
    >
      <LinearGradient
        colors={['rgba(255,179,0,0.15)', 'rgba(255,179,0,0.08)']}
        style={styles.card}
      >
        <View style={styles.leftContent}>
          <Text style={styles.rewardIcon}>🎬</Text>
          <View>
            <Text style={styles.title}>Watch an Ad, Earn Rewards</Text>
            <Text style={styles.subtitle}>
              {rewardEarned ? `Last earned: ${rewardEarned}` : '+1 GB bandwidth or 24h Premium access'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleWatchAd}
          disabled={loading}
          style={styles.watchButton}
        >
          <LinearGradient
            colors={['#FFB300', '#FF8C00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.watchButtonGradient}
          >
            {loading ? (
              <ActivityIndicator color={Colors.textPrimary} size="small" />
            ) : (
              <Text style={styles.watchButtonText}>▶ Watch</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,179,0,0.25)',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  leftContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  rewardIcon: { fontSize: 28 },
  title: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  watchButton: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    flexShrink: 0,
  },
  watchButtonGradient: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchButtonText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
});
