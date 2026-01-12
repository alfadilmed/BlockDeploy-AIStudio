import React, { useState, useEffect, useMemo } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area
} from 'recharts';
import Link from '../../components/Link';
import { DUMMY_DAPPS, DAPP_ANALYTICS_DATA, DAPP_TRANSACTIONS_HISTORY } from '../../constants';
import type { DApp, Transaction } from '../../types';
import { useRouter } from '../../routing';
import { useAppContext } from '../../contexts/AppContext';
import { 
    CheckCircle2, XCircle, Loader, Layers3, ChevronRight, FileText, BarChart as BarChartIcon, 
    History, Settings, ExternalLink, Calendar, Activity, Copy, Check, AlertTriangle, 
    Trash2, CirclePause, ChevronLeft, User, Terminal, Database, Code, Play, Zap, Cpu, Bot, Search, Info, ShieldCheck, Download,
    Network, Link as LinkIcon, Save, ArrowRight
} from '../../components/icons';
import Modal from '../../components/Modal';
import CodeViewer from '../../components/CodeViewer';

const statusStyles = {
    Deployed: { icon: CheckCircle2, color: 'text-green-400', text: 'Opérationnel', glow: 'shadow-[0_0_10px_rgba(74,222,128,0.2)]' },
    'In Test': { icon: Loader, color: 'text-yellow-400', text: 'En test', glow: 'shadow-[0_0_10px_rgba(250,204,21,0.2)]' },
    Error: { icon: XCircle, color: 'text-brand-primary', text: 'Erreur', glow: 'shadow-[0_0_10px_rgba(237,71,71,0.3)]' },
    Draft: { icon: Layers3, color: 'text-brand-text-muted', text: 'Brouillon', glow: '' },
};

