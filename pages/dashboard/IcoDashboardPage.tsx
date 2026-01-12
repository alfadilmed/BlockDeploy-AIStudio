
import React, { useState, useMemo } from 'react';
import Link from '../../components/Link';
import { Plus, Search, ExternalLink, CheckCircle2 as CheckCircle, Award, Shield } from '../../components/icons';
import { BLOCKCHAINS } from '../../constants';

// --- MOCK DATA ---
const userIcoProjects = [
    { name: 'ICO Vega', type: 'ICO', raised: 250, goal: 500, status: 'Active', chain: 'Ethereum' },
    { name: 'Project Delta Crowdfund', type: 'Crowdfunding', raised: 120, goal: 100, status: 'Terminé', chain: 'Polygon' },
    { name: 'Gamma Token Airdrop', type: 'Airdrop', raised: 0, goal: 0, status: 'Planifié', chain: 'BNB Chain' },
];

const publicIcoProjects = [
    { name: 'CyberChain Seed Round', type: 'ICO', raised: 850, goal: 1000, status: 'Active', chain: 'Ethereum', verified: true, kyc: true },
    { name: 'NovaCoin Public Sale', type: 'ICO', raised: 2500, goal: 2500, status: 'Terminé', chain: 'Polygon', verified: true, kyc: false },
    { name: 'Quantum Protocol IDO', type: 'ICO', raised: 0, goal: 500, status: 'Bientôt', chain: 'Avalanche', verified: true, kyc: true },
    { name: 'DeFiYield LBP', type: 'Crowdfunding', raised: 320, goal: 400, status: 'Active', chain: 'BNB Chain', verified: false, kyc: false },
    { name: 'PixelToken Megadrop', type: 'Megadrop', raised: 0, goal: 0, status: 'Active', chain: 'Polygon', verified: false, kyc: false },
    { name: 'Helios Crowdfund', type: 'Crowdfunding', raised: 80, goal: 150, status: 'Active', chain: 'Ethereum', verified: true, kyc: false },
];

// --- COMPONENTS ---
const TabButton: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 font-semibold rounded-t-lg border-b-2 transition-colors ${active ? 'border-brand-accent-1 text-white' : 'border-transparent text-brand-text-muted hover:text-white'}`}>
        {label}
    </button>
);

const ProgressBar: React.FC<{ value: number }> = ({ value }) => (
    <div className="w-full bg-brand-surface-2 rounded-full h-2.5">
        <div className="bg-gradient-to-r from-brand-accent-1 to-brand-accent-2 h-2.5 rounded-full" style={{ width: `${value}%` }}></div>
    </div>
);

const UserProjectCard: React.FC<typeof userIcoProjects[0]> = ({ name, type, raised, goal, status, chain }) => {
    const statusStyles = {
        Active: 'bg-blue-500/20 text-blue-400',
        Terminé: 'bg-green-500/20 text-green-400',
        Planifié: 'bg-yellow-500/20 text-yellow-400',
    };
    const progress = goal > 0 ? (raised / goal) * 100 : status === 'Terminé' ? 100 : 0;
    return (
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 grid grid-cols-5 items-center gap-4">
            <div className="col-span-2">
                <p className="font-bold text-white">{name}</p>
                <p className="text-xs text-brand-text-muted">{type} on {chain}</p>
            </div>
            <div className="col-span-2">
                {type !== 'Airdrop' && type !== 'Megadrop' ? (
                    <>
                        <ProgressBar value={progress} />
                        <div className="flex justify-between text-xs mt-1">
                            <span className="font-semibold text-white">{raised} / {goal} ETH</span>
                            <span className="text-brand-text-muted">{progress.toFixed(0)}%</span>
                        </div>
                    </>
                ) : <p className="text-sm text-brand-text-muted italic">N/A</p>}
            </div>
            <div className="text-right">
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${statusStyles[status as keyof typeof statusStyles]}`}>{status}</span>
            </div>
        </div>
    );
};

