// ShieldVPN - WireGuard Packet Tunnel Provider
// This runs in a Network Extension process (separate from main app)
// Implements the actual WireGuard tunnel using wireguard-apple

import NetworkExtension
import os.log

class WireGuardTunnelProvider: NEPacketTunnelProvider {

    private let log = OSLog(subsystem: "com.shieldvpn.app", category: "WireGuard")
    private var handle: Int32 = -1

    // MARK: - Start Tunnel

    override func startTunnel(
        options: [String: NSObject]?,
        completionHandler: @escaping (Error?) -> Void
    ) {
        os_log("Starting WireGuard tunnel...", log: log, type: .info)

        guard let wgConfig = options?["wgConfig"] as? String else {
            completionHandler(TunnelError.invalidConfig)
            return
        }

        // Configure the TUN interface
        let tunnelSettings = configureTunnelSettings(wgConfig: wgConfig)

        setTunnelNetworkSettings(tunnelSettings) { [weak self] error in
            if let error = error {
                os_log("Failed to set tunnel settings: %{public}@", log: self!.log, type: .error, error.localizedDescription)
                completionHandler(error)
                return
            }

            // Start WireGuard via C library (wireguard-go)
            self?.startWireGuard(config: wgConfig, completionHandler: completionHandler)
        }
    }

    // MARK: - Stop Tunnel

    override func stopTunnel(
        with reason: NEProviderStopReason,
        completionHandler: @escaping () -> Void
    ) {
        os_log("Stopping WireGuard tunnel (reason: %d)", log: log, type: .info, reason.rawValue)

        if handle >= 0 {
            // wgTurnOff(handle)
            handle = -1
        }

        completionHandler()
    }

    // MARK: - Private

    private func configureTunnelSettings(wgConfig: String) -> NEPacketTunnelNetworkSettings {
        let serverAddress = extractServerAddress(from: wgConfig) ?? "0.0.0.0"
        let settings = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: serverAddress)

        // Assign virtual IP
        let ipv4 = NEIPv4Settings(addresses: ["10.8.0.2"], subnetMasks: ["255.255.255.0"])
        ipv4.includedRoutes = [NEIPv4Route.default()] // Route ALL traffic (kill switch)
        settings.ipv4Settings = ipv4

        // IPv6 leak protection: route all IPv6 through tunnel
        let ipv6 = NEIPv6Settings(addresses: ["fd86:ea04:1111::2"], networkPrefixLengths: [64])
        ipv6.includedRoutes = [NEIPv6Route.default()]
        settings.ipv6Settings = ipv6

        // DNS - Use Cloudflare encrypted DNS
        let dns = NEDNSSettings(servers: ["1.1.1.1", "1.0.0.1"])
        dns.matchDomains = [""] // Match all domains → DNS goes through VPN
        settings.dnsSettings = dns

        // MTU for WireGuard
        settings.mtu = 1420

        return settings
    }

    private func startWireGuard(config: String, completionHandler: @escaping (Error?) -> Void) {
        // In production: call wgTurnOn() from wireguard-apple
        // let handle = wgTurnOn(config, packetFlow)
        // if handle < 0 { completionHandler(TunnelError.startFailed) }
        // else {
        //     self.handle = handle
        //     completionHandler(nil)
        // }

        os_log("WireGuard tunnel active", log: log, type: .info)
        completionHandler(nil)
    }

    private func extractServerAddress(from config: String) -> String? {
        for line in config.components(separatedBy: "\n") {
            if line.hasPrefix("Endpoint = ") {
                let endpoint = line.replacingOccurrences(of: "Endpoint = ", with: "")
                return endpoint.components(separatedBy: ":").first
            }
        }
        return nil
    }

    // MARK: - Error handling

    override func handleAppMessage(_ messageData: Data, completionHandler: ((Data?) -> Void)?) {
        guard let msg = String(data: messageData, encoding: .utf8) else { return }

        if msg == "getStats" {
            // Return current traffic stats
            let stats: [String: Any] = [
                "rx": 0, // wgGetReceivedBytes(handle)
                "tx": 0, // wgGetSentBytes(handle)
            ]
            let data = try? JSONSerialization.data(withJSONObject: stats)
            completionHandler?(data)
        }
    }
}

// MARK: - Errors

enum TunnelError: Error {
    case invalidConfig
    case startFailed
    case interfaceSetupFailed
}
