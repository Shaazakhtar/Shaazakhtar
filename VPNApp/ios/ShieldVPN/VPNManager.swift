// ShieldVPN - iOS VPN Manager
// Uses Apple's NetworkExtension framework (NEVPNManager & NEPacketTunnelProvider)
// Supports WireGuard (via wireguard-apple), IKEv2, and OpenVPN

import Foundation
import NetworkExtension
import Security

// MARK: - VPN Status

public enum VPNConnectionStatus {
    case disconnected
    case connecting
    case connected
    case disconnecting
    case reasserting
    case invalid
}

// MARK: - VPN Manager

public class ShieldVPNManager: NSObject {

    public static let shared = ShieldVPNManager()

    private var manager: NETunnelProviderManager?
    private var statusObserver: NSObjectProtocol?

    public var onStatusChanged: ((VPNConnectionStatus) -> Void)?

    private override init() {
        super.init()
        loadManager()
        observeStatus()
    }

    // MARK: - Setup

    private func loadManager() {
        NETunnelProviderManager.loadAllFromPreferences { [weak self] managers, error in
            if let error = error {
                print("[VPNManager] Load error: \(error.localizedDescription)")
                return
            }
            self?.manager = managers?.first ?? NETunnelProviderManager()
            self?.configureManager()
        }
    }

    private func configureManager() {
        guard let manager = manager else { return }

        let proto = NETunnelProviderProtocol()
        proto.providerBundleIdentifier = "com.shieldvpn.app.WireGuardExtension"
        proto.serverAddress = "ShieldVPN"
        proto.includeAllNetworks = true   // Kill switch: routes ALL traffic through VPN
        proto.excludeLocalNetworks = true // Allow LAN access

        manager.protocolConfiguration = proto
        manager.localizedDescription = "ShieldVPN"
        manager.isEnabled = true

        // On-demand rules (optional: auto-connect on untrusted networks)
        let rule = NEOnDemandRuleConnect()
        rule.interfaceTypeMatch = .wiFi
        manager.onDemandRules = [rule]
        manager.isOnDemandEnabled = false

        manager.saveToPreferences { error in
            if let error = error {
                print("[VPNManager] Save error: \(error.localizedDescription)")
            }
        }
    }

    // MARK: - Connect

    public func connect(
        serverHost: String,
        serverPort: Int,
        privateKey: String,
        serverPublicKey: String,
        dnsServers: [String] = ["1.1.1.1", "1.0.0.1"]
    ) {
        guard let manager = manager else {
            print("[VPNManager] Manager not ready")
            return
        }

        let config = buildWireGuardConfig(
            serverHost: serverHost,
            serverPort: serverPort,
            privateKey: privateKey,
            serverPublicKey: serverPublicKey,
            dnsServers: dnsServers
        )

        do {
            let session = manager.connection as! NETunnelProviderSession
            try session.startTunnel(options: [
                "wgConfig": config as NSObject
            ])
            print("[VPNManager] Connecting to \(serverHost):\(serverPort)...")
        } catch {
            print("[VPNManager] Connect error: \(error.localizedDescription)")
        }
    }

    // MARK: - Disconnect

    public func disconnect() {
        guard let manager = manager else { return }
        manager.connection.stopVPNTunnel()
        print("[VPNManager] Disconnected")
    }

    // MARK: - WireGuard Config Builder

    private func buildWireGuardConfig(
        serverHost: String,
        serverPort: Int,
        privateKey: String,
        serverPublicKey: String,
        dnsServers: [String]
    ) -> String {
        // WireGuard configuration format
        return """
        [Interface]
        PrivateKey = \(privateKey)
        Address = 10.8.0.2/24
        DNS = \(dnsServers.joined(separator: ", "))
        MTU = 1420

        [Peer]
        PublicKey = \(serverPublicKey)
        Endpoint = \(serverHost):\(serverPort)
        AllowedIPs = 0.0.0.0/0, ::/0
        PersistentKeepalive = 25
        """
    }

