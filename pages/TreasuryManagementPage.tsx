
import React, { useState } from 'react';
import { Landmark, BarChart, CircleDollarSign, History, Filter } from '../components/icons';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip
} from 'recharts';

const mockTreasuryData = {
    totalValue: 5680000,
    assets: [
        { name: 'ETH', value: 2840000, color: '#627EEA' },
        { name: 'USDC', value: 1704000, color: '#2775CA' },
        { name: 'MATIC', value: 852000, color: '#8247E5' },
        { name: 'OTHER', value: 284000, color: '#cccccc' },
    ],
    history: [
        { date: '25/05', value: 5.5 }, { date: '26/05', value: 5.4 }, { date: '27/05', value: 5.6 },
        { date: '28/05', value: 5.8 }, { date: '29/05', value: 5.7 }, { date: '30/05', value: 5.68 },
    ],
    transactions: [
        { type: 'IN', asset: 'ETH', amount: 2.5, from: 'DAO Staking Rewards', date: '30/05/2024' },
        { type: 'OUT', asset: 'USDC', amount: 50000, from: 'Grant: Marketing Campaign', date: '28/05/2024' },
        { type: 'IN', asset: 'MATIC', amount: 10000, from: 'NFT Sale Royalties', date: '27/05/2024' },
    ]
};


const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string }> = ({ icon: Icon, title, value }) => (
    <div className="bg-brand-surface p-6 rounded-xl border border-brand-surface-2">
        <Icon className="w-8 h-8 mb-4 text-brand-accent-2" />
        <p className="text-sm text-brand-text-muted">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
    </div>
);

const TransactionRow: React.FC<typeof mockTreasuryData.transactions[0]> = ({ type, asset, amount, from, date }) => (
    <tr className="border-b border-brand-surface-2 hover:bg-brand-surface-2/30">
        <td className="p-4"><span className={`font-bold ${type === 'IN' ? 'text-green-400' : 'text-red-400'}`}>{type}</span></td>
        <td className="p-4 text-white">{amount.toLocaleString()} {asset}</td>
        <td className="p-4 text-brand-text">{from}</td>
        <td className="p-4 text-brand-text-muted text-right">{date}</td>
    </tr>
);

export default function TreasuryManagementPage() {
    
    const pieData = mockTreasuryData.assets.map(asset => ({ name: asset.name, value: asset.value }));
    const colors = mockTreasuryData.assets.map(asset => asset.color);

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Gestion de <span className="text-brand-accent-1">Trésorerie</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Visualisez et analysez les actifs, les flux et la performance de la trésorerie de votre DAO.</p>
            </header>

             <div className="mb-8">
                 <select className="w-full md:w-auto bg-brand-surface border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-accent-1">
                    <option>Art Collectors Guild Treasury</option>
                    <option>Project Phoenix DAO Treasury</option>
                </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-8">
                    <StatCard icon={CircleDollarSign} title="Valeur Totale de la Trésorerie" value={`$${(mockTreasuryData.totalValue / 1_000_000).toFixed(2)}M`} />
                    <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-4">Évolution de la valeur (7j)</h3>
                        <ResponsiveContainer width="100%" height={250}>
                             <RechartsBarChart data={mockTreasuryData.history}>
                                <XAxis dataKey="date" stroke="#a0a0a0" fontSize={12} />
                                <YAxis stroke="#a0a0a0" fontSize={12} unit="M" domain={['dataMin - 0.5', 'dataMax + 0.5']}/>
                                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2c2c2c' }}/>
                                <Bar dataKey="value" name="Valeur ($M)" fill="#00e6e6" radius={[4, 4, 0, 0]} />
                            </RechartsBarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                    <h3 className="text-xl font-bold text-white mb-4">Diversification des Actifs</h3>
                     <ResponsiveContainer width="100%" height={400}>
                        <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} label={p => `${p.name} (${(p.percent * 100).toFixed(0)}%)`}>
                                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />)}
                            </Pie>
                             <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2c2c2c' }}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="mt-8 bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden">
                <div className="p-6"><h2 className="text-2xl font-bold text-white">Transactions Récentes</h2></div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-brand-surface-2/50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted">Type</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted">Détails</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted">Provenance/Destination</th>
                                <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                           {mockTreasuryData.transactions.map((tx, i) => <TransactionRow key={i} {...tx} />)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
