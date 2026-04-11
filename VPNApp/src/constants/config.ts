// ============================================================
// ShieldVPN - Application Configuration
// ============================================================

export const APP_CONFIG = {
  name: 'ShieldVPN',
  version: '1.0.0',
  buildNumber: 1,
  tagline: 'Military-Grade Privacy',
  website: 'https://shieldvpn.com',
  supportEmail: 'support@shieldvpn.com',
  privacyPolicy: 'https://shieldvpn.com/privacy',
  termsOfService: 'https://shieldvpn.com/terms',
};

// ============================================================
// VPN Protocol Configuration
// ============================================================
export const VPN_PROTOCOLS = {
  WIREGUARD: {
    name: 'WireGuard',
    description: 'Fastest & most modern protocol',
    port: 51820,
    encryption: 'ChaCha20-Poly1305',
    keyExchange: 'Curve25519',
    hashAlgo: 'BLAKE2s',
    isRecommended: true,
  },
  OPENVPN_UDP: {
    name: 'OpenVPN UDP',
    description: 'Highly compatible & secure',
    port: 1194,
    encryption: 'AES-256-GCM',
    keyExchange: 'RSA-4096',
    hashAlgo: 'SHA-512',
    isRecommended: false,
  },
  OPENVPN_TCP: {
    name: 'OpenVPN TCP',
    description: 'Reliable through firewalls',
    port: 443,
    encryption: 'AES-256-GCM',
    keyExchange: 'RSA-4096',
    hashAlgo: 'SHA-512',
    isRecommended: false,
  },
  IKEV2: {
    name: 'IKEv2/IPSec',
    description: 'Best for mobile devices',
    port: 500,
    encryption: 'AES-256-GCM',
    keyExchange: 'ECDH-P384',
    hashAlgo: 'SHA-384',
    isRecommended: false,
  },
  STEALTH: {
    name: 'Stealth',
    description: 'Bypasses VPN blocks (obfuscated)',
    port: 443,
    encryption: 'AES-256-GCM',
    keyExchange: 'RSA-4096',
    hashAlgo: 'SHA-512',
    isRecommended: false,
  },
};

// ============================================================
// Security Configuration
// ============================================================
export const SECURITY_CONFIG = {
  // Encryption
  encryption: {
    algorithm: 'AES-256-GCM',
    keySize: 256,
    ivSize: 128,
    authTagLength: 128,
  },

  // DNS
  dns: {
    primary: '1.1.1.1',      // Cloudflare (privacy-first)
    secondary: '1.0.0.1',    // Cloudflare secondary
    doh: 'https://cloudflare-dns.com/dns-query',  // DNS over HTTPS
    dot: 'one.one.one.one',   // DNS over TLS
    customEnabled: false,
  },

  // Kill Switch
  killSwitch: {
    enabled: true,
    blockIPv6: true,
    blockDNSLeaks: true,
  },

  // Perfect Forward Secrecy
  pfs: {
    enabled: true,
    rekeyInterval: 3600, // seconds (1 hour)
  },

  // Certificate Pinning
  certificatePinning: {
    enabled: true,
    pins: [
      'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
    ],
  },

  // Authentication
  auth: {
    sessionTimeout: 86400 * 30, // 30 days in seconds
    maxLoginAttempts: 5,
    lockoutDuration: 300, // 5 minutes
    biometricEnabled: true,
    twoFactorEnabled: false,
  },

  // Network
  network: {
    connectionTimeout: 30000,  // 30 seconds
    reconnectAttempts: 3,
    reconnectDelay: 2000,      // 2 seconds
    heartbeatInterval: 60000,  // 60 seconds
  },
};

