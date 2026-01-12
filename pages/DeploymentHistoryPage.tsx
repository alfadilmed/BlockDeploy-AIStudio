import React, { useState } from 'react';
import { History, Filter, CheckCircle2, XCircle, Loader, Layers3, ExternalLink } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

const historyData = [
    { date: '2024-05-25', name: 'MyAwesomeToken', type: 'ERC-20', chain: 'Ethereum', status: 'Deployed', tx: '0x123abc' },
    { date: '2024-05-22', name: 'Project ICO', type: 'ICO Contract', chain: 'BNB Chain', status: 'Deployed', tx: '0x456def' },
    { date: '2024-05-15', name: 'NFT Fan Club', type: 'ERC-721', chain: 'Polygon', status: 'In Test', tx: '0x789ghi' },
    { date: '2024-05-10', name: 'DAO Governance', type: 'DAO', chain: 'Avalanche', status: 'Error', tx: '0xabc123' },
    { date: '2024-05-01', name: 'Staking Pool', type: 'Staking', chain: 'Ethereum', status: 'Deployed', tx: '0xdef456' },
];

const statusStyles: { [key: string]: { icon: React.ElementType, color: string, text: string } } = {
    Deployed: { icon: CheckCircle2, color: 'text-brand-secondary', text: 'Déployé' },
    'In Test': { icon: Loader, color: 'text-brand-secondary', text: 'En test' },
    Error: { icon: XCircle, color: 'text-brand-primary', text: 'Erreur' },
    Draft: { icon: Layers3, color: 'text-brand-text-muted', text: 'Brouillon' },
};

const HistoryRow: React.FC<typeof historyData[0]> = ({ date, name, type, chain, status, tx }) => {
    const { icon: Icon, color } = statusStyles[status];
    const formattedDate = new Date(date).toLocaleDateString('fr-FR');
    return (
        <tr className="border-b border-brand-surface-2 hover:bg-brand-surface-2/30">
            <td className="p-4 text-brand-text-muted">{formattedDate}</td>
            <td className="p-4 text-white font-bold">{name}</td>
            <td className="p-4 text-brand-text">{type}</td>
            <td className="p-4 text-brand-text">{chain}</td>
            <td className="p-4">
                <span className={`flex items-center gap-2 text-sm font-semibold ${color}`}>
                    <Icon className={`w-4 h-4 ${status === 'In Test' ? 'animate-spin' : ''}`} />
                    {statusStyles[status].text}
                </span>
            </td>
            <td className="p-4">
                <a href={`https://etherscan.io/tx/${tx}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-mono text-brand-secondary hover:underline">
                    {tx.slice(0,6)}...{tx.slice(-6)} <ExternalLink className="w-4 h-4" />
                </a>
            </td>
        </tr>
    );
};

export default function DeploymentHistoryPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');

    const filteredHistory = historyData.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.tx.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = !filterDate || item.date === filterDate;
        return matchesSearch && matchesDate;
    });

    return (
        <div className="animate-fadeIn">
            <header className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Historique des <span className="text-brand-primary">Déploiements</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Suivez et vérifiez l'historique de tous vos déploiements de smart contracts.</p>
            </header>

            <div className="bg-brand-surface p-4 rounded-2xl border border-brand-surface-2 mb-8">
                 <div className="flex flex-col md:flex-row gap-4">
                    <input type="text" placeholder="Rechercher par nom ou tx hash..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="flex-grow w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
            </div>

            <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-x-auto">
                <table className="w-full text-left min-w-[800px]">
                    <thead className="bg-brand-surface-2/50">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Date</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Nom</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Type</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Chaîne</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Statut</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Tx Hash</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredHistory.map((item) => <HistoryRow key={item.tx} {...item} />)}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
