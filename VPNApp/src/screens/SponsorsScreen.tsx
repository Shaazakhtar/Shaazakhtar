/**
 * ShieldVPN - Sponsors & Partner Deals Screen
 *
 * Showcases curated sponsor deals and partner offers.
 * Revenue model:
 *   - Affiliate commissions on successful sign-ups
 *   - Sponsored placements paid by partners (CPM / CPC)
 *   - Co-marketing deals with privacy-focused brands
 *
 * Shown to: ALL users (free + premium) as it provides real value
 * (discounts on services users actually want)
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  StatusBar,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';

const { width } = Dimensions.get('window');

interface Sponsor {
  id: string;
  name: string;
  tagline: string;
  description: string;
  offer: string;
  offerBadge: string;
  icon: string;
  gradient: string[];
  category: SponsorCategory;
  url: string;
  affiliateCode: string;
  isExclusive: boolean;
  rating: number;
  reviews: string;
}

type SponsorCategory = 'Password Manager' | 'Cloud Storage' | 'Antivirus' | 'Browser' | 'Email' | 'Finance' | 'Entertainment';

const SPONSORS: Sponsor[] = [
  {
    id: '1',
    name: '1Password',
    tagline: 'The world\'s most-loved password manager',
    description: 'Secure all your passwords, credit cards, and sensitive info with military-grade AES-256 encryption. Works on all your devices.',
    offer: '3 months FREE on any plan',
    offerBadge: 'EXCLUSIVE DEAL',
    icon: '🔑',
    gradient: ['#1A6FEE', '#0F4FB5'],
    category: 'Password Manager',
    url: 'https://1password.com',
    affiliateCode: 'SHIELDVPN',
    isExclusive: true,
    rating: 4.9,
    reviews: '12K',
  },
  {
    id: '2',
    name: 'NordPass',
    tagline: 'Next-gen password manager by NordSec',
    description: 'Zero-knowledge architecture ensures only you can access your vault. Built by the team behind NordVPN.',
    offer: '50% OFF Premium Plan',
    offerBadge: '50% OFF',
    icon: '🛡️',
    gradient: ['#4687EB', '#2459D5'],
    category: 'Password Manager',
    url: 'https://nordpass.com',
    affiliateCode: 'SHIELDVPN50',
    isExclusive: false,
    rating: 4.7,
    reviews: '8.5K',
  },
  {
    id: '3',
    name: 'ProtonMail',
    tagline: 'End-to-end encrypted email',
    description: 'Send emails that only the recipient can read. Based in Switzerland, protected by strict privacy laws. No tracking, no ads.',
    offer: '1 month FREE upgrade',
    offerBadge: 'FREE MONTH',
    icon: '✉️',
    gradient: ['#6D4AFF', '#4A2EB5'],
    category: 'Email',
    url: 'https://proton.me',
    affiliateCode: 'SHIELDVPN',
    isExclusive: true,
    rating: 4.8,
    reviews: '25K',
  },
  {
    id: '4',
    name: 'Surfshark Antivirus',
    tagline: 'Real-time malware & threat protection',
    description: 'Cloud-powered antivirus with zero performance impact. Protects against viruses, ransomware, phishing, and spyware.',
    offer: '82% OFF + 2 months free',
    offerBadge: '82% OFF',
    icon: '🦈',
    gradient: ['#00CFB4', '#00A08A'],
    category: 'Antivirus',
    url: 'https://surfshark.com/antivirus',
    affiliateCode: 'SHIELDVPN82',
    isExclusive: false,
    rating: 4.6,
    reviews: '6K',
  },
  {
    id: '5',
    name: 'Internxt Cloud',
    tagline: 'Private, encrypted cloud storage',
    description: 'Zero-knowledge cloud storage where files are encrypted before uploading. European servers, GDPR compliant.',
    offer: '20GB FREE + 30% OFF plans',
    offerBadge: 'FREE STORAGE',
    icon: '☁️',
    gradient: ['#4B56D2', '#3A45B8'],
    category: 'Cloud Storage',
    url: 'https://internxt.com',
    affiliateCode: 'SHIELDVPN',
    isExclusive: true,
    rating: 4.5,
    reviews: '3.2K',
  },
  {
    id: '6',
    name: 'Brave Browser',
    tagline: 'Privacy-first browser, 3x faster',
    description: 'Blocks ads and trackers by default. Earn crypto rewards (BAT) for watching privacy-respecting ads. Built-in Tor private windows.',
    offer: 'Free — download & earn rewards',
    offerBadge: 'EARN CRYPTO',
    icon: '🦁',
    gradient: ['#FF6B35', '#E05A2A'],
    category: 'Browser',
    url: 'https://brave.com',
    affiliateCode: 'SHIELDVPN',
    isExclusive: false,
    rating: 4.8,
    reviews: '180K',
  },
  {
    id: '7',
    name: 'ExpressVPN Router',
    tagline: 'Protect your whole home with one device',
    description: 'Pre-configured VPN router protects every device on your network — smart TVs, gaming consoles, IoT — no apps needed.',
    offer: '30-day money-back guarantee',
    offerBadge: '30-DAY TRIAL',
    icon: '📡',
    gradient: ['#DA3940', '#B82F36'],
    category: 'Browser',
    url: 'https://expressvpn.com/vpn-router',
    affiliateCode: 'SHIELDVPN',
    isExclusive: false,
    rating: 4.7,
    reviews: '9K',
  },
  {
    id: '8',
    name: 'DeleteMe',
    tagline: 'Remove your data from the internet',
    description: 'Continuously scans and removes your personal info from data broker sites — your name, address, phone, and more.',
    offer: '20% OFF any plan',
    offerBadge: '20% OFF',
    icon: '🗑️',
    gradient: ['#2D3561', '#1E2447'],
    category: 'Finance',
    url: 'https://joindeleteme.com',
    affiliateCode: 'SHIELDVPN20',
    isExclusive: true,
    rating: 4.6,
    reviews: '4.1K',
  },
];

const CATEGORIES: { label: string; icon: string }[] = [
  { label: 'All', icon: '🌟' },
  { label: 'Password Manager', icon: '🔑' },
  { label: 'Email', icon: '✉️' },
  { label: 'Antivirus', icon: '🛡️' },
  { label: 'Cloud Storage', icon: '☁️' },
  { label: 'Browser', icon: '🌐' },
  { label: 'Finance', icon: '💳' },
];

interface Props {
  navigation?: any;
}

export default function SponsorsScreen({ navigation }: Props) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredSponsors = selectedCategory === 'All'
    ? SPONSORS
    : SPONSORS.filter(s => s.category === selectedCategory);

  const exclusiveSponsors = filteredSponsors.filter(s => s.isExclusive);
  const regularSponsors = filteredSponsors.filter(s => !s.isExclusive);

  const handleSponsorPress = (sponsor: Sponsor) => {
    Alert.alert(
      `Open ${sponsor.name}?`,
      `You'll be redirected to ${sponsor.name} with your exclusive ShieldVPN code: ${sponsor.affiliateCode}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Deal',
          onPress: () => {
            // In production: Linking.openURL(sponsor.url + '?ref=' + sponsor.affiliateCode)
            console.log(`[Sponsors] Opening ${sponsor.name} with code ${sponsor.affiliateCode}`);
          },
        },
      ]
    );
  };

  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    return '★'.repeat(full) + (rating % 1 >= 0.5 ? '½' : '');
  };

  const SponsorCard = ({ sponsor }: { sponsor: Sponsor }) => (
    <TouchableOpacity
      onPress={() => handleSponsorPress(sponsor)}
      activeOpacity={0.88}
      style={styles.sponsorCard}
    >
      <LinearGradient
        colors={[Colors.backgroundCard, Colors.backgroundCardAlt]}
        style={styles.sponsorCardGradient}
      >
        {/* Badge */}
        {sponsor.isExclusive && (
          <LinearGradient
            colors={Colors.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.exclusiveBadge}
          >
            <Text style={styles.exclusiveBadgeText}>⭐ EXCLUSIVE</Text>
          </LinearGradient>
        )}

        {/* Header */}
        <View style={styles.sponsorHeader}>
          <LinearGradient
            colors={sponsor.gradient as any}
            style={styles.sponsorIconBg}
          >
            <Text style={styles.sponsorIcon}>{sponsor.icon}</Text>
          </LinearGradient>

          <View style={styles.sponsorHeaderText}>
            <Text style={styles.sponsorName}>{sponsor.name}</Text>
            <Text style={styles.sponsorTagline} numberOfLines={1}>{sponsor.tagline}</Text>
            <View style={styles.sponsorRating}>
              <Text style={styles.sponsorStars}>{renderStars(sponsor.rating)}</Text>
              <Text style={styles.sponsorRatingValue}>{sponsor.rating}</Text>
              <Text style={styles.sponsorReviews}>({sponsor.reviews} reviews)</Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.sponsorDescription} numberOfLines={3}>
          {sponsor.description}
        </Text>

        {/* Offer Banner */}
        <LinearGradient
          colors={[sponsor.gradient[0] + '25', sponsor.gradient[0] + '10']}
          style={styles.offerBanner}
        >
          <View style={styles.offerBannerLeft}>
            <Text style={styles.offerGiftIcon}>🎁</Text>
            <View>
              <Text style={[styles.offerLabel, { color: sponsor.gradient[0] }]}>
                ShieldVPN Exclusive Offer
              </Text>
              <Text style={styles.offerText}>{sponsor.offer}</Text>
            </View>
          </View>
          <View style={[styles.offerBadge, { backgroundColor: sponsor.gradient[0] + '30' }]}>
            <Text style={[styles.offerBadgeText, { color: sponsor.gradient[0] }]}>
              {sponsor.offerBadge}
            </Text>
          </View>
        </LinearGradient>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => handleSponsorPress(sponsor)}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={sponsor.gradient as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>Get This Deal →</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Category tag */}
        <View style={styles.categoryTag}>
          <Text style={styles.categoryTagText}>{sponsor.category}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Partner Deals</Text>
              <Text style={styles.headerSubtitle}>
                Exclusive offers curated for ShieldVPN users
              </Text>
            </View>
            <View style={styles.headerBadge}>
              <LinearGradient colors={Colors.gradientSuccess} style={styles.headerBadgeGradient}>
                <Text style={styles.headerBadgeText}>VERIFIED</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Hero Banner */}
          <TouchableOpacity
            style={styles.heroBanner}
            activeOpacity={0.92}
            onPress={() => {}}
          >
            <LinearGradient
              colors={['#6C63FF', '#00D4AA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroBannerGradient}
            >
              <View style={styles.heroBannerLeft}>
                <Text style={styles.heroBannerTag}>🤝 PARTNERSHIP</Text>
                <Text style={styles.heroBannerTitle}>Privacy Starter Pack</Text>
                <Text style={styles.heroBannerSubtitle}>
                  VPN + Password Manager + Secure Email — complete privacy for $8.99/mo
                </Text>
                <View style={styles.heroBannerCTA}>
                  <Text style={styles.heroBannerCTAText}>Get Bundle →</Text>
                </View>
              </View>
              <Text style={styles.heroBannerEmoji}>🔐</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Category Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.label}
                onPress={() => setSelectedCategory(cat.label)}
                style={[
                  styles.categoryChip,
                  selectedCategory === cat.label && styles.categoryChipActive,
                ]}
              >
                {selectedCategory === cat.label ? (
                  <LinearGradient colors={Colors.gradientPrimary} style={styles.categoryChipGradient}>
                    <Text style={styles.categoryChipIcon}>{cat.icon}</Text>
                    <Text style={[styles.categoryChipText, styles.categoryChipTextActive]}>
                      {cat.label}
                    </Text>
                  </LinearGradient>
                ) : (
                  <>
                    <Text style={styles.categoryChipIcon}>{cat.icon}</Text>
                    <Text style={styles.categoryChipText}>{cat.label}</Text>
                  </>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Exclusive Deals */}
          {exclusiveSponsors.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>⭐ Exclusive Deals</Text>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>ONLY FOR SHIELD USERS</Text>
                </View>
              </View>
              {exclusiveSponsors.map(s => <SponsorCard key={s.id} sponsor={s} />)}
            </View>
          )}

          {/* All / Regular Deals */}
          {regularSponsors.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎯 Partner Offers</Text>
              {regularSponsors.map(s => <SponsorCard key={s.id} sponsor={s} />)}
            </View>
          )}

          {/* Become a Partner CTA */}
          <View style={styles.partnerCTA}>
            <View style={styles.partnerCTACard}>
              <Text style={styles.partnerCTAIcon}>🤝</Text>
              <Text style={styles.partnerCTATitle}>Partner With ShieldVPN</Text>
              <Text style={styles.partnerCTASubtitle}>
                Reach 500K+ privacy-conscious users. Apply for a sponsored placement.
              </Text>
              <TouchableOpacity
                style={styles.partnerCTAButton}
                onPress={() => Alert.alert('Partnership', 'Email partners@shieldvpn.com to discuss sponsorship.')}
              >
                <Text style={styles.partnerCTAButtonText}>Apply for Partnership</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Disclosure */}
          <Text style={styles.disclosure}>
            * ShieldVPN may earn affiliate commissions when you click on partner links.
            All products are independently evaluated. We only partner with services
            aligned with our privacy values. Your trust is our priority.
          </Text>

          <View style={{ height: Spacing.xxxl }} />

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  headerBadge: { marginTop: Spacing.xs },
  headerBadgeGradient: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  headerBadgeText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.8,
  },
  heroBanner: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.primary,
  },
  heroBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  heroBannerLeft: { flex: 1 },
  heroBannerTag: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
  },
  heroBannerTitle: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  heroBannerSubtitle: {
    fontSize: Typography.size.sm,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: Typography.size.sm * 1.5,
    marginBottom: Spacing.md,
  },
  heroBannerCTA: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  heroBannerCTAText: {
    color: Colors.textPrimary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  heroBannerEmoji: { fontSize: 64, marginLeft: Spacing.md },
  categoryList: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    gap: Spacing.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: 4,
  },
  categoryChipActive: { borderColor: 'transparent', padding: 0 },
  categoryChipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: 4,
  },
  categoryChipIcon: { fontSize: 14 },
  categoryChipText: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.weight.medium,
  },
  categoryChipTextActive: { color: Colors.textPrimary },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  sectionBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  sectionBadgeText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  sponsorCard: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.md,
  },
  sponsorCardGradient: { padding: Spacing.lg },
  exclusiveBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  exclusiveBadgeText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  sponsorHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  sponsorIconBg: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  sponsorIcon: { fontSize: 28 },
  sponsorHeaderText: { flex: 1 },
  sponsorName: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  sponsorTagline: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  sponsorRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sponsorStars: { color: '#FFB300', fontSize: Typography.size.sm },
  sponsorRatingValue: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  sponsorReviews: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
  },
  sponsorDescription: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.size.sm * 1.6,
    marginBottom: Spacing.md,
  },
  offerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  offerBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  offerGiftIcon: { fontSize: 22 },
  offerLabel: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  offerText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  offerBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  offerBadgeText: {
    fontSize: 10,
    fontWeight: Typography.weight.extrabold,
    letterSpacing: 0.5,
  },
  ctaButton: {
    height: 48,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  categoryTag: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
  },
  categoryTagText: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
  },
  partnerCTA: {
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  partnerCTACard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    padding: Spacing.xl,
    alignItems: 'center',
  },
  partnerCTAIcon: { fontSize: 40, marginBottom: Spacing.md },
  partnerCTATitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  partnerCTASubtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.size.sm * 1.6,
    marginBottom: Spacing.lg,
  },
  partnerCTAButton: {
    backgroundColor: Colors.primary + '20',
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  partnerCTAButtonText: {
    color: Colors.primary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
  },
  disclosure: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    lineHeight: Typography.size.xs * 1.6,
    marginBottom: Spacing.lg,
    fontStyle: 'italic',
  },
});