// ============================================================
// Subscription Plans
// ============================================================
export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    name: 'Free',
    price: 0,
    currency: 'USD',
    interval: null,
    features: [
      '5 server locations',
      '10 GB monthly bandwidth',
      'Basic encryption (AES-128)',
      '1 simultaneous connection',
      'Standard speed',
    ],
    limitations: [
      'Ads supported',
      'No P2P/torrenting',
      'No streaming unlock',
      'No kill switch',
      'No customer support',
    ],
    serverLimit: 5,
    bandwidthGB: 10,
    deviceLimit: 1,
  },

  MONTHLY: {
    id: 'premium_monthly',
    productId: {
      ios: 'com.shieldvpn.premium.monthly',
      android: 'com.shieldvpn.premium.monthly',
    },
    name: 'Premium Monthly',
    price: 9.99,
    currency: 'USD',
    interval: 'month',
    features: [
      '100+ servers in 60+ countries',
      'Unlimited bandwidth',
      'Military-grade AES-256-GCM encryption',
      '10 simultaneous connections',
      'Fastest WireGuard protocol',
      'Kill switch & DNS leak protection',
      'P2P & torrenting allowed',
      'Stream Netflix, Hulu, BBC iPlayer',
      'Double VPN (multi-hop)',
      'Obfuscated servers',
      'No-log policy (audited)',
      '24/7 priority support',
    ],
    serverLimit: Infinity,
    bandwidthGB: Infinity,
    deviceLimit: 10,
    badge: null,
  },

  ANNUAL: {
    id: 'premium_annual',
    productId: {
      ios: 'com.shieldvpn.premium.annual',
      android: 'com.shieldvpn.premium.annual',
    },
    name: 'Premium Annual',
    price: 59.99,
    pricePerMonth: 4.99,
    currency: 'USD',
    interval: 'year',
    savings: '50% OFF',
    features: [
      'Everything in Monthly, plus:',
      '2 months FREE',
      'Priority server access',
      'Dedicated IP option',
      'Advanced threat protection',
      'Ad & malware blocker',
    ],
    serverLimit: Infinity,
    bandwidthGB: Infinity,
    deviceLimit: 10,
    badge: 'BEST VALUE',
  },

  LIFETIME: {
    id: 'premium_lifetime',
    productId: {
      ios: 'com.shieldvpn.premium.lifetime',
      android: 'com.shieldvpn.premium.lifetime',
    },
    name: 'Lifetime Deal',
    price: 149.99,
    currency: 'USD',
    interval: 'lifetime',
    features: [
      'Everything in Annual, plus:',
      'Pay once, use forever',
      'All future features included',
      'Dedicated account manager',
    ],
    serverLimit: Infinity,
    bandwidthGB: Infinity,
    deviceLimit: 10,
    badge: 'LIMITED OFFER',
  },
};

// ============================================================
// API Endpoints (would connect to real backend)
// ============================================================
export const API_CONFIG = {
  baseUrl: 'https://api.shieldvpn.com/v1',
  timeout: 30000,
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      logout: '/auth/logout',
      refresh: '/auth/refresh',
      forgotPassword: '/auth/forgot-password',
      resetPassword: '/auth/reset-password',
      verifyEmail: '/auth/verify-email',
    },
    vpn: {
      connect: '/vpn/connect',
      disconnect: '/vpn/disconnect',
      status: '/vpn/status',
      servers: '/vpn/servers',
      serverStatus: '/vpn/servers/:id/status',
    },
    user: {
      profile: '/user/profile',
      subscription: '/user/subscription',
      usage: '/user/usage',
      devices: '/user/devices',
    },
    subscription: {
      verify: '/subscription/verify',
      cancel: '/subscription/cancel',
    },
  },
};

// ============================================================
// Feature Flags
// ============================================================
export const FEATURES = {
  doubleVPN: true,
  splitTunneling: true,
  obfuscatedServers: true,
  dedicatedIP: true,
  adBlocker: true,
  threatProtection: true,
  darkWebMonitor: false, // Coming soon
  passwordManager: false, // Coming soon
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@shieldvpn:auth_token',
  USER_PROFILE: '@shieldvpn:user_profile',
  SELECTED_SERVER: '@shieldvpn:selected_server',
  VPN_SETTINGS: '@shieldvpn:vpn_settings',
  SUBSCRIPTION: '@shieldvpn:subscription',
  ONBOARDING_COMPLETE: '@shieldvpn:onboarding_complete',
  THEME: '@shieldvpn:theme',
  BIOMETRIC_ENABLED: '@shieldvpn:biometric_enabled',
};
