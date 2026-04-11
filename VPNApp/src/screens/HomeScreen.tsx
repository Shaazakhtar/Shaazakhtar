import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  StatusBar,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import AdBanner from '../components/AdBanner';
import RewardedAdButton from '../components/RewardedAdButton';
import { AdService } from '../services/AdService';
import {
  connectVPN,
  disconnectVPN,
  simulateSpeedUpdate,
  incrementDuration,
  setSelectedServer,
} from '../store/vpnSlice';
import { VPN_SERVERS } from '../constants/servers';
import { formatBytes, formatDuration } from '../utils/encryption';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
}

export default function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { status, selectedServer, stats, settings, vpnIP, isKillSwitchActive } = useAppSelector(s => s.vpn);
  const { user } = useAppSelector(s => s.auth);
  const { currentPlan, isActive } = useAppSelector(s => s.subscription);

  const isPremium = currentPlan !== 'free' && isActive;

  // Animations
  const shieldScale = useRef(new Animated.Value(1)).current;
  const shieldGlow = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  const [refreshing, setRefreshing] = useState(false);

  // Select default server if none
  useEffect(() => {
    if (!selectedServer) {
      const defaultServer = VPN_SERVERS.find(s => !s.isPremium && s.isRecommended) || VPN_SERVERS[0];
      dispatch(setSelectedServer(defaultServer));
    }
  }, []);

  // Mount animation
  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  // Connection pulse animation
  useEffect(() => {
    if (status === 'connected') {
      startPulse();
      startGlow();
    } else if (status === 'connecting') {
      startRotation();
    } else {
      stopAnimations();
    }
  }, [status]);

  // Stats update interval
  useEffect(() => {
    const statsInterval = setInterval(() => {
      if (status === 'connected') {
        dispatch(simulateSpeedUpdate());
        dispatch(incrementDuration());
      }
    }, 1000);
    return () => clearInterval(statsInterval);
  }, [status]);

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  };

  const startGlow = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shieldGlow, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(shieldGlow, { toValue: 0.3, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  };

  const startRotation = () => {
    Animated.loop(
      Animated.timing(rotateAnim, { toValue: 1, duration: 1200, useNativeDriver: true })
    ).start();
  };

  const stopAnimations = () => {
    pulseAnim.setValue(1);
    shieldGlow.setValue(0);
    rotateAnim.setValue(0);
    shieldGlow.stopAnimation();
    pulseAnim.stopAnimation();
    rotateAnim.stopAnimation();
  };

  const handleConnectToggle = async () => {
    if (status === 'connected' || status === 'connecting') {
      await dispatch(disconnectVPN());
      // Show interstitial ad to free users after disconnect
      if (!isPremium) {
        await AdService.showInterstitial(false);
      }
    } else if (status === 'disconnected' || status === 'error') {
      if (selectedServer) {
        await dispatch(connectVPN(selectedServer));
      }
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'connected': return Colors.connected;
      case 'connecting':
      case 'reconnecting': return Colors.connecting;
      case 'disconnecting': return Colors.warning;
      case 'error': return Colors.error;
      default: return Colors.disconnected;
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'connected': return '🔒  Protected';
      case 'connecting': return '⏳  Connecting...';
      case 'reconnecting': return '🔄  Reconnecting...';
      case 'disconnecting': return '⏳  Disconnecting...';
      case 'error': return '❌  Connection Failed';
      default: return '🔓  Not Protected';
    }
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowOpacity = shieldGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.6],
  });

  return (
    <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        >
          <Animated.View style={{ opacity: fadeIn }}>

            {/* Top Bar */}
            <View style={styles.topBar}>
              <View>
                <Text style={styles.greeting}>
                  👋 {user?.username ? `Hey, ${user.username}` : 'ShieldVPN'}
                </Text>
                {isPremium && (
                  <View style={styles.premiumBadge}>
                    <LinearGradient colors={Colors.gradientPrimary} style={styles.premiumGradient}>
                      <Text style={styles.premiumText}>⭐ PREMIUM</Text>
                    </LinearGradient>
                  </View>
                )}
              </View>
              <TouchableOpacity
                style={styles.avatarButton}
                onPress={() => navigation.navigate('Settings')}
              >
                <LinearGradient colors={Colors.gradientPrimary} style={styles.avatarGradient}>
                  <Text style={styles.avatarIcon}>⚙️</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Status Badge */}
            <View style={styles.statusContainer}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20', borderColor: getStatusColor() + '50' }]}>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
                <Text style={[styles.statusText, { color: getStatusColor() }]}>
                  {getStatusLabel()}
                </Text>
              </View>
            </View>

            {/* Kill Switch Alert */}
            {isKillSwitchActive && (
              <View style={styles.killSwitchBanner}>
                <Text style={styles.killSwitchText}>
                  🛡️  Kill Switch Active — Internet blocked until VPN reconnects
                </Text>
              </View>
            )}

            {/* Shield Button */}
            <View style={styles.shieldSection}>
              {/* Outer glow ring */}
              <Animated.View style={[styles.glowRing, {
                opacity: glowOpacity,
                backgroundColor: status === 'connected' ? Colors.connected + '40' : Colors.primary + '40',
              }]} />
              <Animated.View style={[styles.glowRingMid, {
                opacity: glowOpacity,
                backgroundColor: status === 'connected' ? Colors.connected + '20' : Colors.primary + '20',
              }]} />

              <Animated.View style={{ transform: [{ scale: pulseAnim }, { rotate: status === 'connecting' ? spin : '0deg' }] }}>
                <TouchableOpacity
                  onPress={handleConnectToggle}
                  disabled={status === 'disconnecting'}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={
                      status === 'connected'
                        ? Colors.gradientSuccess
                        : status === 'connecting' || status === 'reconnecting'
                        ? [Colors.warning, '#FF8C00']
                        : status === 'error'
                        ? Colors.gradientDanger
                        : Colors.gradientPrimary
                    }
                    style={styles.shieldButton}
                  >
                    <Text style={styles.shieldIcon}>
                      {status === 'connected' ? '🛡️' :
                       status === 'connecting' || status === 'reconnecting' ? '🔄' :
                       status === 'error' ? '❌' : '🛡️'}
                    </Text>
                    <Text style={styles.shieldLabel}>
                      {status === 'connected' ? 'Tap to\nDisconnect' :
                       status === 'connecting' ? 'Connecting...' :
                       status === 'disconnecting' ? 'Disconnecting...' :
                       status === 'error' ? 'Tap to Retry' :
                       'Tap to\nConnect'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>

            {/* IP Info */}
            {status === 'connected' && (
              <View style={styles.ipSection}>
                <View style={styles.ipCard}>
                  <Text style={styles.ipLabel}>Virtual IP</Text>
                  <Text style={styles.ipValue}>{vpnIP || '10.x.x.x'}</Text>
                </View>
                <View style={styles.ipDivider} />
                <View style={styles.ipCard}>
                  <Text style={styles.ipLabel}>Duration</Text>
                  <Text style={styles.ipValue}>{formatDuration(stats.durationSeconds)}</Text>
                </View>
                <View style={styles.ipDivider} />
                <View style={styles.ipCard}>
                  <Text style={styles.ipLabel}>Ping</Text>
                  <Text style={[styles.ipValue, { color: stats.ping < 50 ? Colors.success : Colors.warning }]}>
                    {stats.ping}ms
                  </Text>
                </View>
              </View>
            )}

            {/* Speed Stats (when connected) */}
            {status === 'connected' && (
              <View style={styles.speedSection}>
                <View style={styles.speedCard}>
                  <LinearGradient colors={Colors.gradientCard} style={styles.speedCardGradient}>
                    <Text style={styles.speedIcon}>⬇️</Text>
                    <Text style={styles.speedValue}>{formatBytes(stats.downloadSpeed)}/s</Text>
                    <Text style={styles.speedLabel}>Download</Text>
                    <Text style={styles.totalBytes}>{formatBytes(stats.downloadBytes)}</Text>
                  </LinearGradient>
                </View>
                <View style={styles.speedCard}>
                  <LinearGradient colors={Colors.gradientCard} style={styles.speedCardGradient}>
                    <Text style={styles.speedIcon}>⬆️</Text>
                    <Text style={styles.speedValue}>{formatBytes(stats.uploadSpeed)}/s</Text>
                    <Text style={styles.speedLabel}>Upload</Text>
                    <Text style={styles.totalBytes}>{formatBytes(stats.uploadBytes)}</Text>
                  </LinearGradient>
                </View>
              </View>
            )}

            {/* Selected Server */}
            <View style={styles.serverSection}>
              <Text style={styles.sectionTitle}>Connected Server</Text>
              <TouchableOpacity
                style={styles.serverCard}
                onPress={() => navigation.navigate('Servers')}
                disabled={status === 'connected'}
              >
                <LinearGradient colors={Colors.gradientCard} style={styles.serverCardGradient}>
                  <View style={styles.serverCardLeft}>
                    <Text style={styles.serverFlag}>
                      {selectedServer?.flag || '🌍'}
                    </Text>
                    <View style={styles.serverCardInfo}>
                      <Text style={styles.serverName}>
                        {selectedServer?.city || 'Select Server'}
                      </Text>
                      <Text style={styles.serverCountry}>
                        {selectedServer?.country || 'Choose a location'}
                      </Text>
                      <View style={styles.serverMeta}>
                        <View style={styles.serverPill}>
                          <Text style={styles.serverPillText}>{selectedServer?.protocol || 'WireGuard'}</Text>
                        </View>
                        {selectedServer && (
                          <View style={[styles.serverPill, { backgroundColor: Colors.success + '20' }]}>
                            <Text style={[styles.serverPillText, { color: Colors.success }]}>
                              {selectedServer.latency}ms
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                  <View style={styles.serverCardRight}>
                    {status !== 'connected' && (
                      <Text style={styles.changeServerText}>
                        Change ›
                      </Text>
                    )}
                    {selectedServer && (
                      <View style={styles.loadBar}>
                        <Text style={styles.loadLabel}>Load: {selectedServer.load}%</Text>
                        <View style={styles.loadTrack}>
                          <View style={[
                            styles.loadFill,
                            {
                              width: `${selectedServer.load}%`,
                              backgroundColor: selectedServer.load > 70 ? Colors.error : selectedServer.load > 40 ? Colors.warning : Colors.success,
                            },
                          ]} />
                        </View>
                      </View>
                    )}
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Security Features */}
            <View style={styles.featuresSection}>
              <Text style={styles.sectionTitle}>Security Status</Text>
              <View style={styles.featuresGrid}>
                {[
                  { label: 'Kill Switch', enabled: settings.killSwitch, icon: '🔒' },
                  { label: 'DNS Protection', enabled: settings.dnsLeakProtection, icon: '🌐' },
                  { label: 'IPv6 Block', enabled: settings.ipv6LeakProtection, icon: '🛡️' },
                  { label: 'Ad Blocker', enabled: settings.adBlocker, icon: '🚫' },
                  { label: 'Obfuscation', enabled: settings.obfuscation, icon: '🎭' },
                  { label: 'Auto-Reconnect', enabled: settings.autoReconnect, icon: '🔄' },
                ].map(feature => (
                  <View key={feature.label} style={styles.featureItem}>
                    <LinearGradient
                      colors={feature.enabled ? [Colors.success + '20', Colors.success + '10'] : [Colors.backgroundCard, Colors.backgroundCard]}
                      style={[
                        styles.featureCard,
                        feature.enabled ? { borderColor: Colors.success + '30' } : null,
                      ]}
                    >
                      <Text style={styles.featureIcon}>{feature.icon}</Text>
                      <Text style={[styles.featureLabel, { color: feature.enabled ? Colors.textPrimary : Colors.textTertiary }]}>
                        {feature.label}
                      </Text>
                      <View style={[styles.featureStatus, { backgroundColor: feature.enabled ? Colors.success : Colors.textDisabled }]}>
                        <Text style={styles.featureStatusText}>{feature.enabled ? 'ON' : 'OFF'}</Text>
                      </View>
                    </LinearGradient>
                  </View>
                ))}
              </View>
            </View>

            {/* Rewarded Ad — earn bandwidth for free users */}
            {!isPremium && (
              <View style={styles.rewardedAdSection}>
                <RewardedAdButton
                  onRewarded={(type, amount) => {
                    console.log(`[Home] Reward earned: ${type} x${amount}`);
                  }}
                />
              </View>
            )}

            {/* Premium Upsell (for free users) */}
            {!isPremium && (
              <TouchableOpacity
                onPress={() => navigation.navigate('Subscription')}
                activeOpacity={0.9}
                style={styles.upsellContainer}
              >
                <LinearGradient
                  colors={['#6C63FF', '#00D4AA']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.upsellCard}
                >
                  <View style={styles.upsellContent}>
                    <Text style={styles.upsellTitle}>Upgrade to Premium</Text>
                    <Text style={styles.upsellSubtitle}>
                      100+ servers • Unlimited bandwidth • Kill switch • No ads
                    </Text>
                  </View>
                  <View style={styles.upsellButton}>
                    <Text style={styles.upsellButtonText}>See Plans</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {/* AdMob Banner — bottom of scroll, free users only */}
            <AdBanner style={styles.adBannerSection} />

            <View style={{ height: Spacing.xxxl }} />

          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  greeting: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  premiumBadge: { marginTop: Spacing.xs },
  premiumGradient: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  premiumText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  avatarButton: { borderRadius: BorderRadius.full },
  avatarGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarIcon: { fontSize: 20 },
  statusContainer: {
    alignItems: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semibold,
  },
  killSwitchBanner: {
    marginHorizontal: Spacing.xl,
    backgroundColor: 'rgba(255,179,0,0.15)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,179,0,0.3)',
    marginBottom: Spacing.md,
  },
  killSwitchText: {
    color: Colors.warning,
    fontSize: Typography.size.sm,
    textAlign: 'center',
  },
  shieldSection: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 240,
    marginVertical: Spacing.lg,
  },
  glowRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  glowRingMid: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  shieldButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.primary,
  },
  shieldIcon: { fontSize: 52, marginBottom: 4 },
  shieldLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    textAlign: 'center',
    lineHeight: Typography.size.sm * 1.4,
  },
  ipSection: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  ipCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
  },
  ipDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  ipLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ipValue: {
    fontSize: Typography.size.md,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
  },
  speedSection: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  speedCard: { flex: 1, borderRadius: BorderRadius.lg, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  speedCardGradient: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  speedIcon: { fontSize: 24, marginBottom: Spacing.xs },
  speedValue: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  speedLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  totalBytes: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  serverSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg },
  sectionTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  serverCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  serverCardGradient: {
    flexDirection: 'row',
    padding: Spacing.md,
    alignItems: 'center',
  },
  serverCardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  serverFlag: { fontSize: 36 },
  serverCardInfo: { flex: 1 },
  serverName: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  serverCountry: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  serverMeta: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
    flexWrap: 'wrap',
  },
  serverPill: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  serverPillText: {
    fontSize: Typography.size.xs,
    color: Colors.primary,
    fontWeight: Typography.weight.medium,
  },
  serverCardRight: { alignItems: 'flex-end' },
  changeServerText: {
    color: Colors.primary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
    marginBottom: Spacing.sm,
  },
  loadBar: { alignItems: 'flex-end' },
  loadLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    marginBottom: 4,
  },
  loadTrack: {
    width: 80,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadFill: {
    height: '100%',
    borderRadius: 2,
  },
  featuresSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  featureItem: { width: (width - Spacing.xl * 2 - Spacing.sm * 2) / 3 },
  featureCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.xs,
  },
  featureIcon: { fontSize: 22 },
  featureLabel: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.medium,
    textAlign: 'center',
  },
  featureStatus: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginTop: 2,
  },
  featureStatusText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  upsellContainer: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.primary,
  },
  upsellCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  upsellContent: { flex: 1, marginRight: Spacing.md },
  upsellTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  upsellSubtitle: {
    fontSize: Typography.size.xs,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: Typography.size.xs * 1.5,
  },
  upsellButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  upsellButtonText: {
    color: Colors.textPrimary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  rewardedAdSection: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
  },
  adBannerSection: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
