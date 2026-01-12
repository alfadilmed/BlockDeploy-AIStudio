
import React, { useState, useMemo } from 'react';
import Link from '../../components/Link';
import { Plus, Search, ExternalLink, Percent, Layers3, GitFork, Hammer, Award } from '../../components/icons';
import { BLOCKCHAINS } from '../../constants';

// --- MOCK DATA ---
const userStakingPools = [
    { name: 'Pool 42', type: 'Standard', token: 'ETH', apr: 4.5, tvl: 150000, status: 'Active' },
    { name: 'Double Reward Alpha', type: 'Double Récompense', token: 'ALPHA/ETH LP', apr: 22.8, tvl: 75000, status: 'Active' },
    { name: 'Vega Launchpool', type: 'Launchpool', token: 'VEGA', apr: 55.0, tvl: 250000, status: 'Terminé' },
];

const publicStakingPools = [
    { name: 'Stake CYC', type: 'Standard', token: 'CYC', chain: 'Ethereum', apr: 8.2, tvl: 12000000, hot: true, contract: '0x123...' },
    { name: 'Farm NVC/ETH LP', type: 'Pool de Minage', token: 'NVC/ETH', chain: 'Polygon', apr: 45.5, tvl: 5500000, hot: true, contract: '0x456...' },
    { name: 'Quantum Launchpool', type: 'Launchpool', token: 'QPT', chain: 'Avalanche', apr: 120.0, tvl: 8000000, hot: false, contract: '0x789...' },
    { name: 'DFY Double Rewards', type: 'Double Récompense', token: 'DFY', chain: 'BNB Chain', apr: 18.0, tvl: 2200000, hot: false, contract: '0xabc...' },
    { name: 'Pixel Game Staking', type: 'Standard', token: 'PXL', chain: 'Polygon', apr: 15.6, tvl: 950000, hot: true, contract: '0xdef...' },
    { name: 'Helios Vault', type: 'Standard', token: 'HLS', chain: 'Ethereum', apr: 7.9, tvl: 3100000, hot: false, contract: '0xghi...' },
];

// --- COMPONENTS ---
const TabButton: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 font-semibold rounded-t-lg border-b-2 transition-colors ${active ? 'border-brand-accent-1 text-white' : 'border-transparent text-brand-text-muted hover:text-white'}`}>
        {label}
    </button>
);

const UserPoolCard: React.FC<typeof userStakingPools[0]> = ({ name, type, token, apr, tvl, status }) => {
    const statusStyles = {
        Active: 'bg-green-500/20 text-green-400',
        Terminé: 'bg-gray-500/20 text-gray-400',
    };
    return (
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 grid grid-cols-5 items-center gap-4">
            <div className="col-span-2">
                <p className="font-bold text-white">{name}</p>
                <p className="text-xs text-brand-text-muted">{type} ({token})</p>
            </div>
            <div>
                <p className="text-sm text-brand-text-muted">APR</p>
                <p className="font-semibold text-green-400">{apr}%</p>
            </div>
            <div>
                 <p className="text-sm text-brand-text-muted">TVL</p>
                <p className="font-semibold text-white">${tvl.toLocaleString()}</p>
            </div>
            <div className="text-right">
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${statusStyles[status as keyof typeof statusStyles]}`}>{status}</span>
            </div>
        </div>
    );
};

const PublicPoolCard: React.FC<typeof publicStakingPools[0]> = ({ name, chain, token, apr, tvl, hot }) => (
    <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 space-y-3 transition-all duration-300 hover:border-brand-accent-1 hover:shadow-glow-cyan">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-bold text-white text-lg">{name}</p>
                <p className="text-sm text-brand-text-muted">{token} on {chain}</p>
            </div>
            {hot && <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-orange-500/20 text-orange-400">Hot 🔥</span>}
        </div>
        <div className="flex justify-between text-sm bg-brand-bg p-3 rounded-md">
            <div>
                <p className="text-brand-text-muted">APR</p>
                <p className="font-bold text-green-400 text-xl">{apr}%</p>
            </div>
             <div className="text-right">
                <p className="text-brand-text-muted">TVL</p>
                <p className="font-bold text-white text-xl">${(tvl / 1_000_000).toFixed(2)}M</p>
            </div>
        </div>
        <button className="w-full py-2 bg-brand-accent-1 text-black font-bold rounded-lg hover:bg-opacity-80">Staker</button>
    </div>
);


// --- MAIN PAGE ---
export default function StakingDashboardPage() {
    const [activeTab, setActiveTab] = useState('public');
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ chain: 'all', type: 'all', sort: 'tvl' });

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const filteredPublicPools = useMemo(() => {
        return publicStakingPools.filter(pool => {
            const matchesSearch = pool.name.toLowerCase().includes(searchTerm.toLowerCase()) || pool.token.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesChain = filters.chain === 'all' || pool.chain === filters.chain;
            const matchesType = filters.type === 'all' || pool.type === filters.type;
            return matchesSearch && matchesChain && matchesType;
        }).sort((a, b) => {
            if (filters.sort === 'tvl') return b.tvl - a.tvl;
            if (filters.sort === 'apr') return b.apr - a.apr;
            return 0;
        });
    }, [searchTerm, filters]);

    return (
        <div className="animate-fadeIn">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Dashboard de <span className="text-brand-accent-1">Staking</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2">Gérez vos pools et trouvez les meilleures opportunités de rendement.</p>
                </div>
                <Link href="/StakingStandardPage" className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-accent-1 to-brand-accent-2 text-black font-bold rounded-xl shadow-lg hover:shadow-cyan-500/50">
                    <Plus /> Créer un Pool
                </Link>
            </header>

            <div className="border-b border-brand-surface-2 mb-6">
                <TabButton label="Explorer les Pools" active={activeTab === 'public'} onClick={() => setActiveTab('public')} />
                <TabButton label="Mes Pools" active={activeTab === 'user'} onClick={() => setActiveTab('user')} />
            </div>

            {/* Content Area */}
            {activeTab === 'user' && (
                <div className="space-y-4 animate-fadeIn">
                    {userStakingPools.map(pool => <UserPoolCard key={pool.name} {...pool} />)}
                </div>
            )}
            
            {activeTab === 'public' && (
                 <div className="animate-fadeIn">
                    <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="relative md:col-span-2">
                             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted" />
                             <input type="text" placeholder="Rechercher un pool ou un token..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg pl-12 pr-4 py-2.5 text-white" />
                        </div>
                        <select name="chain" value={filters.chain} onChange={handleFilterChange} className="bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2.5 text-white">
                            <option value="all">Toutes les chaînes</option>
                            {BLOCKCHAINS.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                        <select name="sort" value={filters.sort} onChange={handleFilterChange} className="bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2.5 text-white">
                            <option value="tvl">Trier par TVL</option>
                            <option value="apr">Trier par APR</option>
                        </select>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPublicPools.map(pool => <PublicPoolCard key={pool.name} {...pool} />)}
                     </div>
                 </div>
            )}
        </div>
    );
}
