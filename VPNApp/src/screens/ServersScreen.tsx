import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  SectionList,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { setSelectedServer } from '../store/vpnSlice';
import { VPN_SERVERS, VPNServer } from '../constants/servers';

const { width } = Dimensions.get('window');
type Region = 'All' | 'Americas' | 'Europe' | 'Asia Pacific' | 'Middle East & Africa';

interface Props {
  navigation: any;
}

export default function ServersScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { selectedServer, status } = useAppSelector(s => s.vpn);
  const { currentPlan, isActive } = useAppSelector(s => s.subscription);
  const isPremium = currentPlan !== 'free' && isActive;

  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<Region>('All');
  const [sortBy, setSortBy] = useState<'latency' | 'load' | 'name'>('latency');

  const regions: Region[] = ['All', 'Americas', 'Europe', 'Asia Pacific', 'Middle East & Africa'];

  const filteredServers = useMemo(() => {
    let servers = [...VPN_SERVERS];

    if (search.trim()) {
      const q = search.toLowerCase();
      servers = servers.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
      );
    }

    if (selectedRegion !== 'All') {
      servers = servers.filter(s => s.region === selectedRegion);
    }

    servers.sort((a, b) => {
      if (sortBy === 'latency') return a.latency - b.latency;
      if (sortBy === 'load') return a.load - b.load;
      return a.name.localeCompare(b.name);
    });

    return servers;
  }, [search, selectedRegion, sortBy]);

  const sections = useMemo(() => {
    const recommended = filteredServers.filter(s => s.isRecommended);
    const free = filteredServers.filter(s => !s.isPremium && !s.isRecommended);
    const premium = filteredServers.filter(s => s.isPremium);

    const result = [];
    if (recommended.length > 0) result.push({ title: '⭐ Recommended', data: recommended });
    if (free.length > 0) result.push({ title: '🌐 Free Servers', data: free });
    if (premium.length > 0) result.push({ title: '👑 Premium Servers', data: premium });
    return result;
  }, [filteredServers]);

  const handleSelectServer = useCallback((server: VPNServer) => {
    if (server.isPremium && !isPremium) {
      navigation.navigate('Subscription');
      return;
    }
    dispatch(setSelectedServer(server));
    navigation.goBack();
  }, [isPremium]);

  const getLatencyColor = (latency: number) => {
    if (latency < 50) return Colors.success;
    if (latency < 100) return Colors.warning;
    return Colors.error;
  };

  const getLoadColor = (load: number) => {
    if (load < 40) return Colors.success;
    if (load < 70) return Colors.warning;
    return Colors.error;
  };

  const renderServer = ({ item }: { item: VPNServer }) => {
    const isSelected = selectedServer?.id === item.id;
    const isLocked = item.isPremium && !isPremium;

    return (
      <TouchableOpacity
        onPress={() => handleSelectServer(item)}
        activeOpacity={0.75}
        style={[styles.serverItem, isSelected && styles.serverItemSelected]}
      >
        <LinearGradient
          colors={isSelected ? [Colors.primary + '20', Colors.primary + '10'] : Colors.gradientCard}
          style={[styles.serverItemGradient, isSelected && { borderColor: Colors.primary + '50' }]}
        >
          {/* Flag */}
          <Text style={styles.serverFlag}>{item.flag}</Text>

          {/* Info */}
          <View style={styles.serverInfo}>
            <View style={styles.serverInfoTop}>
              <Text style={styles.serverCity} numberOfLines={1}>{item.city}</Text>
              {item.isRecommended && (
                <View style={styles.recommendedBadge}>
                  <Text style={styles.recommendedText}>BEST</Text>
                </View>
              )}
              {isLocked && (
                <View style={styles.lockedBadge}>
                  <Text style={styles.lockedText}>🔒 PRO</Text>
                </View>
              )}
            </View>
            <Text style={styles.serverCountry}>{item.country}</Text>

            {/* Tags */}
            <View style={styles.serverTags}>
              <View style={styles.protocolTag}>
                <Text style={styles.protocolTagText}>{item.protocol}</Text>
              </View>
              {item.features.slice(0, 2).map(f => (
                <View key={f} style={styles.featureTag}>
                  <Text style={styles.featureTagText}>{f}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Stats */}
          <View style={styles.serverStats}>
            <View style={styles.statRow}>
              <View style={[styles.latencyDot, { backgroundColor: getLatencyColor(item.latency) }]} />
              <Text style={[styles.statValue, { color: getLatencyColor(item.latency) }]}>
                {item.latency}ms
              </Text>
            </View>
            <View style={styles.loadBarContainer}>
              <Text style={styles.loadText}>Load {item.load}%</Text>
              <View style={styles.loadTrack}>
                <View style={[styles.loadFill, {
                  width: `${item.load}%`,
                  backgroundColor: getLoadColor(item.load),
                }]} />
              </View>
            </View>
          </View>

          {/* Selected indicator */}
          {isSelected && (
            <View style={styles.selectedIndicator}>
              <LinearGradient colors={Colors.gradientPrimary} style={styles.selectedDot} />
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  );

  return (
    <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safe}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Server Locations</Text>
            <Text style={styles.headerSubtitle}>{VPN_SERVERS.length} servers in 60+ countries</Text>
          </View>
          <TouchableOpacity style={styles.sortButton} onPress={() => {
            setSortBy(s => s === 'latency' ? 'load' : s === 'load' ? 'name' : 'latency');
          }}>
            <Text style={styles.sortIcon}>⇅</Text>
            <Text style={styles.sortText}>{sortBy}</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by country or city..."
              placeholderTextColor={Colors.textTertiary}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Region Filter */}
        <FlatList
          data={regions}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={r => r}
          contentContainerStyle={styles.regionList}
          renderItem={({ item: region }) => (
            <TouchableOpacity
              onPress={() => setSelectedRegion(region)}
              style={[styles.regionTab, selectedRegion === region && styles.regionTabActive]}
            >
              {selectedRegion === region ? (
                <LinearGradient colors={Colors.gradientPrimary} style={styles.regionTabGradient}>
                  <Text style={[styles.regionTabText, styles.regionTabTextActive]}>{region}</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.regionTabText}>{region}</Text>
              )}
            </TouchableOpacity>
          )}
        />

        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <Text style={styles.statsText}>
            {filteredServers.length} servers found
          </Text>
          {!isPremium && (
            <TouchableOpacity onPress={() => navigation.navigate('Subscription')}>
              <Text style={styles.unlockText}>🔓 Unlock all premium servers</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Server List */}
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          renderItem={renderServer}
          renderSectionHeader={renderSectionHeader}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled
        />

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backIcon: { fontSize: 24, color: Colors.textPrimary, lineHeight: 28 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  sortIcon: { color: Colors.textSecondary, fontSize: 14 },
  sortText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 46,
    gap: Spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.size.md,
  },
  clearIcon: { color: Colors.textTertiary, fontSize: 14 },
  regionList: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm, gap: Spacing.xs },
  regionTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  regionTabActive: { borderColor: 'transparent', padding: 0 },
  regionTabGradient: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  regionTabText: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.weight.medium,
  },
  regionTabTextActive: { color: Colors.textPrimary },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  statsText: {
    fontSize: Typography.size.sm,
    color: Colors.textTertiary,
  },
  unlockText: {
    fontSize: Typography.size.sm,
    color: Colors.primary,
    fontWeight: Typography.weight.medium,
  },
  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl },
  sectionHeader: {
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background,
  },
  sectionHeaderText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  serverItem: {
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  serverItemSelected: { borderColor: Colors.primary + '70' },
  serverItemGradient: {
    flexDirection: 'row',
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: BorderRadius.lg,
  },
  serverFlag: { fontSize: 32, marginRight: Spacing.md },
  serverInfo: { flex: 1 },
  serverInfoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 2,
  },
  serverCity: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    flex: 1,
  },
  recommendedBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  recommendedText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.success,
    letterSpacing: 0.5,
  },
  lockedBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  lockedText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  serverCountry: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  serverTags: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  protocolTag: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  protocolTagText: {
    fontSize: 9,
    color: Colors.primary,
    fontWeight: Typography.weight.medium,
  },
  featureTag: {
    backgroundColor: Colors.backgroundTertiary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  featureTagText: {
    fontSize: 9,
    color: Colors.textTertiary,
  },
  serverStats: { alignItems: 'flex-end', marginLeft: Spacing.sm },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing.xs,
  },
  latencyDot: { width: 6, height: 6, borderRadius: 3 },
  statValue: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  loadBarContainer: { alignItems: 'flex-end' },
  loadText: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    marginBottom: 3,
  },
  loadTrack: {
    width: 60,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadFill: { height: '100%', borderRadius: 2 },
  selectedIndicator: {
    position: 'absolute',
    right: Spacing.md,
    top: Spacing.md,
  },
  selectedDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