const PublicProjectCard: React.FC<typeof publicIcoProjects[0]> = ({ name, type, raised, goal, status, chain, verified, kyc }) => {
    const progress = goal > 0 ? (raised / goal) * 100 : status === 'Terminé' ? 100 : status === 'Bientôt' ? 0 : 100;
    const statusStyles = {
        Active: 'text-blue-400',
        Terminé: 'text-green-400',
        Bientôt: 'text-yellow-400',
    };
    return (
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 space-y-3 transition-all duration-300 hover:border-brand-accent-2 hover:shadow-glow-violet">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-bold text-white text-lg">{name}</p>
                    <p className="text-sm text-brand-text-muted">{type} on {chain}</p>
                </div>
                <div className="flex items-center gap-2">
                    {verified && <span title="Vérifié"><CheckCircle className="w-5 h-5 text-green-400" /></span>}
                    {kyc && <span title="KYC Requis"><Shield className="w-5 h-5 text-blue-400" /></span>}
                </div>
            </div>
            {goal > 0 && (
                <div>
                    <ProgressBar value={progress} />
                    <div className="flex justify-between text-xs mt-1">
                        <span className="font-semibold text-white">{raised} / {goal} ETH</span>
                        <span className={`font-bold ${statusStyles[status as keyof typeof statusStyles]}`}>{status}</span>
                    </div>
                </div>
            )}
            {goal === 0 && (
                 <p className={`font-bold text-center py-2 ${statusStyles[status as keyof typeof statusStyles]}`}>{type} {status}</p>
            )}
            <button className="w-full py-2 bg-brand-accent-2 text-white font-bold rounded-lg hover:bg-opacity-80 disabled:opacity-50 disabled:cursor-not-allowed" disabled={status !== 'Active'}>
                {status === 'Active' ? (goal > 0 ? 'Investir' : 'Participer') : status}
            </button>
        </div>
    );
};


// --- MAIN PAGE ---
export default function IcoDashboardPage() {
    const [activeTab, setActiveTab] = useState('public');
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ chain: 'all', type: 'all', status: 'all' });

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const filteredPublicProjects = useMemo(() => {
        return publicIcoProjects.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesChain = filters.chain === 'all' || p.chain === filters.chain;
            const matchesType = filters.type === 'all' || p.type === filters.type;
            const matchesStatus = filters.status === 'all' || p.status === filters.status;
            return matchesSearch && matchesChain && matchesType && matchesStatus;
        });
    }, [searchTerm, filters]);

    return (
        <div className="animate-fadeIn">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">ICO & <span className="text-brand-accent-1">Lancements</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2">Gérez vos levées de fonds et découvrez les lancements de la communauté.</p>
                </div>
                <Link href="/ICOBuilderPage" className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-accent-1 to-brand-accent-2 text-black font-bold rounded-xl shadow-lg hover:shadow-cyan-500/50">
                    <Plus /> Lancer une Campagne
                </Link>
            </header>

            <div className="border-b border-brand-surface-2 mb-6">
                <TabButton label="Explorer les Lancements" active={activeTab === 'public'} onClick={() => setActiveTab('public')} />
                <TabButton label="Mes Projets" active={activeTab === 'user'} onClick={() => setActiveTab('user')} />
            </div>

            {/* Content Area */}
            {activeTab === 'user' && (
                <div className="space-y-4 animate-fadeIn">
                    {userIcoProjects.map(p => <UserProjectCard key={p.name} {...p} />)}
                </div>
            )}
            
            {activeTab === 'public' && (
                 <div className="animate-fadeIn">
                    <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="relative md:col-span-2">
                             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted" />
                             <input type="text" placeholder="Rechercher un projet..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg pl-12 pr-4 py-2.5 text-white" />
                        </div>
                        <select name="type" value={filters.type} onChange={handleFilterChange} className="bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2.5 text-white">
                            <option value="all">Tous les types</option>
                            <option value="ICO">ICO</option>
                            <option value="Crowdfunding">Crowdfunding</option>
                            <option value="Airdrop">Airdrop</option>
                            <option value="Megadrop">Megadrop</option>
                        </select>
                        <select name="status" value={filters.status} onChange={handleFilterChange} className="bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2.5 text-white">
                            <option value="all">Tous les statuts</option>
                            <option value="Active">Actif</option>
                            <option value="Bientôt">Bientôt</option>
                            <option value="Terminé">Terminé</option>
                        </select>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPublicProjects.map(p => <PublicProjectCard key={p.name} {...p} />)}
                     </div>
                 </div>
            )}
        </div>
    );
}