import React, { useState, useMemo } from 'react';
import { Trophy, Users, BarChart, CircleDollarSign, Search, ChevronLeft, ChevronRight } from '../components/icons';
import { TOP_SELLERS_DATA } from '../constants';
import Link from '../components/Link';

const timeMultipliers = {
    '24h': 0.05,
    '7d': 0.25,
    '30d': 0.8,
    'all': 1,
};

type TimePeriod = keyof typeof timeMultipliers;

const FilterButton: React.FC<{ label: string, active: boolean, onClick: () => void }> = ({ label, active, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 rounded-lg font-semibold transition-colors text-sm ${active ? 'bg-brand-primary text-black' : 'bg-brand-surface-2 text-white hover:bg-brand-surface-2/50'}`}>
        {label}
    </button>
);

const SellerRow: React.FC<{ seller: any }> = ({ seller }) => {
    const { rank, avatar, name, volume, sales, avgSale, joined } = seller;
    const rankColor = rank <= 3 ? 'text-brand-primary' : 'text-white';
    
    return (
        <tr className="border-b border-brand-surface-2 hover:bg-brand-surface-2/30 transition-colors">
            <td className="p-4 text-center">
                <span className={`font-bold text-lg ${rankColor}`}>
                    {rank <= 3 && <Trophy className="w-5 h-5 inline-block mr-2 text-yellow-400" />}
                    {rank}
                </span>
            </td>
            <td className="p-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-brand-secondary flex items-center justify-center font-bold text-white text-lg">{avatar}</div>
                    <div>
                        <p className="font-bold text-white">{name}</p>
                        <p className="text-xs text-brand-text-muted">Inscrit le: {new Date(joined).toLocaleDateString('fr-FR')}</p>
                    </div>
                </div>
            </td>
            <td className="p-4 font-semibold text-white text-right">{volume.toFixed(2)} ETH</td>
            <td className="p-4 font-semibold text-white text-right">{sales.toLocaleString()}</td>
            <td className="p-4 font-semibold text-brand-text-muted text-right">{avgSale.toFixed(2)} ETH</td>
        </tr>
    );
};

const Pagination: React.FC<{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }> = ({ currentPage, totalPages, onPageChange }) => {
    return (
        <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="p-2 bg-brand-surface-2 rounded-md disabled:opacity-50 hover:bg-brand-primary hover:text-black transition-colors"><ChevronLeft className="w-5 h-5"/></button>
            <span className="text-brand-text-muted font-semibold">Page {currentPage} sur {totalPages}</span>
            <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 bg-brand-surface-2 rounded-md disabled:opacity-50 hover:bg-brand-primary hover:text-black transition-colors"><ChevronRight className="w-5 h-5"/></button>
        </div>
    );
};


export default function TopSellersPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [timePeriod, setTimePeriod] = useState<TimePeriod>('all');
    const [sortBy, setSortBy] = useState('volume');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const processedSellers = useMemo(() => {
        const multiplier = timeMultipliers[timePeriod];

        let filtered = TOP_SELLERS_DATA
            .map(seller => ({
                ...seller,
                volume: seller.volume * multiplier,
                sales: Math.round(seller.sales * multiplier),
            }))
            .filter(seller => seller.name.toLowerCase().includes(searchTerm.toLowerCase()));

        filtered.sort((a, b) => {
            if (sortBy === 'volume') return b.volume - a.volume;
            if (sortBy === 'sales') return b.sales - a.sales;
            return 0;
        });

        return filtered.map((seller, index) => ({ ...seller, rank: index + 1 }));

    }, [timePeriod, sortBy, searchTerm]);

    const totalPages = Math.ceil(processedSellers.length / itemsPerPage);
    const paginatedSellers = processedSellers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);


    return (
        <div className="animate-fadeIn space-y-8">
            <header>
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Classement des <span className="text-brand-primary">Meilleurs Vendeurs</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Analysez les performances des créateurs et des DAOs sur la marketplace.</p>
            </header>

            <div className="bg-brand-surface p-4 rounded-2xl border border-brand-surface-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative md:col-span-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted" />
                        <input
                            type="text"
                            placeholder="Rechercher un vendeur..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        />
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <FilterButton label="24h" active={timePeriod === '24h'} onClick={() => setTimePeriod('24h')} />
                        <FilterButton label="7j" active={timePeriod === '7d'} onClick={() => setTimePeriod('7d')} />
                        <FilterButton label="30j" active={timePeriod === '30d'} onClick={() => setTimePeriod('30d')} />
                        <FilterButton label="Tout" active={timePeriod === 'all'} onClick={() => setTimePeriod('all')} />
                    </div>
                    <div className="md:col-span-1">
                        <select
                            value={sortBy}
                            onChange={e => setSortBy(e.target.value)}
                            className="w-full h-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        >
                            <option value="volume">Trier par Volume</option>
                            <option value="sales">Trier par Ventes</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-x-auto">
                 <table className="w-full min-w-[800px] text-left">
                    <thead>
                        <tr className="bg-brand-surface-2/50">
                            <th className="p-4 text-sm font-semibold text-brand-text-muted text-center">Rang</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Vendeur</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">Volume</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">Ventes</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted text-right">Vente Moy.</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedSellers.map(seller => <SellerRow key={seller.rank} seller={seller} />)}
                    </tbody>
                </table>
                 {paginatedSellers.length === 0 && (
                    <div className="text-center py-16 text-brand-text-muted">
                        <p className="font-bold text-lg">Aucun vendeur ne correspond à votre recherche.</p>
                        <p>Essayez d'ajuster vos filtres.</p>
                    </div>
                )}
            </div>

            {totalPages > 1 && (
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            )}

        </div>
    );
}
