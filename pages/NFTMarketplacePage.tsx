

import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Store, Activity, CircleDollarSign, Briefcase, Users, ChevronRight, Award } from '../components/icons';
import { ALL_COLLECTIONS_DATA, TOP_SELLERS_DATA } from '../constants';
import { useAppContext } from '../contexts/AppContext';
import Link from '../components/Link';
import Modal from '../components/Modal';

// --- Mock Data ---

const marketStats = [
    { title: 'Volume (24h)', value: '1,250 ETH', icon: Activity },
    { title: 'Ventes (24h)', value: '872', icon: CircleDollarSign },
    { title: 'Projets Actifs', value: '48', icon: Briefcase },
    { title: 'Propriétaires Uniques', value: '12,4k', icon: Users },
];

const salesChartData = [
  { name: 'Il y a 7j', volume: 850 },
  { name: 'Il y a 6j', volume: 1100 },
  { name: 'Il y a 5j', volume: 950 },
  { name: 'Il y a 4j', volume: 1300 },
  { name: 'Il y a 3j', volume: 1500 },
  { name: 'Hier', volume: 1250 },
  { name: 'Auj.', volume: 1800 },
];

const latestCollections = ALL_COLLECTIONS_DATA.slice(0, 4);

const topSales = [
    { id: 1, name: 'Cybernetic Ape #234', collection: 'CyberApes', price: '2.5 ETH', image: `https://placehold.co/400x400/00FFFF/000000/png?text=CA234` },
    { id: 5, name: 'Ancient Golem #3', collection: 'Mythic Relics', price: '3.3 ETH', image: `https://placehold.co/400x400/00e6e6/000000/png?text=AG3` },
    { id: 4, name: 'Abstract Form #55', collection: 'Art Blocks', price: '5.1 ETH', image: `https://placehold.co/400x400/1a1a1a/FFFFFF/png?text=AF55` },
    { id: 9, name: 'Stellar Wanderer #888', collection: 'Stellar Odyssey', price: '1.8 ETH', image: `https://placehold.co/400x400/9b59b6/FFFFFF/png?text=SW888` },
];

const topSellers = TOP_SELLERS_DATA.slice(0, 5).map(s => ({ ...s, volume: `${s.volume} ETH` }));


// --- Components ---

const StatCard: React.FC<{ title: string, value: string, icon: React.ElementType }> = ({ title, value, icon: Icon }) => (
    <div className="bg-brand-surface p-6 rounded-lg border border-brand-surface-2 transition-all duration-300 hover:border-brand-primary hover:shadow-glow-secondary">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-brand-surface-2 rounded-lg">
                <Icon className="w-6 h-6 text-brand-primary" />
            </div>
            <div>
                <p className="text-sm text-brand-text-muted">{title}</p>
                <p className="text-2xl font-bold text-white">{value}</p>
            </div>
        </div>
    </div>
);

const CollectionCard: React.FC<typeof latestCollections[0]> = ({ id, name, creator, image }) => {
    return (
        <div className="flex-shrink-0 w-64 bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden group transition-transform duration-300 hover:-translate-y-1">
            <img src={image} alt={name} className="w-full h-32 object-cover" />
            <div className="p-4">
                <h4 className="font-bold text-white truncate">{name}</h4>
                <p className="text-sm text-brand-text-muted">par <span className="font-mono">{creator}</span></p>
                <Link href={`/collections/${id}`} className="block text-center w-full mt-4 py-2 text-sm font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-secondary transition-colors">
                    Voir la collection
                </Link>
            </div>
        </div>
    )
};

const TopSaleCard: React.FC<{ nft: typeof topSales[0], onMakeOffer: (nft: any) => void }> = ({ nft, onMakeOffer }) => {
    const { name, collection, price, image } = nft;
    return (
        <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden group transition-all duration-300 hover:shadow-glow-secondary">
            <img src={image} alt={name} className="w-full h-auto aspect-square object-cover" />
            <div className="p-4">
                <p className="text-sm text-brand-text-muted truncate">{collection}</p>
                <h4 className="font-bold text-white truncate mt-1">{name}</h4>
                <div className="flex justify-between items-center mt-4">
                    <div>
                        <p className="text-xs text-brand-text-muted">Prix</p>
                        <p className="font-bold text-brand-primary">{price}</p>
                    </div>
                    <button onClick={() => onMakeOffer(nft)} className="px-5 py-2 text-sm font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-secondary transition-colors">
                        Faire une offre
                    </button>
                </div>
            </div>
        </div>
    )
};

const TopSellerRow: React.FC<{ seller: typeof topSellers[0], onViewSeller: (seller: any) => void }> = ({ seller, onViewSeller }) => {
    const { rank, avatar, name, volume, sales } = seller;
    return (
        <div onClick={() => onViewSeller(seller)} className="flex items-center gap-4 p-3 rounded-lg hover:bg-brand-surface-2 cursor-pointer transition-colors">
            <span className="font-bold text-lg w-6 text-center text-brand-text-muted">{rank}</span>
            <div className="w-10 h-10 rounded-full bg-brand-secondary flex items-center justify-center font-bold text-white">{avatar}</div>
            <div className="flex-1">
                <p className="font-bold text-white">{name}</p>
                <p className="text-xs text-brand-text-muted">{volume} de volume</p>
            </div>
            <span className="font-semibold text-white">{sales} ventes</span>
        </div>
    )
};

