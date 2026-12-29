import React, { useState, useEffect } from 'react';
import {
  AlertTriangle, Ambulance, Bed, Cpu,
  Database, MapPin, Search, ShieldCheck,
  Sparkles, Wifi, Zap, X, Copy, Check
} from 'lucide-react';

const INITIAL_PATIENTS = [
  {
    id: 'PAT-001',
    name: 'Ananya Sharma',
    age: 62,
    condition: 'Cardiac Care',
    ward: 'Smart Home (Remote)',
    doctor: 'Dr. Vikram Mehta',
    edgeNode: 'EDGE-CHN-01',
    ambulance: 'AMB-6G-04',
    status: 'NORMAL',
    hr: 76,
    spo2: 98.2,
    glucose: 112,
    bp: 122,
    lat: 13.082712,
    lon: 80.270745,
    precisionCm: 7.4,
    latencyMs: 0.42,
    aiTip: 'Vitals stable. Maintain low-sodium Mediterranean dinner and 20 min gentle walk.',
    medication: 'Metoprolol 50mg — Next dose 8:00 PM',
    riskScore: 14,
  },
  {
    id: 'PAT-002',
    name: 'Rajesh Nair',
    age: 58,
    condition: 'Diabetes',
    ward: 'Smart Home (Remote)',
    doctor: 'Dr. Priya Iyer',
    edgeNode: 'EDGE-CHN-02',
    ambulance: 'AMB-6G-02',
    status: 'NORMAL',
    hr: 82,
    spo2: 97.5,
    glucose: 148,
    bp: 129,
    lat: 13.060421,
    lon: 80.249583,
    precisionCm: 9.1,
    latencyMs: 0.38,
    aiTip: 'Slight post-meal glucose rise. Hydrate with 300ml water and avoid refined carbs.',
    medication: 'Metformin 500mg — Taken at 2:00 PM',
    riskScore: 28,
  },
  {
    id: 'PAT-003',
    name: 'Meera Krishnan',
    age: 71,
    condition: 'Respiratory',
    ward: 'Ward B · Bed 14',
    doctor: 'Dr. Arjun Rao',
    edgeNode: 'EDGE-HOSP-B',
    ambulance: 'AMB-6G-01',
    status: 'CRITICAL',
    hr: 132,
    spo2: 89.4,
    glucose: 165,
    bp: 158,
    lat: 13.073215,
    lon: 80.260912,
    precisionCm: 5.2,
    latencyMs: 0.29,
    aiTip: 'Hypoxia & Tachycardia risk! Sit upright immediately, oxygen support initiated.',
    medication: 'Salbutamol Nebulizer — Active',
    riskScore: 86,
  },
  {
    id: 'PAT-004',
    name: 'Karthik Verma',
    age: 49,
    condition: 'Cardiac Care',
    ward: 'ICU · Bed 03',
    doctor: 'Dr. Vikram Mehta',
    edgeNode: 'EDGE-HOSP-A',
    ambulance: 'AMB-6G-04',
    status: 'NORMAL',
    hr: 68,
    spo2: 99.1,
    glucose: 104,
    bp: 118,
    lat: 13.073198,
    lon: 80.260890,
    precisionCm: 4.8,
    latencyMs: 0.31,
    aiTip: 'Post-angioplasty recovery progressing well. Continuous ECG stream nominal.',
    medication: 'Atorvastatin 40mg — Scheduled 9:00 PM',
    riskScore: 19,
  }
];

const CYPHER_PRESETS = [
  {
    label: 'Critical Alert Paths',
    query: `MATCH (p:Patient {status: 'CRITICAL'})-[:WEARS]->(w:WearableSensor)\n-[:STREAMS_TO]->(e:EdgeNode)<-[:MONITORS]-(d:Doctor)\nRETURN p, w, e, d LIMIT 25;`
  },
  {
    label: 'Nearest Smart Ambulance',
    query: `MATCH (p:Patient {id: 'PAT-003'})-[r:DISPATCH_TARGET]->(a:Ambulance)\nWHERE r.eta_mins < 5\nRETURN p.name, a.id, r.precision_cm;`
  },
  {
    label: 'BAN Security Audit',
    query: `MATCH (w:WearableSensor)-[s:SECURED_BY]->(k:HMAC_Key)\nWHERE s.verified = true\nRETURN w.id, s.latency_ms, k.protocol;`
  }
];

