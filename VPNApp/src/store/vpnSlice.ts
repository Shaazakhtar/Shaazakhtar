import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { VPNServer } from '../constants/servers';
import { SECURITY_CONFIG } from '../constants/config';

export type VPNStatus = 'disconnected' | 'connecting' | 'connected' | 'disconnecting' | 'reconnecting' | 'error';
export type VPNProtocol = 'WireGuard' | 'OpenVPN UDP' | 'OpenVPN TCP' | 'IKEv2' | 'Stealth';

export interface VPNSettings {
  protocol: VPNProtocol;
  autoConnect: boolean;
  killSwitch: boolean;
  dnsLeakProtection: boolean;
  ipv6LeakProtection: boolean;
  splitTunneling: boolean;
  obfuscation: boolean;
  doubleVPN: boolean;
  autoReconnect: boolean;
  lanAccess: boolean;
  customDNS: string;
  adBlocker: boolean;
  threatProtection: boolean;
  notifyOnConnect: boolean;
  notifyOnDisconnect: boolean;
}

export interface ConnectionStats {
  downloadBytes: number;
  uploadBytes: number;
  downloadSpeed: number; // bytes/sec
  uploadSpeed: number;   // bytes/sec
  connectedAt: string | null;
  durationSeconds: number;
  serverIP: string;
  virtualIP: string;
  ping: number;          // milliseconds
}

export interface VPNState {
  status: VPNStatus;
  selectedServer: VPNServer | null;
  previousServer: VPNServer | null;
  settings: VPNSettings;
  stats: ConnectionStats;
  error: string | null;
  isKillSwitchActive: boolean;
  realIP: string | null;
  vpnIP: string | null;
  dnsLeakDetected: boolean;
  ipv6LeakDetected: boolean;
}

const defaultSettings: VPNSettings = {
  protocol: 'WireGuard',
  autoConnect: false,
  killSwitch: true,
  dnsLeakProtection: true,
  ipv6LeakProtection: true,
  splitTunneling: false,
  obfuscation: false,
  doubleVPN: false,
  autoReconnect: true,
  lanAccess: true,
  customDNS: '',
  adBlocker: true,
  threatProtection: true,
  notifyOnConnect: true,
  notifyOnDisconnect: true,
};

const initialStats: ConnectionStats = {
  downloadBytes: 0,
  uploadBytes: 0,
  downloadSpeed: 0,
  uploadSpeed: 0,
  connectedAt: null,
  durationSeconds: 0,
  serverIP: '',
  virtualIP: '',
  ping: 0,
};

const initialState: VPNState = {
  status: 'disconnected',
  selectedServer: null,
  previousServer: null,
  settings: defaultSettings,
  stats: initialStats,
  error: null,
  isKillSwitchActive: false,
  realIP: null,
  vpnIP: null,
  dnsLeakDetected: false,
  ipv6LeakDetected: false,
};

// ─────────────────────────────────────────────
// Async Thunks
// ─────────────────────────────────────────────

export const connectVPN = createAsyncThunk(
  'vpn/connect',
  async (server: VPNServer, { rejectWithValue, dispatch }) => {
    try {
      // In production: this would call native VPN APIs
      // iOS: NEVPNManager / NetworkExtension framework
      // Android: VpnService API
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate getting a VPN IP
      const vpnIP = `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

      return {
        server,
        vpnIP,
        connectedAt: new Date().toISOString(),
        ping: server.latency + Math.floor(Math.random() * 10),
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Connection failed');
    }
  }
);

export const disconnectVPN = createAsyncThunk(
  'vpn/disconnect',
  async (_, { rejectWithValue }) => {
    try {
      // In production: calls native VPN disconnect API
      await new Promise(resolve => setTimeout(resolve, 800));
      return true;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Disconnect failed');
    }
  }
);

export const runLeakTests = createAsyncThunk(
  'vpn/leakTests',
  async (_, { rejectWithValue }) => {
    try {
      // Simulate leak tests
      await new Promise(resolve => setTimeout(resolve, 1500));
      return {
        dnsLeakDetected: false,
        ipv6LeakDetected: false,
        realIPExposed: false,
      };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// ─────────────────────────────────────────────
// Slice
// ─────────────────────────────────────────────

const vpnSlice = createSlice({
  name: 'vpn',
  initialState,
  reducers: {
    setSelectedServer: (state, action: PayloadAction<VPNServer>) => {
      state.selectedServer = action.payload;
    },
    updateSettings: (state, action: PayloadAction<Partial<VPNSettings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    updateStats: (state, action: PayloadAction<Partial<ConnectionStats>>) => {
      state.stats = { ...state.stats, ...action.payload };
    },
    incrementDuration: state => {
      if (state.status === 'connected') {
        state.stats.durationSeconds += 1;
      }
    },
    setRealIP: (state, action: PayloadAction<string>) => {
      state.realIP = action.payload;
    },
    clearError: state => {
      state.error = null;
    },
    activateKillSwitch: state => {
      state.isKillSwitchActive = true;
    },
    deactivateKillSwitch: state => {
      state.isKillSwitchActive = false;
    },
    setStatus: (state, action: PayloadAction<VPNStatus>) => {
      state.status = action.payload;
    },
    simulateSpeedUpdate: state => {
      if (state.status === 'connected') {
        // Simulate realistic network speeds
        const downloadMbps = 50 + Math.random() * 150;
        const uploadMbps = 10 + Math.random() * 40;
        state.stats.downloadSpeed = downloadMbps * 1024 * 1024 / 8;
        state.stats.uploadSpeed = uploadMbps * 1024 * 1024 / 8;
        state.stats.downloadBytes += state.stats.downloadSpeed;
        state.stats.uploadBytes += state.stats.uploadSpeed;
        state.stats.ping = (state.selectedServer?.latency || 20) + Math.floor(Math.random() * 5);
      }
    },
  },
  extraReducers: builder => {
    // Connect
    builder
      .addCase(connectVPN.pending, state => {
        state.status = 'connecting';
        state.error = null;
        state.stats = initialStats;
      })
      .addCase(connectVPN.fulfilled, (state, action) => {
        state.status = 'connected';
        state.selectedServer = action.payload.server;
        state.vpnIP = action.payload.vpnIP;
        state.stats.connectedAt = action.payload.connectedAt;
        state.stats.ping = action.payload.ping;
        state.stats.serverIP = action.payload.server.ip;
        state.stats.virtualIP = action.payload.vpnIP;
      })
      .addCase(connectVPN.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
        if (state.settings.killSwitch) {
          state.isKillSwitchActive = true;
        }
      });

    // Disconnect
    builder
      .addCase(disconnectVPN.pending, state => {
        state.status = 'disconnecting';
      })
      .addCase(disconnectVPN.fulfilled, state => {
        state.status = 'disconnected';
        state.vpnIP = null;
        state.previousServer = state.selectedServer;
        state.stats = initialStats;
        state.isKillSwitchActive = false;
      })
      .addCase(disconnectVPN.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });

    // Leak Tests
    builder
      .addCase(runLeakTests.fulfilled, (state, action) => {
        state.dnsLeakDetected = action.payload.dnsLeakDetected;
        state.ipv6LeakDetected = action.payload.ipv6LeakDetected;
      });
  },
});

export const {
  setSelectedServer,
  updateSettings,
  updateStats,
  incrementDuration,
  setRealIP,
  clearError,
  activateKillSwitch,
  deactivateKillSwitch,
  setStatus,
  simulateSpeedUpdate,
} = vpnSlice.actions;

export default vpnSlice.reducer;