    // MARK: - IKEv2 Connection (alternative protocol)

    public func connectIKEv2(serverHost: String, username: String, password: String) {
        guard let manager = manager else { return }

        let proto = NEVPNProtocolIKEv2()
        proto.serverAddress = serverHost
        proto.username = username
        proto.authenticationMethod = .usernamePassword
        proto.passwordReference = storePasswordInKeychain(password)
        proto.useExtendedAuthentication = true
        proto.disconnectOnSleep = false
        proto.enableRevocationCheck = true
        proto.ikeSecurityAssociationParameters.encryptionAlgorithm = .algorithmAES256GCM
        proto.ikeSecurityAssociationParameters.integrityAlgorithm = .SHA512
        proto.ikeSecurityAssociationParameters.diffieHellmanGroup = .group20
        proto.ikeSecurityAssociationParameters.lifetimeMinutes = 60
        proto.childSecurityAssociationParameters.encryptionAlgorithm = .algorithmAES256GCM
        proto.childSecurityAssociationParameters.integrityAlgorithm = .SHA512

        let ikev2Manager = NEVPNManager.shared()
        ikev2Manager.protocolConfiguration = proto
        ikev2Manager.isEnabled = true
        ikev2Manager.localizedDescription = "ShieldVPN IKEv2"

        ikev2Manager.saveToPreferences { error in
            if error == nil {
                do {
                    try ikev2Manager.connection.startVPNTunnel()
                } catch {
                    print("[VPNManager] IKEv2 connect error: \(error)")
                }
            }
        }
    }

    // MARK: - Status Monitoring

    private func observeStatus() {
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(vpnStatusChanged),
            name: .NEVPNStatusDidChange,
            object: nil
        )
    }

    @objc private func vpnStatusChanged(notification: Notification) {
        guard let connection = notification.object as? NEVPNConnection else { return }
        let status = mapStatus(connection.status)
        print("[VPNManager] Status changed to: \(connection.status.rawValue)")
        onStatusChanged?(status)
    }

    private func mapStatus(_ status: NEVPNStatus) -> VPNConnectionStatus {
        switch status {
        case .disconnected:  return .disconnected
        case .connecting:    return .connecting
        case .connected:     return .connected
        case .disconnecting: return .disconnecting
        case .reasserting:   return .reasserting
        case .invalid:       return .invalid
        @unknown default:    return .disconnected
        }
    }

    // MARK: - Keychain

    private func storePasswordInKeychain(_ password: String) -> Data? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: "shieldvpn_vpn_password",
            kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly,
            kSecValueData as String: password.data(using: .utf8)!
        ]

        SecItemDelete(query as CFDictionary)
        let status = SecItemAdd(query as CFDictionary, nil)

        if status == errSecSuccess {
            var item: AnyObject?
            let searchQuery: [String: Any] = [
                kSecClass as String: kSecClassGenericPassword,
                kSecAttrAccount as String: "shieldvpn_vpn_password",
                kSecReturnPersistentRef as String: true
            ]
            SecItemCopyMatching(searchQuery as CFDictionary, &item)
            return item as? Data
        }
        return nil
    }

    // MARK: - Kill Switch

    /// Enables the kill switch: routes all traffic through VPN.
    /// If VPN drops, internet is blocked until VPN reconnects.
    public func enableKillSwitch() {
        guard let manager = manager else { return }
        if let proto = manager.protocolConfiguration as? NETunnelProviderProtocol {
            proto.includeAllNetworks = true
            manager.protocolConfiguration = proto
            manager.saveToPreferences(completionHandler: nil)
            print("[VPNManager] Kill switch ENABLED")
        }
    }

    public func disableKillSwitch() {
        guard let manager = manager else { return }
        if let proto = manager.protocolConfiguration as? NETunnelProviderProtocol {
            proto.includeAllNetworks = false
            manager.protocolConfiguration = proto
            manager.saveToPreferences(completionHandler: nil)
            print("[VPNManager] Kill switch disabled")
        }
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }
}