const CATEGORIES = [
  'All Patients', 'Critical Alerts', 'Cardiac Care', 'Diabetes', 'Respiratory', 'Neo4j Graph', 'Hospital Ops'
];

export default function App() {
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [category, setCategory] = useState('All Patients');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeCypher, setActiveCypher] = useState(CYPHER_PRESETS[0]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prev => prev.map(p => ({
        ...p,
        hr: p.status === 'CRITICAL'
          ? Math.max(122, Math.min(150, p.hr + (Math.random() > 0.5 ? 2 : -2)))
          : Math.max(62, Math.min(92, p.hr + (Math.random() > 0.5 ? 1 : -1))),
        latencyMs: Number((0.25 + Math.random() * 0.25).toFixed(2)),
        precisionCm: Number((4.5 + Math.random() * 5.0).toFixed(1)),
      })));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const injectAnomaly = () => {
    setPatients(prev => prev.map((p, idx) => idx === 0 ? {
      ...p,
      status: 'CRITICAL',
      hr: 142,
      spo2: 88.7,
      glucose: 235,
      bp: 168,
      riskScore: 91,
      aiTip: '6G THz Anomaly Detected! Acute cardiac stress spike. Smart ambulance AMB-6G-04 notified.'
    } : p));
    setToast('CRITICAL ALERT: PAT-001 (Ananya Sharma) — Sub-meter 6G coordinates routed to AMB-6G-04!');
    setTimeout(() => setToast(null), 5000);
  };

  const dispatchAmbulance = (patient) => {
    setToast(`Smart Ambulance ${patient.ambulance} dispatched to ${patient.name} (±${patient.precisionCm} cm accuracy)`);
    setTimeout(() => setToast(null), 4500);
  };

  const copyCypher = () => {
    navigator.clipboard.writeText(activeCypher.query);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const filtered = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.condition.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (category === 'Critical Alerts') return p.status === 'CRITICAL';
    if (['Cardiac Care', 'Diabetes', 'Respiratory'].includes(category)) return p.condition === category;
    return true;
  });

  const criticalCount = patients.filter(p => p.status === 'CRITICAL').length;
  const avgLatency = (patients.reduce((a, b) => a + b.latencyMs, 0) / patients.length).toFixed(2);

  return (
    <div className="min-h-screen bg-[#FAF7FF] text-[#1E1033]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-violet-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] flex items-center justify-center text-white shadow-md">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#4C1D95]">VioCare <span className="text-[#8B5CF6]">6G</span></h1>
              <p className="text-[11px] font-medium text-violet-500 -mt-1">Hospital & Neo4j Hub</p>
            </div>
          </div>

          <div className="hidden md:flex items-center bg-white border border-violet-200 rounded-full px-4 py-2 shadow-sm hover:shadow-md transition w-full max-w-md">
            <Search className="w-4 h-4 text-violet-500 mr-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient ID, condition, or wearable..."
              className="w-full text-sm bg-transparent outline-none placeholder:text-violet-300"
            />
          </div>

          <button
            onClick={injectAnomaly}
            className="flex items-center gap-2 bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] hover:from-[#4C1D95] hover:to-[#6D28D9] text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-md transition cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            <span className="hidden sm:inline">Simulate 6G Anomaly</span>
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                category === cat
                  ? 'bg-[#4C1D95] text-white shadow-sm'
                  : 'bg-violet-50 text-violet-700 hover:bg-violet-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-[#2E1065] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-violet-400/30 flex items-center gap-3 animate-bounce">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="text-sm font-medium">{toast}</p>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-8">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Avg Edge Latency', value: `${avgLatency} ms`, sub: '6G THz Slice', icon: Cpu, color: 'text-violet-700' },
            { label: 'Network Reliability', value: '99.9999%', sub: 'Zero Packet Drop', icon: Wifi, color: 'text-emerald-600' },
            { label: 'Critical Alerts', value: criticalCount, sub: 'Immediate Triage', icon: AlertTriangle, color: criticalCount > 0 ? 'text-rose-600' : 'text-violet-700' },
            { label: 'Neo4j Graph', value: '1,248', sub: 'Nodes & Relationships', icon: Database, color: 'text-[#6D28D9]' },
          ].map((kpi, i) => (
            <div key={i} className="bg-white rounded-3xl p-5 border border-violet-100 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-violet-500 uppercase tracking-wide">{kpi.label}</span>
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
              <div className="text-xs text-violet-400 mt-1">{kpi.sub}</div>
            </div>
          ))}
        </section>

        {category === 'Neo4j Graph' ? (
          <section className="bg-white rounded-3xl p-6 border border-violet-100 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#4C1D95] flex items-center gap-2">
                  <Database className="w-5 h-5 text-[#7C3AED]" /> Neo4j Knowledge Graph Explorer
                </h2>
                <p className="text-sm text-violet-500">Real-time relationships between Patients, 6G Wearables, Edge Nodes & Ambulances</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {CYPHER_PRESETS.map(p => (
                  <button
                    key={p.label}
                    onClick={() => setActiveCypher(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      activeCypher.label === p.label ? 'bg-[#6D28D9] text-white' : 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#2E1065] to-[#4C1D95] rounded-2xl p-6 overflow-x-auto">
              <svg viewBox="0 0 760 280" className="w-full min-w-[600px] h-64">
                <line x1="120" y1="140" x2="290" y2="80" stroke="#A78BFA" strokeWidth="2.5" strokeDasharray="6 4" />
                <line x1="120" y1="140" x2="290" y2="200" stroke="#F43F5E" strokeWidth="3" />
                <line x1="290" y1="80" x2="480" y2="140" stroke="#C4B5FD" strokeWidth="2" />
                <line x1="290" y1="200" x2="480" y2="140" stroke="#F43F5E" strokeWidth="2.5" />
                <line x1="480" y1="140" x2="650" y2="80" stroke="#34D399" strokeWidth="2.5" />
                <line x1="480" y1="140" x2="650" y2="200" stroke="#FBBF24" strokeWidth="2.5" />

                {[
                  { x: 120, y: 140, label: 'PAT-003', sub: 'CRITICAL', fill: '#E11D48' },
                  { x: 290, y: 80, label: 'Wearable', sub: 'ECG / SpO₂', fill: '#7C3AED' },
                  { x: 290, y: 200, label: 'HMAC-Key', sub: 'BAN Secure', fill: '#5B21B6' },
                  { x: 480, y: 140, label: 'EDGE-HOSP', sub: '0.29 ms', fill: '#6D28D9' },
                  { x: 650, y: 80, label: 'Dr. Rao', sub: 'Assigned', fill: '#059669' },
                  { x: 650, y: 200, label: 'AMB-6G-01', sub: 'ETA 3m', fill: '#D97706' },
                ].map((n, i) => (
                  <g key={i}>
                    <circle cx={n.x} cy={n.y} r="36" fill={n.fill} stroke="#F5F3FF" strokeWidth="2.5" />
                    <text x={n.x} y={n.y - 2} textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">{n.label}</text>
                    <text x={n.x} y={n.y + 13} textAnchor="middle" fill="#EDE9FE" fontSize="9">{n.sub}</text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="bg-[#1E1033] text-violet-100 rounded-2xl p-4 font-mono text-xs relative">
              <button
                onClick={copyCypher}
                className="absolute top-3 right-3 bg-violet-700 hover:bg-violet-600 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <div className="text-violet-400 mb-1">// Neo4j Cypher Query</div>
              <pre className="whitespace-pre-wrap">{activeCypher.query}</pre>
            </div>
          </section>
        ) : category === 'Hospital Ops' ? (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-violet-100 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-[#4C1D95] flex items-center gap-2"><Bed className="w-5 h-5" /> Ward Bed Occupancy</h2>
              {[
                { name: 'ICU Cardiac Wing', used: 18, total: 20 },
                { name: 'Respiratory Isolation', used: 11, total: 15 },
                { name: 'Smart Chronic Monitoring', used: 24, total: 32 },
              ].map((w, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{w.name}</span>
                    <span className="text-violet-600">{w.used}/{w.total} beds</span>
                  </div>
                  <div className="w-full h-3 bg-violet-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] rounded-full" style={{ width: `${(w.used / w.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-3xl p-6 border border-violet-100 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-[#4C1D95] flex items-center gap-2"><Ambulance className="w-5 h-5" /> 6G Smart Ambulance Fleet</h2>
              {[
                { id: 'AMB-6G-01', status: 'En Route (PAT-003)', eta: '3 mins' },
                { id: 'AMB-6G-02', status: 'Standby · Anna Nagar', eta: 'Ready' },
                { id: 'AMB-6G-04', status: 'Standby · T. Nagar', eta: 'Ready' },
              ].map((a, i) => (
                <div key={i} className="flex items-center justify-between p-3.5 rounded-2xl bg-violet-50/70">
                  <div>
                    <div className="font-bold text-sm text-[#4C1D95]">{a.id}</div>
                    <div className="text-xs text-violet-500">{a.status}</div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white text-violet-700 shadow-xs">{a.eta}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map(p => (
              <div
                key={p.id}
                onClick={() => setSelected(p)}
                className="group bg-white rounded-3xl overflow-hidden border border-violet-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition cursor-pointer"
              >
                <div className={`h-28 p-4 flex flex-col justify-between text-white ${
                  p.status === 'CRITICAL'
                    ? 'bg-gradient-to-br from-rose-600 to-violet-800'
                    : 'bg-gradient-to-br from-[#4C1D95] to-[#8B5CF6]'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">{p.id}</span>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      p.status === 'CRITICAL' ? 'bg-amber-400 text-slate-900 animate-pulse' : 'bg-emerald-400/20 text-emerald-100'
                    }`}>
                      {p.status}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{p.name}</h3>
                    <p className="text-xs text-violet-100">{p.condition} · {p.age}y</p>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-violet-50 rounded-xl p-2">
                      <span className="text-violet-400 block">Heart Rate</span>
                      <span className={`font-bold text-sm ${p.hr > 110 ? 'text-rose-600' : 'text-[#4C1D95]'}`}>{p.hr} bpm</span>
                    </div>
                    <div className="bg-violet-50 rounded-xl p-2">
                      <span className="text-violet-400 block">SpO₂</span>
                      <span className={`font-bold text-sm ${p.spo2 < 92 ? 'text-rose-600' : 'text-[#4C1D95]'}`}>{p.spo2}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-violet-500 pt-1 border-t border-violet-50">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> ±{p.precisionCm} cm</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-600"><ShieldCheck className="w-3.5 h-3.5" /> {p.latencyMs} ms</span>
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 z-50 bg-[#1E1033]/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelected(null)} className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-violet-50 cursor-pointer">
              <X className="w-5 h-5 text-violet-600" />
            </button>
            <div>
              <span className="text-xs font-bold text-[#7C3AED] uppercase">{selected.id} · {selected.ward}</span>
              <h2 className="text-2xl font-bold text-[#4C1D95]">{selected.name}</h2>
              <p className="text-sm text-violet-500">Assigned: {selected.doctor} · Edge Node: {selected.edgeNode}</p>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { l: 'HR', v: `${selected.hr}` },
                { l: 'SpO₂', v: `${selected.spo2}%` },
                { l: 'Glucose', v: `${selected.glucose}` },
                { l: 'BP', v: `${selected.bp}` },
              ].map((m, i) => (
                <div key={i} className="bg-violet-50 rounded-2xl p-2.5">
                  <div className="text-[11px] text-violet-400">{m.l}</div>
                  <div className="font-bold text-[#4C1D95]">{m.v}</div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#6D28D9]">
                <Sparkles className="w-4 h-4" /> AI Health Advisor
              </div>
              <p className="text-sm text-[#1E1033]">{selected.aiTip}</p>
              <p className="text-xs font-medium text-violet-600 pt-1">💊 {selected.medication}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-violet-500">
                <div>HMAC-SHA256 BAN Verified</div>
                <div className="font-semibold text-[#4C1D95]">6G Loc: {selected.lat}, {selected.lon}</div>
              </div>
              <button
                onClick={() => { dispatchAmbulance(selected); setSelected(null); }}
                className="bg-[#4C1D95] hover:bg-[#5B21B6] text-white text-sm font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 cursor-pointer"
              >
                <Ambulance className="w-4 h-4" /> Dispatch {selected.ambulance}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
