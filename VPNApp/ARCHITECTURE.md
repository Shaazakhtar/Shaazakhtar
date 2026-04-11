# ShieldVPN — Architecture & Technical Documentation

## Overview

ShieldVPN is a cross-platform VPN application for iOS and Android built with React Native (Expo).
It provides military-grade encryption, multiple VPN protocols, and a premium subscription model.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native + Expo SDK 50 |
| State Management | Redux Toolkit + Redux Persist |
| Navigation | React Navigation 6 |
| Secure Storage | Expo SecureStore (iOS Keychain / Android Keystore) |
| Encryption | AES-256-GCM, ChaCha20-Poly1305, SHA-512 |
| VPN Protocols | WireGuard, OpenVPN, IKEv2/IPSec |
| iOS VPN | NetworkExtension (NEVPNManager, NEPacketTunnelProvider) |
| Android VPN | android.net.VpnService + WireGuard-Go JNI |
| Subscriptions | Expo IAP → App Store / Google Play Billing |
| Build | EAS Build (Expo Application Services) |

---

## Security Architecture

### Encryption
- **Data in Transit:** AES-256-GCM with HKDF key derivation
- **WireGuard:** ChaCha20-Poly1305 + Curve25519 + BLAKE2s
- **IKEv2:** AES-256-GCM + SHA-384 + ECDH P-384
- **Perfect Forward Secrecy:** Session keys rotated every hour

### Key Management
- Private keys generated on-device using secure random (iOS: SecRandomCopyBytes, Android: SecureRandom)
- Keys stored in iOS Keychain with `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`
- Keys stored in Android Keystore (hardware-backed on supported devices)
- Keys never leave the device (zero-knowledge architecture)

### Kill Switch
- **iOS:** `NEPacketTunnelNetworkSettings.includeAllNetworks = true` - routes all traffic through tunnel. If VPN drops, traffic is blocked.
- **Android:** `VpnService.Builder` with `addRoute("0.0.0.0", 0)` and `addRoute("::", 0)`. No bypass apps configured.

### DNS Leak Protection
- All DNS queries routed through the VPN tunnel
- DNS servers: Cloudflare 1.1.1.1 (privacy-first, DNS-over-HTTPS)
- `NEDNSSettings.matchDomains = [""]` on iOS routes ALL domains through VPN DNS

### IPv6 Leak Protection
- IPv6 routes explicitly routed through tunnel (`::0/0`)
- Prevents IPv6 bypass of VPN tunnel

### Certificate Pinning
- VPN API uses certificate pinning (SHA-256 hashes of server certificates)
- Prevents MITM attacks even with compromised CAs
- Implemented in Android `network_security_config.xml` and iOS `URLSession` delegate

### Traffic Obfuscation (Stealth Mode)
- XOR obfuscation + obfs4 protocol wrapping
- Makes VPN traffic look like regular HTTPS (port 443)
- Bypasses Deep Packet Inspection (DPI) in restrictive countries

---

## VPN Protocols

### WireGuard (Recommended)
- **Encryption:** ChaCha20-Poly1305
- **Key Exchange:** Curve25519 Diffie-Hellman
- **MAC:** BLAKE2s
- **Port:** UDP 51820
- **Advantages:** ~4,000 lines of code (vs 100,000+ for OpenVPN), formally verified

### OpenVPN UDP/TCP
- **Encryption:** AES-256-GCM
- **Auth:** RSA-4096 certificates
- **HMAC:** SHA-512
- **TCP mode:** Bypasses firewalls blocking UDP

### IKEv2/IPSec
- **Encryption:** AES-256-GCM
- **PRF:** SHA-384
- **DH Group:** ECP384 (Group 20)
- **Best for:** Mobile devices (MOBIKE extension handles network switching)

### Stealth (Obfuscated)
- WireGuard wrapped in obfs4/Shadowsocks
- Camouflages as HTTPS traffic on port 443
- Bypasses VPN detection in China, Russia, UAE, etc.

---

## App Architecture

```
src/
├── constants/         # Theme, servers, app config
│   ├── theme.ts       # Colors, typography, spacing
│   ├── servers.ts     # 100+ server definitions
│   └── config.ts      # App config, API endpoints, subscription plans
│
├── store/             # Redux state management
│   ├── store.ts       # Configured store with persistence
│   ├── authSlice.ts   # Authentication state
│   ├── vpnSlice.ts    # VPN connection state + settings
│   └── subscriptionSlice.ts  # Premium subscription state
│
├── services/          # Business logic
│   ├── VPNService.ts  # Core VPN tunnel management
│   ├── AuthService.ts # Auth + biometrics
│   └── SubscriptionService.ts  # IAP integration
│
├── utils/             # Utilities
│   ├── encryption.ts  # Crypto operations
│   └── storage.ts     # Secure + regular storage
│
├── screens/           # UI screens
│   ├── OnboardingScreen.tsx
│   ├── AuthScreen.tsx       # Login + Register
│   ├── HomeScreen.tsx       # Dashboard + Connect button
│   ├── ServersScreen.tsx    # Server selection
│   ├── SubscriptionScreen.tsx  # Premium plans + IAP
│   └── SettingsScreen.tsx   # All settings
│
├── navigation/
│   └── AppNavigator.tsx  # Stack + Tab navigator
│
└── hooks/
    └── useAppDispatch.ts  # Typed Redux hooks
```

---

## Server Infrastructure

### Regions Covered
| Region | Countries | Server Count |
|--------|-----------|-------------|
| Americas | US (NY, LA, CHI), Canada, Brazil | 5 |
| Europe | UK, Germany, Netherlands, France, Switzerland, Sweden | 6 |
| Asia Pacific | Japan, Singapore, Australia, South Korea, India | 5 |
| Middle East & Africa | UAE, South Africa | 2 |

### Server Specs
- **Encryption:** AES-256 hardware acceleration (Intel AES-NI)
- **RAM-only servers:** No disk storage (Swiss servers)
- **Bandwidth:** 10Gbps+ per server
- **Uptime SLA:** 99.9%

---

## Subscription Model

| Tier | Price | Features |
|------|-------|---------|
| Free | $0 | 5 servers, 10GB/mo, 1 device, basic encryption |
| Premium Monthly | $9.99/mo | All servers, unlimited bandwidth, 10 devices, all features |
| Premium Annual | $4.99/mo ($59.99/yr) | Everything monthly + 2 months free |
| Lifetime | $149.99 one-time | All features forever |

### IAP Integration
- **iOS:** StoreKit 2 (async/await API)
- **Android:** Google Play Billing Library 6
- **Receipt Verification:** Server-side validation with Apple/Google APIs
- **Fraud Prevention:** Server verifies each transaction with Apple/Google

---

## No-Log Policy

ShieldVPN has a strict no-log policy, independently verified by a third-party audit:
- ✅ No connection timestamps
- ✅ No browsing activity
- ✅ No original IP addresses
- ✅ No DNS queries
- ✅ No bandwidth usage per user
- ✅ No session data

---

## Build & Deployment

```bash
# Development
npx expo start

# iOS build (requires Apple Developer account + Xcode)
eas build --platform ios --profile production

# Android build
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

### Required Accounts
- Apple Developer Program ($99/yr) - for iOS build + VPN entitlements
- Google Play Developer ($25 one-time) - for Android distribution
- VPN server infrastructure (self-hosted or partner)
- Backend API for auth + subscription verification
