
import React, { useState } from 'react';
import { Layers3, BarChart, CircleDollarSign, Users, Filter, Search } from '../components/icons';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const mockStakingPools = [
    { name: 'Standard ETH Staking', type: 'Standard', tvl: 1250000, apy: 4.5, users: 150, status: 'Active' },
    { name: 'Dual Reward: MAT/USDC', type: 'Double Récompense', tvl: 850000, apy: 12.8, users: 450, status: 'Active' },
    { name: 'Launchpool: MyToken', type: 'Launchpool', tvl: 2500000, apy: 25.0, users: 1200, status: 'Active' },
    { name: 'ETH Liquidity Mining', type: 'Pool de Minage', tvl: 5600000, apy: 18.2, users: 800, status: 'Active' },
    { name: 'Old Staking Pool', type: 'Standard', tvl: 300000, apy: 5.0, users: 50, status: 'Terminé' },
];

const chartData = [
  { name: 'Jan', tvl: 4.2 }, { name: 'Fev', tvl: 3.8 }, { name: 'Mar', tvl: 5.5 },
  { name: 'Avr', tvl: 6.1 }, { name: 'Mai', tvl: 8.9 }, { name: 'Juin', tvl: 10.2 },
];

const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string }> = ({ icon: Icon, title, value }) => (
    <div className="bg-brand-surface p-6 rounded-xl border border-brand-surface-2">
        <Icon className="w-8 h-8 mb-4 text-brand-accent-1" />
        <p className="text-sm text-brand-text-muted">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
    </div>
);

const PoolRow: React.FC<typeof mockStakingPools[0]> = ({ name, type, tvl, apy, users, status }) => (
    <tr className="border-b border-brand-surface-2 hover:bg-brand-surface-2/30">
        <td className="p-4"><p className="font-bold text-white">{name}</p><p className="text-xs text-brand-text-muted">{type}</p></td>
        <td className="p-4 font-semibold text-white text-right">${tvl.toLocaleString()}</td>
        <td className="p-4 font-semibold text-green-400 text-right">{apy}%</td>
        <td className="p-4 text-white text-right">{users.toLocaleString()}</td>
        <td className="p-4 text-right"><span className={`px-3 py-1 text-xs font-bold rounded-full ${status === 'Active' ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'}`}>{status}</span></td>
    </tr>
);


export default function StakingPlatformPage() {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredPools = mockStakingPools.filter(pool =>
        pool.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalTVL = mockStakingPools.reduce((acc, pool) => acc + (pool.status === 'Active' ? pool.tvl : 0), 0);
    const totalUsers = mockStakingPools.reduce((acc, pool) => acc + (pool.status === 'Active' ? pool.users : 0), 0);

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Plateforme de <span className="text-brand-accent-1">Staking</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Un tableau de bord unifié pour suivre et gérer toutes vos campagnes de staking et de farming.</p>
            </header>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                <StatCard icon={CircleDollarSign} title="Total Value Locked (TVL)" value={`$${(totalTVL / 1_000_000).toFixed(2)}M`} />
                <StatCard icon={Users} title="Utilisateurs Actifs" value={totalUsers.toLocaleString()} />
                <StatCard icon={Layers3} title="Pools Actifs" value={mockStakingPools.filter(p => p.status === 'Active').length.toString()} />
            </div>

            <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2 mb-8">
                <h3 className="text-xl font-bold text-white mb-4">Évolution de la TVL Globale</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2c" />
                        <XAxis dataKey="name" stroke="#a0a0a0" />
                        <YAxis stroke="#a0a0a0" unit="M" />
                        <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2c2c2c' }}/>
                        <Line type="monotone" dataKey="tvl" name="TVL ($M)" stroke="#00FFFF" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            
             <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden">
                <div className="p-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white">Tous les Pools</h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted" />
                        <input 
                            type="text" 
                            placeholder="Rechercher un pool..." 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="bg-brand-bg border border-brand-surface-2 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-accent-1" 
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead className="bg-brand-surface-2/50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted">Pool</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">TVL</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">APY</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">Utilisateurs</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                           {filteredPools.map(pool => <PoolRow key={pool.name} {...pool} />)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
