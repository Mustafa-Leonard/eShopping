import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Globe, Truck, MapPin, ShieldCheck,
    Plus, RefreshCw,
    Settings, Plane, Ship
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface CarrierNode {
    id: string;
    name: string;
    type: 'AIR' | 'SEA' | 'LAND';
    status: 'ACTIVE' | 'MAINTENANCE' | 'OFFLINE';
    latency: string;
    load: number;
    zones: string[];
}

const INITIAL_NODES: CarrierNode[] = [
    { id: 'NCR-001', name: 'Global Aero-Express', type: 'AIR', status: 'ACTIVE', latency: '24ms', load: 42, zones: ['EMEA', 'APAC', 'AMER'] },
    { id: 'NCR-002', name: 'Oceanic Freight Matrix', type: 'SEA', status: 'ACTIVE', latency: '156ms', load: 78, zones: ['GLOBAL'] },
    { id: 'NCR-003', name: 'Terran Logistics Hub', type: 'LAND', status: 'MAINTENANCE', latency: '4ms', load: 12, zones: ['LOCAL', 'REGIONAL'] },
];

export const AdminShipping = () => {
    const [nodes] = useState<CarrierNode[]>(INITIAL_NODES);
    const [syncing, setSyncing] = useState(false);

    const handleSync = () => {
        setSyncing(true);
        setTimeout(() => {
            setSyncing(false);
            toast.success('Global Logistics Nodes Synchronized');
        }, 1500);
    };

    return (
        <div className="space-y-16 page-transition pb-32">
            {/* Command Header */}
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl border-4 border-white dark:border-white/10">
                            <Globe size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-indigo-500/5 border-2 border-indigo-500/10 flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Global Nexus Uplink Active</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Global Fulfillment.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Universal orchestration of logistical nodes and carrier matrices. Monitor latency, throughput, and zone coverage across the entire supply chain network.
                    </p>
                </div>

                <div className="flex items-center gap-8 shrink-0">
                    <button onClick={handleSync} className="w-20 h-20 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all group active:scale-95">
                        <RefreshCw size={28} className={syncing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                    </button>
                    <button className="btn-primary-premium h-20 px-14 rounded-[2rem] shadow-2xl shadow-indigo-500/20 text-xs font-black uppercase tracking-widest flex items-center gap-5">
                        <Plus size={24} />
                        Register Node
                    </button>
                </div>
            </header>

            {/* Carrier Node Matrix */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
                {nodes.map((node, i) => (
                    <motion.div
                        key={node.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="premium-card p-12 group relative overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02]"
                    >
                        <div className="absolute top-0 right-0 p-10 opacity-[0.02] group-hover:opacity-[0.05] transition-all">
                            {node.type === 'AIR' ? <Plane size={140} /> : node.type === 'SEA' ? <Ship size={140} /> : <Truck size={140} />}
                        </div>

                        <div className="flex items-center justify-between mb-10">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center border-2 border-white dark:border-white/10 bg-slate-900 text-white">
                                {node.type === 'AIR' ? <Plane size={32} /> : node.type === 'SEA' ? <Ship size={32} /> : <Truck size={32} />}
                            </div>
                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border-2 ${node.status === 'ACTIVE' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/5 text-amber-500 border-amber-500/20'}`}>
                                {node.status}
                            </div>
                        </div>

                        <div className="mb-10">
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">{node.name}</h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Node ID: {node.id}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mb-10">
                            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Latency</p>
                                <p className="text-xl font-black text-slate-900 dark:text-white tabular-nums">{node.latency}</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Node Load</p>
                                <p className="text-xl font-black text-slate-900 dark:text-white tabular-nums">{node.load}%</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <MapPin size={12} className="text-indigo-500" /> Coverage Matrix
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {node.zones.map(z => (
                                    <span key={z} className="px-3 py-1 bg-slate-100 dark:bg-white/5 rounded-lg text-[9px] font-black text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 uppercase tracking-tighter">
                                        {z}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-slate-50 dark:border-white/[0.05] flex items-center justify-between">
                            <button className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 hover:text-indigo-400 transition-colors">Route Config</button>
                            <Settings size={18} className="text-slate-300 hover:text-indigo-600 transition-colors cursor-pointer" />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Zone Map Area */}
            <div className="premium-card p-14 border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] relative overflow-hidden group">
                <div className="flex flex-col xl:flex-row gap-16">
                    <div className="xl:w-1/3 space-y-10">
                        <div>
                            <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-2">Nexus Coverage.</h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Universal Reach Index: 99.4%</p>
                        </div>

                        <div className="space-y-6">
                            {[
                                { label: 'EMEA Cluster', status: 'Optimal', throughput: '4.2TB/s' },
                                { label: 'AMER Matrix', status: 'Optimal', throughput: '8.1TB/s' },
                                { label: 'APAC Network', status: 'Optimal', throughput: '3.9TB/s' },
                            ].map((z, i) => (
                                <div key={i} className="p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 flex items-center justify-between group/row hover:border-indigo-500/30 transition-all">
                                    <div>
                                        <p className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-1">{z.label}</p>
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{z.status}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xl font-black text-indigo-600 tabular-nums">{z.throughput}</p>
                                        <div className="w-12 h-1 bg-indigo-500/20 rounded-full mt-2 overflow-hidden">
                                            <div className="h-full bg-indigo-500 w-2/3" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="xl:w-2/3 rounded-[3rem] bg-slate-900 border-4 border-white dark:border-white/10 relative overflow-hidden min-h-[500px]">
                        <div className="absolute inset-0 opacity-40">
                            {[...Array(20)].map((_, i) => (
                                <div key={i} className="absolute border-t border-white/10 w-full" style={{ top: `${i * 5}%` }} />
                            ))}
                            {[...Array(20)].map((_, i) => (
                                <div key={i} className="absolute border-l border-white/10 h-full" style={{ left: `${i * 5}%` }} />
                            ))}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="relative">
                                <div className="w-[400px] h-[400px] bg-indigo-500/20 rounded-full blur-[100px] animate-pulse" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Globe size={160} className="text-indigo-500/20" />
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-10 left-10 p-6 rounded-2xl bg-white/5 backdrop-blur-3xl border border-white/10 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Nodes Synchronized</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
                                <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Fulfillment Active</span>
                            </div>
                        </div>
                        <div className="absolute bottom-10 right-10 flex gap-4">
                            <div className="px-6 py-3 rounded-xl bg-white/10 backdrop-blur-xl border border-white/10 text-[9px] font-black text-white uppercase tracking-widest">
                                LATENCY: LOW
                            </div>
                            <div className="px-6 py-3 rounded-xl bg-white text-slate-900 font-black text-[9px] uppercase tracking-widest">
                                RE-CALIBRATE HUB
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Logistics Summary Footer */}
            <div className="premium-card p-16 bg-slate-900 border-none relative overflow-hidden group">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500 rounded-full blur-[200px] -translate-y-1/2 translate-x-1/2" />
                </div>

                <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 text-center xl:text-left">
                    <div className="max-w-4xl">
                        <div className="flex items-center justify-center xl:justify-start gap-8 mb-8">
                            <div className="w-20 h-20 rounded-[2.5rem] bg-emerald-500/10 text-emerald-500 flex items-center justify-center shadow-2xl backdrop-blur-3xl border-2 border-emerald-500/20">
                                <ShieldCheck size={48} />
                            </div>
                            <h4 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Logistical Integrity 100%.</h4>
                        </div>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-3xl mx-auto xl:mx-0">
                            Global fulfillment protocols are operating at maximum fidelity. Universal routing optimization is active across <span className="text-emerald-500 font-bold">142 terminal nodes</span>.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-8 shrink-0 w-full sm:w-auto">
                        <button className="h-20 px-14 rounded-2xl border-2 border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all">Audit Freight Ledger</button>
                        <button className="h-20 px-16 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-emerald-500/20">Global Nexus</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminShipping;