// --- Main Page Component ---
export default function NFTMarketplacePage() {
    const { showNotification } = useAppContext();
    const [offerModalOpen, setOfferModalOpen] = useState(false);
    const [sellerModalOpen, setSellerModalOpen] = useState(false);
    const [selectedNft, setSelectedNft] = useState<any>(null);
    const [selectedSeller, setSelectedSeller] = useState<any>(null);

    const handleMakeOffer = (nft: any) => {
        setSelectedNft(nft);
        setOfferModalOpen(true);
    };

    const handleViewSeller = (seller: any) => {
        setSelectedSeller(seller);
        setSellerModalOpen(true);
    };

    const confirmOffer = (e: React.FormEvent) => {
        e.preventDefault();
        showNotification(`Offre placée sur ${selectedNft.name} !`, 'success');
        setOfferModalOpen(false);
    };

    return (
        <div className="animate-fadeIn space-y-12">
            <header>
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">NFT <span className="text-brand-primary">Marketplace</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Explorez les statistiques, les collections et les meilleures ventes de l'écosystème.</p>
            </header>

            {/* Stats */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {marketStats.map(stat => <StatCard key={stat.title} {...stat} />)}
            </section>

            {/* Main Dashboard Area */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                    <h3 className="text-xl font-bold text-white mb-4">Volume des Ventes (7 derniers jours)</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <LineChart data={salesChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2c" />
                            <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} />
                            <YAxis stroke="#a0a0a0" unit=" ETH" fontSize={12} />
                            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2c2c2c' }}/>
                            <Legend />
                            <Line type="monotone" dataKey="volume" name="Volume (ETH)" stroke="#ED4747" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="lg:col-span-1 bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2"><Award /> Meilleurs Vendeurs</h3>
                        <Link href="/TopSellersPage" className="text-sm text-brand-primary hover:underline">Voir tout</Link>
                    </div>
                    <div className="space-y-2">
                        {topSellers.map(seller => <TopSellerRow key={seller.rank} seller={seller} onViewSeller={handleViewSeller} />)}
                    </div>
                </div>
            </section>

            {/* Latest Collections */}
            <section>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white">Nouvelles Collections</h2>
                    <Link href="/AllCollectionsPage" className="flex items-center gap-1 text-brand-primary hover:underline">
                        Explorer <ChevronRight className="w-4 h-4"/>
                    </Link>
                </div>
                <div className="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4">
                    {latestCollections.map(collection => <CollectionCard key={collection.id} {...collection} />)}
                    <Link href="/NFT721Page" className="flex-shrink-0 w-64 bg-brand-surface rounded-2xl border-2 border-dashed border-brand-surface-2 flex flex-col items-center justify-center text-brand-text-muted hover:border-brand-primary hover:text-white cursor-pointer transition-colors">
                        <Store className="w-10 h-10"/>
                        <p className="mt-2 font-bold">Lancer une collection</p>
                    </Link>
                </div>
            </section>
            
             {/* Top Sales */}
            <section>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white">Top des Ventes</h2>
                     <Link href="#" className="flex items-center gap-1 text-brand-primary hover:underline">
                        Classements <ChevronRight className="w-4 h-4"/>
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {topSales.map(nft => <TopSaleCard key={nft.id} nft={nft} onMakeOffer={handleMakeOffer} />)}
                </div>
            </section>
            
            {selectedNft && (
                <Modal isOpen={offerModalOpen} onClose={() => setOfferModalOpen(false)} title={`Faire une offre sur ${selectedNft.name}`} size="lg">
                    <form onSubmit={confirmOffer} className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-brand-surface-2 rounded-lg">
                            <img src={selectedNft.image} alt={selectedNft.name} className="w-24 h-24 rounded-md object-cover" />
                            <div>
                                <p className="text-sm text-brand-text-muted">{selectedNft.collection}</p>
                                <p className="text-lg font-bold text-white">{selectedNft.name}</p>
                                <p className="text-brand-text-muted">Dernier prix : <span className="text-brand-primary font-bold">{selectedNft.price}</span></p>
                            </div>
                        </div>
                         <div>
                            <label htmlFor="offer-price" className="text-sm font-medium text-brand-text-muted mb-2 block">Votre offre (ETH)</label>
                            <input id="offer-price" type="number" step="0.01" required placeholder={selectedNft.price.split(' ')[0]} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                        </div>
                        <button type="submit" className="w-full py-3 bg-brand-secondary text-white font-bold rounded-lg hover:bg-opacity-80 transition-opacity">Placer l'offre</button>
                    </form>
                </Modal>
            )}

            {selectedSeller && (
                 <Modal isOpen={sellerModalOpen} onClose={() => setSellerModalOpen(false)} title={`Profil de ${selectedSeller.name}`} size="md">
                     <div className="p-4">
                         <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 mb-4 rounded-full bg-brand-secondary flex items-center justify-center font-bold text-white text-4xl">{selectedSeller.avatar}</div>
                            <h4 className="text-2xl font-bold text-white">{selectedSeller.name}</h4>
                            <div className="grid grid-cols-2 gap-4 mt-6 text-center w-full">
                                <div className="bg-brand-surface-2 p-4 rounded-lg">
                                    <p className="text-sm text-brand-text-muted">Volume Total</p>
                                    <p className="text-2xl font-bold text-white">{selectedSeller.volume}</p>
                                </div>
                                 <div className="bg-brand-surface-2 p-4 rounded-lg">
                                    <p className="text-sm text-brand-text-muted">Ventes Totales</p>
                                    <p className="text-2xl font-bold text-white">{selectedSeller.sales}</p>
                                </div>
                            </div>
                         </div>
                    </div>
                 </Modal>
            )}
        </div>
    );
}