// --- Studio d'interaction dynamique ---
const InteractionStudio: React.FC<{ dapp: DApp }> = ({ dapp }) => {
    const { showNotification } = useAppContext();
    const [execLogs, setExecLogs] = useState<{msg: string, status: 'success' | 'error' | 'pending'}[]>([]);
    
    const runSim = (funcName: string) => {
        const newLog = { msg: `Simulation: Appel de ${funcName}()...`, status: 'pending' as const };
        setExecLogs(prev => [...prev, newLog]);
        
        setTimeout(() => {
            setExecLogs(prev => prev.map((l, i) => i === prev.length - 1 ? { ...l, msg: `Transaction confirmée sur ${dapp.chain}. Index: ${Math.floor(Math.random()*1000)}`, status: 'success' } : l));
            showNotification(`Succès de l'interaction sur ${dapp.name}`, "success");
        }, 2000);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-brand-surface border border-white/5 rounded-3xl p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Play className="w-24 h-24 text-brand-primary" />
                    </div>
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white">Interface d'Exécution</h4>
                            <p className="text-[10px] text-brand-text-muted mt-1 uppercase font-mono">Live Interactive Playground</p>
                        </div>
                        <div className="flex gap-2">
                             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]"></span>
                             <span className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest">Connecté au RPC</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FunctionCard name="mint" desc="Émission de nouveaux actifs" inputs={['to (address)', 'amount (uint256)']} onClick={() => runSim('mint')} />
                        <FunctionCard name="transfer" desc="Déplacement de liquidité" inputs={['recipient (address)', 'value (uint256)']} onClick={() => runSim('transfer')} />
                        <FunctionCard name="setPrice" desc="Mise à jour oracle (admin)" inputs={['newPrice (uint256)']} onClick={() => runSim('setPrice')} />
                        <FunctionCard name="pause" desc="Arrêt d'urgence du contrat" inputs={[]} danger onClick={() => runSim('pause')} />
                    </div>
                </div>

                <div className="bg-black rounded-2xl border border-white/5 overflow-hidden flex flex-col h-48">
                    <div className="bg-brand-surface-2/30 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <Terminal className="w-3 h-3 text-brand-primary" />
                            <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Console de Sortie</span>
                         </div>
                         <button onClick={() => setExecLogs([])} className="text-[9px] font-black text-brand-primary uppercase hover:underline">Clear Logs</button>
                    </div>
                    <div className="flex-1 p-4 font-mono text-[10px] overflow-y-auto space-y-1.5 custom-scrollbar">
                        {execLogs.length === 0 ? (
                            <p className="text-white/20 italic">En attente d'interaction...</p>
                        ) : (
                            execLogs.map((log, i) => (
                                <div key={i} className={`flex gap-2 animate-fadeIn ${log.status === 'success' ? 'text-green-400' : log.status === 'error' ? 'text-red-400' : 'text-brand-secondary'}`}>
                                    <span className="opacity-30">[{new Date().toLocaleTimeString()}]</span>
                                    <span>{log.status === 'pending' ? '○' : '●'}</span>
                                    <span>{log.msg}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
                <div className="bg-brand-surface p-6 rounded-3xl border border-white/5 shadow-xl">
                    <h4 className="text-xs font-black uppercase text-brand-secondary tracking-widest mb-6 flex items-center gap-2">
                        <Database className="w-4 h-4" /> Contract State Explorer
                    </h4>
                    <div className="space-y-3">
                        <StateVar label="Owner" value={dapp.contractAddress?.slice(0,10) + '...'} />
                        <StateVar label="Total Supply" value="1,000,000 ALPHA" />
                        <StateVar label="Paused" value="False" color="text-green-400" />
                        <StateVar label="Decimals" value="18" />
                        <button className="w-full mt-4 py-3 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-brand-surface transition-all flex items-center justify-center gap-2 rounded-xl">
                            <Activity className="w-3 h-3" /> Refresh State
                        </button>
                    </div>
                </div>

                <div className="bg-brand-primary/5 p-6 rounded-3xl border border-brand-primary/20 group hover:border-brand-primary/40 transition-all">
                    <h4 className="text-xs font-black uppercase text-brand-primary tracking-widest mb-4 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Sentinel Audit
                    </h4>
                    <p className="text-[11px] text-brand-text-muted leading-relaxed mb-4">
                        Dernière vérification du code : <span className="text-white font-bold">Aujourd'hui</span>. 
                        Aucune porte dérobée ou vulnérabilité de type ré-entrance détectée dans le bytecode actuel.
                    </p>
                    <button className="text-[10px] font-black text-brand-primary uppercase flex items-center gap-1 hover:underline">
                        Télécharger Rapport <ExternalLink className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </div>
    );
};

const FunctionCard = ({ name, desc, inputs, danger, onClick }: { name: string, desc: string, inputs: string[], danger?: boolean, onClick: () => void }) => (
    <div className={`p-4 rounded-2xl border transition-all ${danger ? 'bg-red-500/5 border-red-500/20 hover:border-red-500' : 'bg-brand-bg/50 border-white/5 hover:border-brand-primary/30'} group/func`}>
        <div className="flex justify-between items-start mb-2">
            <h5 className={`font-mono font-black text-xs ${danger ? 'text-red-400' : 'text-white'} group-hover/func:text-brand-primary`}>{name}()</h5>
            <div className="w-6 h-6 bg-brand-surface-2 rounded-lg flex items-center justify-center border border-white/5">
                {/* Fix: use ChevronRight as ChevronRightIcon is not defined and ChevronRight is already imported */}
                <ChevronRight className="w-3 h-3 text-brand-text-muted group-hover/func:text-white" />
            </div>
        </div>
        <p className="text-[9px] text-brand-text-muted uppercase mb-4 tracking-tighter">{desc}</p>
        <div className="space-y-2 mb-4">
            {inputs.map(input => (
                <input 
                    key={input}
                    type="text" 
                    placeholder={input}
                    className="w-full bg-brand-surface border border-white/5 rounded-lg px-3 py-1.5 text-[9px] font-mono text-white focus:outline-none focus:border-brand-primary transition-all"
                />
            ))}
        </div>
        <button 
            onClick={onClick}
            className={`w-full py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${danger ? 'bg-red-500 text-white' : 'bg-brand-surface-2 text-white hover:bg-white hover:text-black shadow-lg'}`}
        >
            Execute Call
        </button>
    </div>
);

const StateVar = ({ label, value, color = "text-white" }: { label: string, value: string, color?: string }) => (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 group">
        <span className="text-[10px] font-bold text-brand-text-muted uppercase tracking-tighter group-hover:text-white transition-colors">{label}</span>
        <span className={`text-[10px] font-mono font-bold ${color}`}>{value}</span>
    </div>
);

// --- Suite des composants existants ---

const OrchestratorTab: React.FC<{ dapp: DApp }> = ({ dapp }) => {
    return <InteractionStudio dapp={dapp} />;
};

const SourceTab: React.FC<{ dapp: DApp }> = ({ dapp }) => {
    const mockSolidity = `// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\n\nimport "@openzeppelin/contracts/token/ERC20/ERC20.sol";\n\ncontract ${dapp.name.replace(/\s+/g, '')} is ERC20 {\n    constructor() ERC20("${dapp.name}", "${dapp.name.substring(0,3).toUpperCase()}") {\n        _mint(msg.sender, 1000000 * 10**decimals());\n    }\n}`;
    const mockABI = `[\n  {\n    "inputs": [],\n    "name": "totalSupply",\n    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],\n    "stateMutability": "view",\n    "type": "function"\n  }\n]`;

    const [view, setView] = useState<'source' | 'abi'>('source');

    return (
        <div className="animate-fadeIn space-y-4">
            <div className="flex justify-between items-center mb-2">
                <div className="flex gap-2 p-1 bg-brand-bg rounded-lg border border-white/5">
                    <button onClick={() => setView('source')} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-md transition-all ${view === 'source' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted'}`}>Source Code</button>
                    <button onClick={() => setView('abi')} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-md transition-all ${view === 'abi' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted'}`}>JSON ABI</button>
                </div>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase text-brand-text-muted hover:text-white rounded-lg transition-all">
                    <Download className="w-3 h-3" /> Export Archive
                </button>
            </div>
            <div className="h-[500px]">
                <CodeViewer 
                    code={view === 'source' ? mockSolidity : mockABI} 
                    language={view === 'source' ? 'solidity' : 'json'} 
                    fileName={dapp.name} 
                />
            </div>
        </div>
    );
};

const DAppDetailPage: React.FC = () => {
    const { path, navigate } = useRouter();
    const { showNotification } = useAppContext();
    const [dapp, setDapp] = useState<DApp | null | undefined>(undefined);
    const [activeTab, setActiveTab] = useState('orchestrator');
    const [isModalOpen, setModalOpen] = useState(false);
    const [modalConfig, setModalConfig] = useState<{ title: string; content: React.ReactNode; icon?: React.ReactNode }>({ title: '', content: null, icon: undefined });
    
    useEffect(() => {
        const [pathname, hash] = path.split('#');
        const parts = pathname.split('/');
        const id = parts.length > 2 ? parts[2] : null;
        
        setDapp(DUMMY_DAPPS.find(d => d.id === id));
        
        if (hash && ['orchestrator', 'analytics', 'transactions', 'source', 'settings'].includes(hash)) {
            setActiveTab(hash);
        } else {
             setActiveTab('orchestrator');
        }
    }, [path]);

    const handleTabClick = (tab: string) => {
        setActiveTab(tab);
        if (dapp) {
            navigate(`/dapps/${dapp.id}#${tab}`);
        }
    };

    const handleDangerAction = (action: 'pause' | 'transfer' | 'destruct') => {
        const configs = {
            pause: {
                title: 'Mettre en pause le contrat ?',
                icon: <AlertTriangle className="text-brand-primary" />,
                content: <p className="text-brand-text-muted">La mise en pause bloquera toutes les transactions de tokens jusqu'à ce qu'il soit réactivé. Êtes-vous sûr de vouloir continuer ?</p>
            },
            transfer: {
                title: 'Transférer la propriété ?',
                icon: <AlertTriangle className="text-brand-primary" />,
                content: <div className="space-y-4">
                    <p className="text-brand-text-muted">Vous perdrez le contrôle total de ce contrat. Entrez la nouvelle adresse du propriétaire ci-dessous.</p>
                    <input type="text" placeholder="0x..." className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
            },
            destruct: {
                title: 'Auto-détruire le contrat ?',
                icon: <AlertTriangle className="text-brand-primary" />,
                content: <p className="text-brand-text-muted">Cette action est <strong className="text-brand-primary">IRRÉVERSIBLE</strong>. Le contrat sera retiré de la blockchain et tous les fonds restants seront perdus s'ils ne sont pas envoyés à une adresse de retrait.</p>
            }
        };
        setModalConfig(configs[action]);
        /* Fix: Corrected name of the state setter from 'setIsModalOpen' to 'setModalOpen' */
        setModalOpen(true);
    };

    const handleUpdateContractAddress = (newAddress: string) => {
        if (dapp) {
            showNotification(`Registry mis à jour : contrat lié à ${newAddress.slice(0, 10)}...`, 'success');
        }
    };

    const confirmAction = () => {
        showNotification('Action confirmée dans la zone de danger !', 'error');
        /* Fix: Corrected name of the state setter from 'setIsModalOpen' to 'setModalOpen' */
        setModalOpen(false);
    }

    if (dapp === undefined) {
        return <div className="flex items-center justify-center py-40"><Loader className="w-10 h-10 animate-spin text-brand-primary" /></div>;
    }
    if (dapp === null) {
        return <div className="text-center py-20 text-brand-text-muted font-orbitron font-black uppercase tracking-widest">Asset Not Found</div>;
    }

    const { icon: StatusIcon, color: statusColor, text: statusText, glow } = statusStyles[dapp.status];

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto space-y-6">
            <header className="bg-brand-surface p-8 rounded-3xl border border-white/5 relative overflow-hidden shadow-enterprise">
                <div className={`absolute top-0 left-0 w-full h-1 bg-current ${statusColor} opacity-50`}></div>
                
                <div className="flex items-center text-[10px] font-black text-brand-text-muted uppercase tracking-[0.3em] mb-6">
                    <Link href="/MyDappsPage" className="hover:text-brand-primary transition-colors">Unified Inventory</Link>
                    <ChevronRight className="w-3 h-3 mx-2 opacity-30" />
                    <span className="text-white opacity-100">{dapp.name}</span>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-6">
                        <div className={`w-20 h-20 bg-brand-bg border border-white/10 rounded-2xl flex items-center justify-center text-4xl font-orbitron font-bold text-brand-primary ${glow}`}>
                            {dapp.name.charAt(0)}
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-white tracking-tighter leading-none mb-3">{dapp.name}</h1>
                            <div className="flex items-center gap-3">
                                <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full flex items-center gap-1.5 ${statusColor} bg-white/5 border border-current/20`}>
                                    <StatusIcon className={`w-3 h-3 ${dapp.status === 'In Test' ? 'animate-spin' : ''}`} />
                                    {statusText}
                                </span>
                                <span className="text-[10px] font-mono text-brand-text-muted bg-brand-bg px-2 py-1 rounded border border-white/5">DEPLOY_ID: {dapp.id.padStart(4, '0')}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-brand-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:shadow-glow-primary transition-all active:scale-95">
                            <Zap className="w-4 h-4" /> Force Sync
                        </button>
                        <a href={`https://etherscan.io/address/${dapp.contractAddress}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-5 py-2.5 bg-brand-surface-2 border border-white/10 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:border-brand-secondary transition-all">
                            Explorer <ExternalLink className="w-4 h-4" />
                        </a>
                    </div>
                </div>
            </header>

            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={FileText} title="Contract Address" value={dapp.contractAddress || "0x00...000"} canCopy copyLabel="Contract Address" />
                <StatCard icon={Network} title="Infrastructure" value={dapp.chain} />
                <StatCard icon={Calendar} title="Registry Date" value="2024-05-25" />
                <StatCard icon={Activity} title="Capture Rate (30j)" value={`${dapp.holders?.toLocaleString()} Holders`} />
            </section>

            <section>
                <div className="flex items-center gap-1 bg-brand-surface-2/20 p-1.5 rounded-2xl border border-white/5 mb-6 overflow-x-auto scrollbar-hide">
                    <TabButton title="Orchestrator" icon={Terminal} active={activeTab === 'orchestrator'} onClick={() => handleTabClick('orchestrator')} />
                    <TabButton title="Analytics" icon={BarChartIcon} active={activeTab === 'analytics'} onClick={() => handleTabClick('analytics')} />
                    <TabButton title="History" icon={History} active={activeTab === 'transactions'} onClick={() => handleTabClick('transactions')} />
                    <TabButton title="Source Code" icon={Code} active={activeTab === 'source'} onClick={() => handleTabClick('source')} />
                    <TabButton title="Control Panel" icon={Settings} active={activeTab === 'settings'} onClick={() => handleTabClick('settings')} />
                </div>
                
                <div className="bg-brand-surface p-8 rounded-3xl border border-white/5 shadow-enterprise min-h-[600px]">
                    {activeTab === 'orchestrator' && <OrchestratorTab dapp={dapp} />}
                    {activeTab === 'analytics' && <AnalyticsTab />}
                    {activeTab === 'transactions' && <TransactionsTab />}
                    {activeTab === 'source' && <SourceTab dapp={dapp} />}
                    {activeTab === 'settings' && <SettingsTab dapp={dapp} onAction={handleDangerAction} onUpdateAddress={handleUpdateContractAddress} />}
                </div>
            </section>
            
            <Modal 
                isOpen={isModalOpen} 
                /* Fix: Corrected name of the state setter from 'setIsModalOpen' to 'setModalOpen' to properly manage modal closure */
                onClose={() => setModalOpen(false)} 
                title={modalConfig.title}
                icon={modalConfig.icon}
                size="lg"
            >
                <div className="p-2">
                    {modalConfig.content}
                    <div className="flex justify-end gap-3 mt-8">
                        <button onClick={() => setModalOpen(false)} className="px-6 py-2.5 bg-brand-surface-2 border border-white/5 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all">Abort</button>
                        <button onClick={confirmAction} className="px-8 py-2.5 bg-brand-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-glow-primary transition-all">Confirm Execution</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string, canCopy?: boolean, copyLabel?: string }> = ({ icon: Icon, title, value, canCopy, copyLabel }) => {
    const { showNotification } = useAppContext();
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if(!value) return;
        navigator.clipboard.writeText(value);
        setCopied(true);
        showNotification(`${copyLabel || 'Data'} copied to clipboard.`, 'success');
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-brand-surface p-5 rounded-2xl border border-white/5 group hover:border-brand-primary/20 transition-all">
            <div className="flex items-center gap-3 mb-2">
                <Icon className="w-4 h-4 text-brand-text-muted opacity-60" />
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted">{title}</p>
            </div>
            <div className="flex items-center justify-between">
                <p className="text-sm font-mono font-bold text-white truncate pr-2">{value}</p>
                {canCopy && (
                    <button onClick={handleCopy} className="p-1.5 rounded-lg bg-white/5 text-brand-text-muted hover:text-white transition-colors">
                        {copied ? <Check className="w-3.5 h-3.5 text-green-400"/> : <Copy className="w-3.5 h-3.5"/>}
                    </button>
                )}
            </div>
        </div>
    );
};

const TabButton: React.FC<{ title: string, icon: React.ElementType, active: boolean, onClick: () => void }> = ({ title, icon: Icon, active, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-3 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${active ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:bg-brand-surface-2 hover:text-white'}`}
    >
        <Icon className="w-4 h-4"/>
        <span>{title}</span>
    </button>
);

const AnalyticsTab: React.FC = () => {
    const COLORS = ['#00F0FF', '#ED4747', '#9b59b6', '#2c2c2c'];
    return (
        <div className="animate-fadeIn space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-brand-bg/40 p-6 rounded-2xl border border-white/5">
                    <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-6">Traffic Volumetric (Global)</h4>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={DAPP_ANALYTICS_DATA.dailyVolume}>
                                <defs>
                                    <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#00F0FF" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="day" stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid #1E293B', borderRadius: '12px' }} />
                                <Area type="monotone" dataKey="volume" name="Volume" stroke="#00F0FF" fillOpacity={1} fill="url(#colorVolume)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="lg:col-span-4 bg-brand-bg/40 p-6 rounded-2xl border border-white/5">
                    <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-6">Holder Distribution</h4>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={DAPP_ANALYTICS_DATA.holderDistribution} 
                                    dataKey="value" 
                                    nameKey="name" 
                                    cx="50%" cy="50%" 
                                    innerRadius={70} 
                                    outerRadius={110} 
                                    paddingAngle={5}
                                    stroke="none"
                                >
                                    {DAPP_ANALYTICS_DATA.holderDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid #1E293B', borderRadius: '12px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TransactionsTab: React.FC = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const totalPages = Math.ceil(DAPP_TRANSACTIONS_HISTORY.length / itemsPerPage);
    const paginatedTransactions = DAPP_TRANSACTIONS_HISTORY.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="animate-fadeIn flex flex-col h-full">
            <div className="overflow-x-auto bg-brand-bg/40 rounded-2xl border border-white/5">
                 <table className="w-full text-left min-w-[900px] font-mono text-[10px]">
                    <thead className="bg-brand-surface-2/50 border-b border-white/5">
                        <tr>
                            {['Age', 'Method', 'Tx Hash', 'Block', 'From', 'To', 'Value'].map(h => (
                                <th key={h} className="p-4 font-black uppercase tracking-widest text-brand-text-muted opacity-60">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {paginatedTransactions.map((tx) => (
                            <tr key={tx.txHash} className="hover:bg-white/[0.03] transition-all">
                                <td className="p-4 text-brand-text-muted italic">{tx.age}</td>
                                <td className="p-4">
                                    <span className="bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded font-black uppercase tracking-tighter">
                                        {tx.method}
                                    </span>
                                </td>
                                <td className="p-4 text-brand-secondary hover:underline cursor-pointer font-bold">{tx.txHash}</td>
                                <td className="p-4 text-white opacity-60">{tx.block}</td>
                                <td className="p-4 text-brand-text-muted">{tx.from}</td>
                                <td className="p-4 text-brand-text-muted">{tx.to}</td>
                                <td className="p-4 font-black text-white">{tx.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className="mt-8">
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                </div>
            )}
        </div>
    )
};

const SettingsTab: React.FC<{ dapp: DApp, onAction: (action: any) => void, onUpdateAddress: (addr: string) => void }> = ({ dapp, onAction, onUpdateAddress }) => {
    const [addr, setAddr] = useState(dapp.contractAddress || '');

    return (
        <div className="animate-fadeIn grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
                <h3 className="text-xl font-orbitron font-bold text-white tracking-tighter">Registry Association</h3>
                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] font-black uppercase text-brand-text-muted mb-2 block tracking-widest">Contrat On-Chain Associé</label>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={addr} 
                                onChange={e => setAddr(e.target.value)}
                                placeholder="0x..." 
                                className="flex-1 bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-mono focus:border-brand-primary outline-none transition-all" 
                            />
                            <button 
                                onClick={() => onUpdateAddress(addr)}
                                className="px-4 py-3 bg-brand-surface-2 border border-white/10 rounded-xl text-white hover:bg-brand-primary hover:text-black transition-all"
                                title="Sauvegarder l'adresse"
                            >
                                <Save className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-[9px] text-brand-text-muted mt-2">L'adresse du contrat définit quel actif Sentinel surveille pour ce déploiement.</p>
                    </div>

                    <div>
                        <label className="text-[10px] font-black uppercase text-brand-text-muted mb-2 block tracking-widest">Metadata Proxy Endpoint</label>
                        <input type="text" defaultValue="https://api.blockdeploy.io/v1/metadata/..." className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-mono" />
                    </div>
                </div>
                
                <h3 className="text-xl font-orbitron font-bold text-white tracking-tighter pt-4">Module Permissions</h3>
                <div className="space-y-3">
                    {['Minting Capability', 'Burning Function', 'Role-Based Access'].map(m => (
                        <div key={m} className="flex justify-between items-center p-4 bg-brand-bg/50 rounded-xl border border-white/5">
                            <span className="text-xs font-bold text-white">{m}</span>
                            <div className="w-10 h-5 bg-brand-primary rounded-full relative p-1">
                                <div className="w-3 h-3 bg-black rounded-full absolute right-1"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

             <div className="bg-brand-primary/10 border border-brand-primary/50 p-8 rounded-3xl flex flex-col justify-between">
                <div>
                    <h4 className="text-2xl font-orbitron font-bold text-brand-primary flex items-center gap-3"><AlertTriangle className="w-8 h-8"/> Danger Area</h4>
                    <p className="text-brand-primary/80 mt-4 mb-8 text-sm leading-relaxed">
                        Ces opérations bypassent les contrôles Sentinel standards. Une fois validées, elles sont irrémédiables sur le Mainnet.
                    </p>
                </div>
                <div className="space-y-3">
                    <button onClick={() => onAction("pause")} className="w-full flex items-center justify-between p-4 bg-brand-surface hover:bg-brand-primary/20 text-white rounded-xl border border-white/10 hover:border-brand-primary/50 transition-all group">
                        <div className="text-left">
                            <h5 className="font-black uppercase tracking-widest text-[11px] flex items-center gap-2 group-hover:text-brand-primary transition-colors"><CirclePause className="w-4 h-4"/> Emergency Stop</h5>
                            <p className="text-[9px] text-brand-text-muted mt-1">Suspend all contract logic immediately.</p>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-30" />
                    </button>
                    <button onClick={() => onAction("transfer")} className="w-full flex items-center justify-between p-4 bg-brand-surface hover:bg-brand-primary/20 text-white rounded-xl border border-white/10 hover:border-brand-primary/50 transition-all group">
                        <div className="text-left">
                            <h5 className="font-black uppercase tracking-widest text-[11px] flex items-center gap-2 group-hover:text-brand-primary transition-colors"><User className="w-4 h-4"/> Ownership Migration</h5>
                            <p className="text-[9px] text-brand-text-muted mt-1">Transfer control to a multi-sig or cold vault.</p>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-30" />
                    </button>
                    <button onClick={() => onAction("destruct")} className="w-full flex items-center justify-between p-4 bg-brand-surface hover:bg-brand-primary/20 text-white rounded-xl border border-white/10 hover:border-brand-primary/50 transition-all group">
                        <div className="text-left">
                            <h5 className="font-black uppercase tracking-widest text-[11px] flex items-center gap-2 group-hover:text-brand-primary transition-colors"><Trash2 className="w-4 h-4"/> Self-Destruct</h5>
                            <p className="text-[9px] text-brand-text-muted mt-1">Wipe contract state and recover residual ETH.</p>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-30" />
                    </button>
                </div>
            </div>
        </div>
    )
};

const Pagination: React.FC<{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }> = ({ currentPage, totalPages, onPageChange }) => {
    return (
        <div className="flex items-center justify-center gap-4">
            <button 
                onClick={() => onPageChange(currentPage - 1)} 
                disabled={currentPage === 1} 
                className="p-2 bg-brand-surface border border-white/5 rounded-xl disabled:opacity-30 hover:border-brand-primary transition-all"
            >
                <ChevronLeft className="w-4 h-4"/>
            </button>
            <span className="text-[10px] font-mono font-black text-white px-4 py-2 bg-brand-bg rounded-xl border border-white/5">
                PAGE {currentPage.toString().padStart(2, '0')} / {totalPages.toString().padStart(2, '0')}
            </span>
            <button 
                onClick={() => onPageChange(currentPage + 1)} 
                disabled={currentPage === totalPages} 
                className="p-2 bg-brand-surface border border-white/5 rounded-xl disabled:opacity-30 hover:border-brand-primary transition-all"
            >
                <ChevronRight className="w-4 h-4"/>
            </button>
        </div>
    );
};

export default DAppDetailPage;
