import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Animated,
  StatusBar,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { purchaseSubscription, restorePurchases, startFreeTrial } from '../store/subscriptionSlice';
import { SUBSCRIPTION_PLANS } from '../constants/config';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
}

type SelectedPlan = 'premium_monthly' | 'premium_annual' | 'premium_lifetime';

export default function SubscriptionScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { currentPlan, isActive, isLoading, error, trialUsed } = useAppSelector(s => s.subscription);
  const isPremium = currentPlan !== 'free' && isActive;

  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan>('premium_annual');
  const [restoring, setRestoring] = useState(false);
  const [trialLoading, setTrialLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();

    // Shimmer animation for recommended badge
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(shimmerAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handlePurchase = async () => {
    const result = await dispatch(purchaseSubscription({
      planId: selectedPlan,
      platform: Platform.OS as 'ios' | 'android',
    }));

    if (purchaseSubscription.fulfilled.match(result)) {
      Alert.alert(
        '🎉 Welcome to Premium!',
        'You now have access to all ShieldVPN premium features.',
        [{ text: 'Start Protecting', onPress: () => navigation.goBack() }]
      );
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    const result = await dispatch(restorePurchases());
    setRestoring(false);

    if (restorePurchases.fulfilled.match(result)) {
      Alert.alert(
        'Restore Purchases',
        'No previous purchases found for this account.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleTrial = async () => {
    setTrialLoading(true);
    const result = await dispatch(startFreeTrial());
    setTrialLoading(false);

    if (startFreeTrial.fulfilled.match(result)) {
      Alert.alert(
        '🎁 Free Trial Started!',
        '7 days of ShieldVPN Premium — completely free.',
        [{ text: 'Awesome!', onPress: () => navigation.goBack() }]
      );
    }
  };

  const plans = [
    {
      id: 'premium_monthly' as SelectedPlan,
      ...SUBSCRIPTION_PLANS.MONTHLY,
      displayPrice: '$9.99',
      period: 'month',
      savings: null,
    },
    {
      id: 'premium_annual' as SelectedPlan,
      ...SUBSCRIPTION_PLANS.ANNUAL,
      displayPrice: '$4.99',
      period: 'month',
      savings: '50% OFF',
    },
    {
      id: 'premium_lifetime' as SelectedPlan,
      ...SUBSCRIPTION_PLANS.LIFETIME,
      displayPrice: '$149.99',
      period: 'one-time',
      savings: 'Limited Time',
    },
  ];

  const premiumFeatures = [
    { icon: '🌍', title: '100+ Server Locations', desc: '60+ countries worldwide' },
    { icon: '⚡', title: 'WireGuard Protocol', desc: 'Fastest & most secure' },
    { icon: '♾️', title: 'Unlimited Bandwidth', desc: 'No speed limits, ever' },
    { icon: '🔒', title: 'Military AES-256 Encryption', desc: 'NSA-grade security' },
    { icon: '🛡️', title: 'Kill Switch', desc: 'Stay protected on reconnect' },
    { icon: '🌐', title: 'DNS Leak Protection', desc: 'Zero leaks guaranteed' },
    { icon: '🔄', title: 'Double VPN', desc: 'Multi-hop for extra privacy' },
    { icon: '🎭', title: 'Obfuscated Servers', desc: 'Bypass VPN blocks & censorship' },
    { icon: '📱', title: '10 Devices', desc: 'Protect your whole family' },
    { icon: '🚫', title: 'Ad & Malware Blocker', desc: 'Built-in threat protection' },
    { icon: '📜', title: 'No-Log Policy', desc: 'Independently audited' },
    { icon: '💬', title: '24/7 Priority Support', desc: 'Expert help anytime' },
  ];

  if (isPremium) {
    return (
      <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={styles.safe}>
          <View style={styles.alreadyPremium}>
            <Text style={styles.alreadyPremiumIcon}>🌟</Text>
            <Text style={styles.alreadyPremiumTitle}>You're Premium!</Text>
            <Text style={styles.alreadyPremiumSubtitle}>
              Enjoy all ShieldVPN features with your {currentPlan} plan.
            </Text>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.goBackButton}>
              <LinearGradient colors={Colors.gradientPrimary} style={styles.goBackGradient}>
                <Text style={styles.goBackText}>Back to Home</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Hero */}
            <View style={styles.hero}>
              <LinearGradient
                colors={Colors.gradientShield}
                style={styles.heroIconContainer}
              >
                <Text style={styles.heroIcon}>🛡️</Text>
              </LinearGradient>
              <Text style={styles.heroTitle}>ShieldVPN Premium</Text>
              <Text style={styles.heroSubtitle}>
                Maximum privacy. Zero restrictions. Full protection.
              </Text>
              <View style={styles.heroStats}>
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatValue}>100+</Text>
                  <Text style={styles.heroStatLabel}>Servers</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatValue}>60+</Text>
                  <Text style={styles.heroStatLabel}>Countries</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatValue}>256-bit</Text>
                  <Text style={styles.heroStatLabel}>Encryption</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatValue}>Zero</Text>
                  <Text style={styles.heroStatLabel}>Logs</Text>
                </View>
              </View>
            </View>

            {/* Plan Selection */}
            <View style={styles.plansSection}>
              <Text style={styles.sectionTitle}>Choose Your Plan</Text>

              {plans.map(plan => (
                <TouchableOpacity
                  key={plan.id}
                  onPress={() => setSelectedPlan(plan.id)}
                  activeOpacity={0.85}
                >
                  <View style={[
                    styles.planCard,
                    selectedPlan === plan.id && styles.planCardSelected,
                    plan.badge === 'BEST VALUE' && styles.planCardFeatured,
                  ]}>
                    {plan.badge && (
                      <LinearGradient
                        colors={plan.badge === 'BEST VALUE' ? Colors.gradientSuccess : Colors.gradientPrimary}
                        style={styles.planBadge}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.planBadgeText}>{plan.badge}</Text>
                      </LinearGradient>
                    )}

                    <View style={styles.planContent}>
                      <View style={styles.planLeft}>
                        <Text style={styles.planName}>{plan.name}</Text>
                        {plan.savings && (
                          <View style={styles.savingsBadge}>
                            <Text style={styles.savingsText}>{plan.savings}</Text>
                          </View>
                        )}
                        <Text style={styles.planDescription}>
                          {plan.id === 'premium_monthly' ? 'Flexible monthly billing' :
                           plan.id === 'premium_annual' ? 'Best price per month' :
                           'Pay once, own forever'}
                        </Text>
                      </View>
                      <View style={styles.planRight}>
                        <Text style={styles.planPrice}>{plan.displayPrice}</Text>
                        <Text style={styles.planPeriod}>/{plan.period}</Text>
                        {plan.id === 'premium_annual' && (
                          <Text style={styles.planBilledAs}>billed $59.99/yr</Text>
                        )}
                      </View>
                    </View>

                    {selectedPlan === plan.id && (
                      <View style={styles.planCheckmark}>
                        <LinearGradient colors={Colors.gradientPrimary} style={styles.checkmarkCircle}>
                          <Text style={styles.checkmarkIcon}>✓</Text>
                        </LinearGradient>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Free Trial */}
            {!trialUsed && (
              <View style={styles.trialSection}>
                <TouchableOpacity onPress={handleTrial} disabled={trialLoading}>
                  <LinearGradient
                    colors={['rgba(0,212,170,0.15)', 'rgba(0,212,170,0.05)']}
                    style={styles.trialCard}
                  >
                    {trialLoading ? (
                      <ActivityIndicator color={Colors.success} />
                    ) : (
                      <>
                        <Text style={styles.trialIcon}>🎁</Text>
                        <View style={styles.trialContent}>
                          <Text style={styles.trialTitle}>7-Day Free Trial</Text>
                          <Text style={styles.trialSubtitle}>Try Premium risk-free. No credit card needed.</Text>
                        </View>
                        <Text style={styles.trialArrow}>›</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}

            {/* CTA Button */}
            <View style={styles.ctaSection}>
              {error && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>⚠️  {error}</Text>
                </View>
              )}

              <TouchableOpacity onPress={handlePurchase} disabled={isLoading} activeOpacity={0.9}>
                <LinearGradient
                  colors={Colors.gradientPrimary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.ctaButton}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Colors.textPrimary} size="large" />
                  ) : (
                    <>
                      <Text style={styles.ctaText}>
                        {selectedPlan === 'premium_lifetime'
                          ? 'Get Lifetime Access'
                          : `Start ${selectedPlan === 'premium_monthly' ? 'Monthly' : 'Annual'} Plan`}
                      </Text>
                      <Text style={styles.ctaSubText}>
                        {selectedPlan === 'premium_monthly' ? '$9.99/month' :
                         selectedPlan === 'premium_annual' ? '$59.99/year ($4.99/mo)' :
                         '$149.99 one-time payment'}
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleRestore} style={styles.restoreButton} disabled={restoring}>
                {restoring ? (
                  <ActivityIndicator color={Colors.textTertiary} size="small" />
                ) : (
                  <Text style={styles.restoreText}>Restore Purchases</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Features List */}
            <View style={styles.featuresSection}>
              <Text style={styles.sectionTitle}>Everything Included</Text>
              <View style={styles.featuresGrid}>
                {premiumFeatures.map(f => (
                  <View key={f.title} style={styles.featureItem}>
                    <View style={styles.featureIconContainer}>
                      <Text style={styles.featureItemIcon}>{f.icon}</Text>
                    </View>
                    <View style={styles.featureItemContent}>
                      <Text style={styles.featureItemTitle}>{f.title}</Text>
                      <Text style={styles.featureItemDesc}>{f.desc}</Text>
                    </View>
                    <Text style={styles.featureCheck}>✓</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Trust Badges */}
            <View style={styles.trustSection}>
              {['No-Log Audited', 'SSL Secured', '30-Day Guarantee', '24/7 Support'].map(badge => (
                <View key={badge} style={styles.trustBadge}>
                  <Text style={styles.trustBadgeText}>✓ {badge}</Text>
                </View>
              ))}
            </View>

            {/* Legal */}
            <Text style={styles.legal}>
              Subscriptions auto-renew unless cancelled at least 24 hours before the end of the current period.
              Payment will be charged to your {Platform.OS === 'ios' ? 'Apple ID' : 'Google Play'} account.
              You can manage your subscription in your account settings.
            </Text>

            <View style={{ height: Spacing.xxl }} />

          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.backgroundCard,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  closeIcon: { color: Colors.textSecondary, fontSize: 14 },
  hero: { alignItems: 'center', paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  heroIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.primary,
  },
  heroIcon: { fontSize: 44 },
  heroTitle: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    fontSize: Typography.size.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.size.md * 1.5,
    marginBottom: Spacing.lg,
  },
  heroStats: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    width: '100%',
  },
  heroStat: { flex: 1, alignItems: 'center', padding: Spacing.md },
  heroStatValue: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.extrabold,
    color: Colors.primary,
  },
  heroStatLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  heroStatDivider: { width: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  plansSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg },
  sectionTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  planCard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    position: 'relative',
  },
  planCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  planCardFeatured: {
    borderColor: Colors.success + '50',
  },
  planBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderBottomLeftRadius: BorderRadius.md,
  },
  planBadgeText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  planContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  planLeft: { flex: 1 },
  planName: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  savingsBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
    marginBottom: Spacing.xs,
  },
  savingsText: {
    fontSize: Typography.size.xs,
    color: Colors.success,
    fontWeight: Typography.weight.bold,
  },
  planDescription: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
  planRight: { alignItems: 'flex-end' },
  planPrice: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
  },
  planPeriod: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
  planBilledAs: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  planCheckmark: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  checkmarkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkIcon: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: Typography.weight.bold,
  },
  trialSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg },
  trialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.success + '30',
    gap: Spacing.md,
  },
  trialIcon: { fontSize: 32 },
  trialContent: { flex: 1 },
  trialTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  trialSubtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
  trialArrow: { fontSize: 24, color: Colors.success },
  ctaSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  errorBanner: {
    backgroundColor: Colors.error + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  errorText: { color: Colors.error, fontSize: Typography.size.sm, textAlign: 'center' },
  ctaButton: {
    height: 64,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.primary,
  },
  ctaText: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
  },
  ctaSubText: {
    fontSize: Typography.size.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  restoreText: {
    color: Colors.textTertiary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
  },
  featuresSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  featuresGrid: { gap: Spacing.sm },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureItemIcon: { fontSize: 22 },
  featureItemContent: { flex: 1 },
  featureItemTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  featureItemDesc: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
  featureCheck: {
    color: Colors.success,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
  },
  trustSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  trustBadge: {
    backgroundColor: Colors.backgroundCard,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  trustBadgeText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.weight.medium,
  },
  legal: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    lineHeight: Typography.size.xs * 1.6,
  },
  alreadyPremium: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  alreadyPremiumIcon: { fontSize: 80, marginBottom: Spacing.xl },
  alreadyPremiumTitle: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  alreadyPremiumSubtitle: {
    fontSize: Typography.size.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  goBackButton: { width: '100%', borderRadius: BorderRadius.lg, overflow: 'hidden' },
  goBackGradient: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goBackText: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
});
