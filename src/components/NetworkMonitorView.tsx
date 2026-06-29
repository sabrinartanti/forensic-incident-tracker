import React, { useState, useEffect, useRef } from 'react';
import { Activity, Globe, Wifi, AlertTriangle, ArrowDownUp, Radio, Play, Pause, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NetworkFlow {
  id: string;
  timestamp: string;
  sourceIP: string;
  destinationIP: string;
  isTorNode: boolean;
  protocol: 'TCP' | 'UDP' | 'HTTP' | 'DNS' | 'TLS';
  action: 'ALLOW' | 'ALERT';
  length: number; // bytes
  info: string;
  ttl: number;
  windowSize: number;
  flags: string;
  sourcePort: number;
  destPort: number;
  seqNumber?: number;
}

const INITIAL_FLOWS: NetworkFlow[] = [
  {
    id: 'flow-1',
    timestamp: new Date(Date.now() - 1000).toISOString(),
    sourceIP: '192.168.1.50',
    destinationIP: '185.220.101.5',
    isTorNode: true,
    protocol: 'TCP',
    action: 'ALERT',
    length: 512,
    info: 'Percobaan sinkronisasi keluar ke rintisan simpul Tor terpantau.',
    ttl: 64,
    windowSize: 1024,
    flags: 'SYN',
    sourcePort: 49152,
    destPort: 80
  },
  {
    id: 'flow-2',
    timestamp: new Date(Date.now() - 3000).toISOString(),
    sourceIP: '10.0.0.12',
    destinationIP: '8.8.8.8',
    isTorNode: false,
    protocol: 'DNS',
    action: 'ALLOW',
    length: 64,
    info: 'Standar resolusi nama domain kueri eksternal.',
    ttl: 128,
    windowSize: 0,
    flags: 'N/A (UDP Protocol)',
    sourcePort: 54102,
    destPort: 53
  },
  {
    id: 'flow-3',
    timestamp: new Date(Date.now() - 5000).toISOString(),
    sourceIP: '192.168.1.75',
    destinationIP: '142.250.4.101',
    isTorNode: false,
    protocol: 'TLS',
    action: 'ALLOW',
    length: 4096,
    info: 'Pertukaran kunci sertifikat TLS Aman ke Google Web Services.',
    ttl: 56,
    windowSize: 64240,
    flags: 'ACK',
    sourcePort: 51244,
    destPort: 443
  },
  {
    id: 'flow-4',
    timestamp: new Date(Date.now() - 8000).toISOString(),
    sourceIP: '172.16.5.99',
    destinationIP: '185.220.101.5',
    isTorNode: true,
    protocol: 'HTTP',
    action: 'ALERT',
    length: 1024,
    info: 'Aktivitas pemindaian agen pengguna mencurigakan di luar jaringan lokal.',
    ttl: 64,
    windowSize: 512,
    flags: 'PSH, ACK',
    sourcePort: 41005,
    destPort: 80
  },
  {
    id: 'flow-5',
    timestamp: new Date(Date.now() - 12000).toISOString(),
    sourceIP: '192.168.10.150',
    destinationIP: '104.244.42.1',
    isTorNode: false,
    protocol: 'TCP',
    action: 'ALLOW',
    length: 2048,
    info: 'Sesi jabat tangan TCP biasa dengan server media Twitter/X.',
    ttl: 128,
    windowSize: 16384,
    flags: 'SYN, ACK',
    sourcePort: 52912,
    destPort: 443
  },
  {
    id: 'flow-6',
    timestamp: new Date(Date.now() - 15000).toISOString(),
    sourceIP: '10.0.0.15',
    destinationIP: '192.168.1.200',
    isTorNode: false,
    protocol: 'UDP',
    action: 'ALLOW',
    length: 128,
    info: 'Aliran paket UDP internal untuk layanan sinkronisasi waktu NTP.',
    ttl: 64,
    windowSize: 0,
    flags: 'N/A (UDP Protocol)',
    sourcePort: 45214,
    destPort: 123
  }
];

const SOURCE_IPS = [
  '192.168.1.50',
  '10.0.0.12',
  '172.16.5.99',
  '192.168.10.150',
  '10.0.0.15',
  '192.168.1.100',
  '192.168.1.120',
  '172.24.12.80'
];

const DEST_IPS = [
  { ip: '185.220.101.5', isTor: true },
  { ip: '8.8.8.8', isTor: false },
  { ip: '142.250.4.101', isTor: false },
  { ip: '104.244.42.1', isTor: false },
  { ip: '192.168.1.200', isTor: false },
  { ip: '185.220.101.9', isTor: true },
  { ip: '52.217.43.20', isTor: false },
  { ip: '23.22.115.14', isTor: false }
];

const PROTOCOLS: ('TCP' | 'UDP' | 'HTTP' | 'DNS' | 'TLS')[] = ['TCP', 'UDP', 'HTTP', 'DNS', 'TLS'];

export default function NetworkMonitorView() {
  const [flows, setFlows] = useState<NetworkFlow[]>(INITIAL_FLOWS);
  const [isLive, setIsLive] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [protocolFilter, setProtocolFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [bandwidth, setBandwidth] = useState<number>(45.2);
  const [bandwidthThreshold, setBandwidthThreshold] = useState<number>(100);
  const [toasts, setToasts] = useState<{ id: string; message: string; timestamp: Date; type: 'warning' | 'info' | 'success' }[]>([]);
  const [selectedFlow, setSelectedFlow] = useState<NetworkFlow | null>(null);

  const addToast = (message: string, type: 'warning' | 'info' | 'success' = 'warning') => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1005)}`;
    setToasts((prev) => [...prev, { id, message, timestamp: new Date(), type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const prevBandwidthRef = useRef<number>(bandwidth);

  useEffect(() => {
    const prev = prevBandwidthRef.current;
    if (prev <= bandwidthThreshold && bandwidth > bandwidthThreshold) {
      addToast(
        `PERINGATAN: Penggunaan bandwidth aktif (${bandwidth} Mbps) telah melampaui ambang batas aman (${bandwidthThreshold} Mbps)!`,
        'warning'
      );
    }
    prevBandwidthRef.current = bandwidth;
  }, [bandwidth, bandwidthThreshold]);

  // Streaming state generator simulation
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Create random packet
      const source = SOURCE_IPS[Math.floor(Math.random() * SOURCE_IPS.length)];
      const destObj = DEST_IPS[Math.floor(Math.random() * DEST_IPS.length)];
      const proto = PROTOCOLS[Math.floor(Math.random() * PROTOCOLS.length)];
      const isAlert = destObj.isTor || Math.random() < 0.15;
      
      const isTcpBased = proto === 'TCP' || proto === 'TLS' || proto === 'HTTP';
      const sourcePort = isTcpBased 
        ? Math.floor(1024 + Math.random() * 64511)
        : proto === 'DNS' ? 53 : 123;
      const destPort = isTcpBased
        ? (proto === 'HTTP' ? 80 : 443)
        : proto === 'DNS' ? 53 : 123;

      const newFlow: NetworkFlow = {
        id: `flow-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        sourceIP: source,
        destinationIP: destObj.ip,
        isTorNode: destObj.isTor,
        protocol: proto,
        action: isAlert ? 'ALERT' : 'ALLOW',
        length: Math.floor(64 + Math.random() * 8000),
        ttl: Math.random() < 0.5 ? 64 : 128,
        windowSize: isTcpBased ? Math.floor(1024 + Math.random() * 64000) : 0,
        flags: isTcpBased 
          ? ['SYN', 'ACK', 'PSH, ACK', 'RST', 'FIN, ACK'][Math.floor(Math.random() * 5)]
          : 'N/A (UDP Protocol)',
        sourcePort,
        destPort,
        info: isAlert 
          ? destObj.isTor 
            ? 'Deteksi komunikasi keluar dengan Simpul Keluar Tor (Daftar Hitam Intelijen Amunisi).'
            : 'Perilaku port scanning atau payload transfer anomali terdeteksi dari penganalisis lalu lintas.'
          : 'Lalu lintas data aman reguler terpantau dan divalidasi oleh IDS.'
      };

      // Generate dynamic fluctuating bandwidth (occasionally spiking > 100 Mbps)
      const isSpike = Math.random() < 0.3; // 30% chance of high bandwidth spike
      const newBandwidth = isSpike
        ? Math.round((95 + Math.random() * 50) * 10) / 10 // Spike between 95 and 145 Mbps
        : Math.round((25 + Math.random() * 65) * 10) / 10; // Normal between 25 and 90 Mbps

      setBandwidth(newBandwidth);
      setFlows((prev) => [newFlow, ...prev.slice(0, 49)]); // Maintain max 50 logs for memory performance
    }, 2800); // Add packet every 2.8s

    return () => clearInterval(interval);
  }, [isLive, bandwidthThreshold]);

  // Clean filtered flows
  const filteredFlows = flows.filter((flow) => {
    const matchesSearch =
      flow.sourceIP.includes(searchTerm) ||
      flow.destinationIP.includes(searchTerm) ||
      flow.info.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesProtocol = protocolFilter === 'ALL' || flow.protocol === protocolFilter;
    const matchesAction = actionFilter === 'ALL' || flow.action === actionFilter;

    return matchesSearch && matchesProtocol && matchesAction;
  });

  const activeAlertsCount = flows.filter((f) => f.action === 'ALERT').length;

  return (
    <div id="network-monitor-root" className="space-y-6">
      {/* 🚀 Header: Live Network Traffic Monitor */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shrink-0">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-extrabold text-slate-800">Live Network Traffic Monitor</h2>
              {/* Pulsing Green Dot Live Streaming indicator */}
              <div className="flex items-center gap-1.5 text-[9px] font-mono font-black tracking-widest bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100 select-none uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                LIVE STREAMING
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
              Analisis forensik real-time paket jaringan masuk dan keluar. 
              Mendeteksi anomali transmisi IP, koneksi Tor, dan anomali muatan muatan siber regional.
            </p>
          </div>
        </div>

        {/* Live Simulator Control Button */}
        <button
          onClick={() => setIsLive(!isLive)}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer ${
            isLive 
              ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100/85' 
              : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
          }`}
        >
          {isLive ? (
            <>
              <Pause className="w-4 h-4" /> Pause Streaming
            </>
          ) : (
            <>
              <Play className="w-4 h-4" /> Resume Streaming
            </>
          )}
        </button>
      </div>

      {/* 📊 Metrics Summary (Mini Cards Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Active Connections */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100/50 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-slate-450 text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400">
              Active Connections
            </span>
            <p className="text-2xl font-black text-slate-800 tracking-tight">1,240</p>
            <span className="text-[10px] text-emerald-600 font-bold block">▲ 4.8% dari jam terakhir</span>
          </div>
          <div className="p-3.5 bg-slate-50 text-slate-700 border border-slate-100 rounded-xl">
            <ArrowDownUp className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Bandwidth Usage */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100/50 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between w-full">
            <div className="space-y-1.5">
              <span className="text-slate-450 text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400">
                Bandwidth Usage
              </span>
              <p className="text-2xl font-black text-slate-800 tracking-tight">{bandwidth} Mbps</p>
              <span className="text-[10px] text-slate-400 font-mono block">Pemakaian saluran regional</span>
            </div>
            <div className="p-3.5 bg-slate-50 text-slate-700 border border-slate-100 rounded-xl">
              <Wifi className={`w-5 h-5 ${bandwidth > bandwidthThreshold ? 'text-amber-500 animate-bounce' : ''}`} />
            </div>
          </div>
          
          {/* Threshold slider control & spike simulator */}
          <div className="border-t border-slate-100 pt-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-mono text-slate-400 font-bold uppercase">Toast Threshold:</span>
              <span className="font-mono text-indigo-600 font-extrabold">{bandwidthThreshold} Mbps</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="bandwidth-threshold-slider"
                type="range"
                min="40"
                max="140"
                step="5"
                value={bandwidthThreshold}
                onChange={(e) => setBandwidthThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
              <button
                onClick={() => {
                  const targetSpike = Math.round((bandwidthThreshold + 5 + Math.random() * 15) * 10) / 10;
                  setBandwidth(targetSpike);
                }}
                className="px-2 py-0.5 text-[9px] font-mono font-black bg-indigo-50 hover:bg-slate-900 hover:text-white text-indigo-700 rounded border border-indigo-150 shrink-0 transition-all cursor-pointer"
                title="Lakukan simulasi lonjakan bandwidth instan di atas ambang batas"
              >
                SPIKE
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: Unresolved Network Alerts */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100/50 flex items-center justify-between border-l-4 border-l-rose-500">
          <div className="space-y-1.5">
            <span className="text-slate-450 text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400">
              Unresolved network alerts
            </span>
            {/* Soft Red Text Color formatting applied precisely */}
            <p className="text-2xl font-black text-rose-600/90 tracking-tight">
              {activeAlertsCount > 0 ? activeAlertsCount : 3}
            </p>
            <span className="text-[10px] text-rose-500 font-bold block">Peringatan paket mencurigakan</span>
          </div>
          <div className="p-3.5 bg-rose-50 text-rose-600 border border-rose-100/60 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 🛠️ Filters Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100/50">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Quick search packet bar */}
          <div className="relative md:col-span-2">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-450">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              id="network-packet-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari IP Sumber, IP Tujuan, atau deskripsi muatan..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-850 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
            />
          </div>

          {/* Protocol Selector */}
          <div className="flex items-center gap-2 select-none">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={protocolFilter}
              onChange={(e) => setProtocolFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">Semua Protokol</option>
              <option value="TCP">TCP</option>
              <option value="UDP">UDP</option>
              <option value="HTTP">HTTP</option>
              <option value="DNS">DNS</option>
              <option value="TLS">TLS</option>
            </select>
          </div>

          {/* Action Allowed/Alert Selector */}
          <div className="flex items-center gap-2 select-none">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">Semua Tipe Aksi</option>
              <option value="ALLOW">ALLOW - Diizinkan</option>
              <option value="ALERT">ALERT - Dicurigai</option>
            </select>
          </div>

        </div>
      </div>

      {/* 📝 Live Activity Register Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm shadow-slate-100/50">
        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-indigo-500 animate-spin" style={{ animationDuration: '3s' }} />
            <div className="flex flex-col">
              <h3 className="text-xs font-extrabold text-slate-700 font-mono tracking-wider uppercase select-none">
                Live Network Flow Records ({filteredFlows.length} paket)
              </h3>
              <p className="text-[10px] text-slate-400 font-bold">
                💡 Klik baris mana saja untuk menginspeksi header paket (TTL, Windows, Flags)
              </p>
            </div>
          </div>
          
          <span className="text-[10px] font-mono font-medium text-slate-400 select-none">
            {isLive ? 'Sistem aktif mendengarkan port regional 3000...' : 'Log streaming dijeda.'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 border-b border-slate-100 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Source IP Address</th>
                <th className="py-3 px-6">Destination IP Address</th>
                <th className="py-3 px-6">Protocol</th>
                <th className="py-3 px-6">Action / Status</th>
                <th className="py-3 px-6">Panjang (Bytes)</th>
                <th className="py-3 px-6 min-w-[300px]">Detail Aliran & Keterangan Intelijen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredFlows.length > 0 ? (
                filteredFlows.map((flow) => {
                  let actionBadge = 'bg-emerald-50 text-emerald-800 border-emerald-100';
                  if (flow.action === 'ALERT') {
                    actionBadge = 'bg-rose-50 text-rose-800 border-rose-100 font-bold';
                  }

                  let protocolBadge = 'bg-slate-100 text-slate-700 border-slate-250';
                  if (flow.protocol === 'TLS' || flow.protocol === 'HTTPS') {
                    protocolBadge = 'bg-indigo-50 text-indigo-800 border-indigo-150';
                  } else if (flow.protocol === 'DNS') {
                    protocolBadge = 'bg-sky-50 text-sky-800 border-sky-150';
                  }

                  return (
                    <tr 
                      key={flow.id} 
                      onClick={() => setSelectedFlow(flow)}
                      className="hover:bg-indigo-50/40 cursor-pointer transition-all font-medium select-none group"
                      title="Klik untuk menginspeksi spesifikasi header dan metadata paket"
                    >
                      
                      {/* Dynamic readable timestamp formats */}
                      <td className="py-4.5 px-6 font-mono text-slate-400 text-[10px] select-text">
                        {new Date(flow.timestamp).toLocaleString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                        <span className="text-[8px] font-mono text-slate-300 block">
                          {new Date(flow.timestamp).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      </td>

                      {/* Source IP address node */}
                      <td className="py-4.5 px-6 font-mono text-slate-700 select-all font-bold">
                        {flow.sourceIP}
                      </td>

                      {/* Destination IP Address with RED Tor Node indicator */}
                      <td className="py-4.5 px-6 font-mono select-all">
                        <div className="flex flex-col gap-1.5">
                          <span className={`${flow.isTorNode ? 'text-red-600 font-black' : 'text-slate-700 font-bold'}`}>
                            {flow.destinationIP}
                          </span>
                          {flow.isTorNode && (
                            <span className="bg-red-500 text-white text-[8px] font-mono font-extrabold tracking-widest px-2 py-0.5 rounded-md border border-red-600/30 w-fit select-none leading-none">
                              TOR NODE
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Protocol Code Badge */}
                      <td className="py-4.5 px-6 select-none">
                        <span className={`px-2 py-0.5 rounded-lg border text-[9px] font-mono font-extrabold tracking-wider ${protocolBadge}`}>
                          {flow.protocol}
                        </span>
                      </td>

                      {/* Filter / Risk Action Status badge */}
                      <td className="py-4.5 px-6 select-none">
                        <span className={`px-2.5 py-1 rounded-lg border text-[9px] font-mono tracking-wider font-extrabold ${actionBadge}`}>
                          {flow.action}
                        </span>
                      </td>

                      {/* Length of packet bytes */}
                      <td className="py-4.5 px-6 font-mono text-slate-500 text-xs text-right pr-12">
                        {flow.length.toLocaleString()} <span className="text-[9px] text-slate-350 font-normal">B</span>
                      </td>

                      {/* Intelligence Alert Info description */}
                      <td className="py-4.5 px-6">
                        <p className={`font-sans leading-relaxed text-slate-700 ${flow.action === 'ALERT' ? 'font-semibold text-rose-950/80' : 'font-medium'}`}>
                          {flow.info}
                        </p>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-400 select-none">
                    Tidak ditemukan rekaman lalu lintas jaringan yang cocok dengan filter pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Informative Table lock card footer */}
        <div className="bg-slate-50 border-t border-slate-100 p-5 flex flex-col sm:flex-row items-center gap-3 justify-between select-none">
          <div className="flex items-center gap-2.5 text-xs text-slate-500 font-semibold">
            <Radio className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span>Aliran data bersumber dari sensor internal regional sub-node. Hub koneksi dienkripsi dengan SHA-256.</span>
          </div>
          <div className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-md border border-indigo-150 uppercase tracking-wider">
            IDS SYSTEM ONLINE
          </div>
        </div>
      </div>

      {/* Packet Technical Details Modal Container */}
      <AnimatePresence>
        {selectedFlow && (
          <div id="packet-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFlow(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden z-10"
            >
              {/* Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-500" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-800">
                      Technical Packet Inspector
                    </h3>
                    <p className="text-[10px] font-mono text-slate-400 tracking-wider">
                      FLOW_ID: {selectedFlow.id}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedFlow(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-lg leading-none"
                >
                  &times;
                </button>
              </div>

              {/* Content Panel */}
              <div className="p-6 space-y-6">
                {/* Meta details header band */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50/70 p-4 border border-slate-150 rounded-xl font-mono text-xs text-slate-650">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                      Timestamp
                    </span>
                    <span className="text-slate-700 font-semibold">
                      {new Date(selectedFlow.timestamp).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                      Protocol
                    </span>
                    <span className="text-slate-700 font-semibold flex items-center gap-1.5 mt-0.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-700 font-bold">
                        {selectedFlow.protocol}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Primary Network IP Addressing Group */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-400">
                    IP Addressing Details
                  </h4>
                  <div className="grid grid-cols-2 gap-4 bg-white border border-slate-150 p-4 rounded-xl">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                        Source (IP:Port)
                      </span>
                      <span className="font-mono text-xs text-slate-800 font-bold break-all">
                        {selectedFlow.sourceIP}
                        <span className="text-slate-400 font-normal">:</span>
                        <span className="text-indigo-600 font-extrabold">{selectedFlow.sourcePort}</span>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                        Destination (IP:Port)
                      </span>
                      <span className="font-mono text-xs text-slate-800 font-bold break-all flex flex-wrap items-center gap-1">
                        <span className={selectedFlow.isTorNode ? 'text-red-600 font-black' : 'text-slate-800'}>
                          {selectedFlow.destinationIP}
                        </span>
                        <span className="text-slate-400 font-normal">:</span>
                        <span className="text-indigo-600 font-extrabold">{selectedFlow.destPort}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Detailed packet headers metadata */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-400">
                    Packet Header Specifications
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold tracking-wider block uppercase">
                        TTL (Time To Live)
                      </span>
                      <span className="font-mono text-sm font-black text-slate-800">
                        {selectedFlow.ttl}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold tracking-wider block uppercase">
                        TCP Window Size
                      </span>
                      <span className="font-mono text-sm font-black text-slate-800">
                        {selectedFlow.windowSize.toLocaleString()}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold tracking-wider block uppercase">
                        TCP Flags
                      </span>
                      <span className="font-mono text-xs font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-md px-2 py-0.5 inline-block">
                        {selectedFlow.flags}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold tracking-wider block uppercase">
                        IP Version
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-700">
                        IPv4
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold tracking-wider block uppercase">
                        Payload Size
                      </span>
                      <span className="font-mono text-sm font-black text-emerald-700">
                        {selectedFlow.length.toLocaleString()} <span className="text-[9px] font-normal text-slate-400">B</span>
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold tracking-wider block uppercase">
                        Sequence No
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-600 block truncate">
                        {selectedFlow.seqNumber ?? (parseInt(selectedFlow.id.split('-')[1] || '123') % 1000000)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cyber Security Status Intelligence */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-400">
                    Security Analysis & Threat Intelligence
                  </h4>
                  <div className={`p-4 border rounded-xl space-y-2 ${
                    selectedFlow.action === 'ALERT'
                      ? 'bg-rose-50 border-rose-150 text-rose-950'
                      : 'bg-emerald-50 border-emerald-150 text-emerald-950'
                  }`}>
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded-md border ${
                        selectedFlow.action === 'ALERT'
                          ? 'bg-rose-100 border-rose-200 text-rose-600'
                          : 'bg-emerald-100 border-emerald-200 text-emerald-600'
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                        Risk Rating: {selectedFlow.action === 'ALERT' ? 'HIGH / INVESTIGATING' : 'LOW / SECURE'}
                      </span>
                    </div>
                    <p className="text-xs font-medium leading-relaxed">
                      {selectedFlow.info}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-slate-50 border-t border-slate-150 px-6 py-4 flex justify-end">
                <button
                  onClick={() => setSelectedFlow(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Selesai Inspeksi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Floating Toast System container */}
      <div id="network-toasts-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-[calc(100%-2rem)] sm:w-96 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ y: 50, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 35, opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="pointer-events-auto bg-slate-900/95 backdrop-blur-md border border-slate-800 text-slate-100 p-4 rounded-xl shadow-2xl flex items-start gap-3 w-full"
            >
              <div className="p-2 bg-amber-500/15 text-amber-500 rounded-lg shrink-0 border border-amber-500/10">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black tracking-wider text-amber-500 uppercase font-mono">
                    BANDWIDTH_ALERT
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {toast.timestamp.toLocaleTimeString('id-ID', { hour12: false })}
                  </span>
                </div>
                <p className="text-xs font-sans text-slate-200 leading-normal font-medium">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-slate-400 hover:text-slate-200 cursor-pointer self-start p-1 text-base leading-none"
              >
                &times;
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
