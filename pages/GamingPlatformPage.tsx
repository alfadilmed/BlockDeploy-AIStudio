import React, { useState } from 'react';
import {
  LineChart, Line, ResponsiveContainer, YAxis, Tooltip
} from 'recharts';
import {
  Gamepad2, Boxes, CircleDollarSign, Plus, Mountain, Paintbrush, CheckCircle2, WalletIcon, Users, Play, HandCoins
} from '../components/icons';
import Link from '../components/Link';
import { useAppContext } from '../contexts/AppContext';

// --- MOCK DATA ---
const statsData = {
    worlds: 3,
    assets: 142,
    revenueEth: 12.5,
    revenueBdpy: 25000,
    activePlayers: 1337,
};

const activityChartData = [
  { name: '7d ago', players: 850 }, { name: '6d ago', players: 1100 },
  { name: '5d ago', players: 950 }, { name: '4d ago', players: 1300 },
  { name: '3d ago', players: 1500 }, { name: 'Yesterday', players: 1250 },
  { name: 'Today', players: 1800 },
];

const myWorldsData = [
    { name: 'Nova Rift', lastUpdated: 'hier', image: "https://placehold.co/400x300/9b59b6/FFFFFF/png?text=NR", badges: ['Trending', 'DAO Actif'] },
    { name: 'Cyber City', lastUpdated: 'il y a 3 jours', image: "https://placehold.co/400x300/00FFFF/000000/png?text=CC", badges: ['Play-to-Earn'] },
];

const templatesData = [
    { name: 'Avant-poste Sci-Fi', image: "https://placehold.co/400x300/1a1a1a/FFFFFF/png?text=Sci-Fi" },
    { name: 'Forteresse Fantastique', image: "https://placehold.co/400x300/0f0f0f/9b59b6/png?text=Fantasy" },
    { name: 'Mégapole Cyberpunk', image: "https://placehold.co/400x300/00e6e6/000000/png?text=Cyber" },
];

const marketplaceData = {
    topSales: [
        { name: 'Nova Rift #123', image: "https://placehold.co/100x100/9b59b6/FFFFFF/png?text=NR123", price: '0.5 ETH' },
        { name: 'Cyber City Plot 7', image: "https://placehold.co/100x100/00FFFF/000000/png?text=CC7", price: '0.2 ETH' },
    ],
    topCreators: [
        { name: 'PixelVerse', avatar: 'PV' },
        { name: 'AnimChain', avatar: 'AC' },
    ]
};

const activityTickerData = [
    "Nova Rift a été minté en NFT – 0.5 ETH",
    "Cyber City a vendu un asset rare – 0.2 ETH",
    "DAO Nova Rift – 15 votes en cours",
    "Un nouveau joueur a rejoint Cyber City",
    "Asset 'Épée de Lumière' ajouté à Nova Rift"
];

const userLandsData = [
    { id: 1, name: 'Nova Rift Plot #112', image: "https://placehold.co/150x150/9b59b6/FFFFFF/png?text=NR112", isStaked: true, rewards: 12.5 },
    { id: 2, name: 'Cyber City District 4', image: "https://placehold.co/150x150/00FFFF/000000/png?text=CC4", isStaked: false, rewards: 0 },
    { id: 3, name: 'Nova Rift Plot #256', image: "https://placehold.co/150x150/9b59b6/FFFFFF/png?text=NR256", isStaked: false, rewards: 0 },
    { id: 4, name: 'Fantasy Fortress Outpost', image: "https://placehold.co/150x150/0f0f0f/9b59b6/png?text=FFO", isStaked: true, rewards: 8.2 },
];


// --- SUB-COMPONENTS ---
const Section: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode; className?: string }> = ({ title, icon: Icon, children, className = '' }) => (
  <section className={`bg-brand-surface border border-brand-surface-2 rounded-2xl p-4 md:p-6 animate-fadeIn ${className}`}>
    <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><Icon className="w-8 h-8 text-brand-accent-1" /> {title}</h2>
    {children}
  </section>
);

const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string | React.ReactNode, chart?: boolean }> = ({ icon: Icon, title, value, chart = false }) => (
    <div className="bg-brand-surface p-4 rounded-xl border border-brand-surface-2 flex items-start justify-between gap-4">
        <div>
            <div className="w-10 h-10 mb-3 bg-brand-surface-2 rounded-lg flex items-center justify-center">
                <Icon className="w-6 h-6 text-brand-accent-1" />
            </div>
            <p className="text-sm text-brand-text-muted">{title}</p>
            <div className="text-2xl font-bold text-white">{value}</div>
        </div>
        {chart && <div className="w-24 h-16 opacity-70">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activityChartData}>
                    <Tooltip contentStyle={{ display: 'none' }}/>
                    <YAxis domain={['dataMin - 100', 'dataMax + 100']} hide />
                    <Line type="monotone" dataKey="players" stroke="#00FFFF" strokeWidth={2} dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </div>}
    </div>
);

const WorldCard: React.FC<typeof myWorldsData[0]> = ({ name, lastUpdated, image, badges }) => {
    const badgeColors: {[key: string]: string} = {
        'Trending': 'bg-orange-500/20 text-orange-400',
        'DAO Actif': 'bg-purple-500/20 text-purple-400',
        'Play-to-Earn': 'bg-green-500/20 text-green-400',
    };
    return (
        <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden group transition-all duration-300 hover:shadow-glow-violet hover:-translate-y-1">
            <div className="relative">
                <img src={image} alt={name} className="w-full h-32 object-cover"/>
                <div className="absolute top-2 right-2 flex gap-1">
                    {badges.map(badge => <span key={badge} className={`px-2 py-0.5 text-xs font-bold rounded-full ${badgeColors[badge]}`}>{badge}</span>)}
                </div>
            </div>
            <div className="p-4">
                <h4 className="font-bold text-white truncate">{name}</h4>
                <p className="text-xs text-brand-text-muted">Mis à jour: {lastUpdated}</p>
                <div className="grid grid-cols-2 gap-2 mt-3">
                    <button className="py-1.5 text-xs font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-2 transition-colors">Éditeur</button>
                    <button className="py-1.5 text-xs font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-2 transition-colors flex items-center justify-center gap-1"><Play className="w-3 h-3"/>Playtest</button>
                    <button className="py-1.5 text-xs font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-2 transition-colors">Minter</button>
                    <button className="py-1.5 text-xs font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-2 transition-colors">Publier</button>
                </div>
            </div>
        </div>
    );
};

const LandStakingSection: React.FC = () => {
    const { showNotification } = useAppContext();
    const [lands, setLands] = useState(userLandsData);
    
    const handleStake = (id: number) => {
        setLands(lands.map(land => land.id === id ? { ...land, isStaked: true } : land));
        showNotification(`${lands.find(l => l.id === id)?.name} staké !`, 'success');
    };

    const handleUnstake = (id: number) => {
        setLands(lands.map(land => land.id === id ? { ...land, isStaked: false, rewards: 0 } : land));
        showNotification(`${lands.find(l => l.id === id)?.name} unstaké !`);
    };

    const handleClaimAll = () => {
        const totalRewards = lands.reduce((acc, land) => acc + (land.isStaked ? land.rewards : 0), 0).toFixed(2);
        setLands(lands.map(land => ({ ...land, rewards: 0 })));
        showNotification(`${totalRewards} $BDPY de récompenses réclamés !`, 'success');
    };

    const stakedLands = lands.filter(l => l.isStaked);
    const unstakedLands = lands.filter(l => !l.isStaked);
    const totalRewards = stakedLands.reduce((acc, land) => acc + land.rewards, 0);

    return (
        <Section title="Land Staking & Yield" icon={HandCoins}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    <div>
                        <h4 className="font-semibold text-white mb-2">Terrains disponibles</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {unstakedLands.length > 0 ? unstakedLands.map(land => (
                                <div key={land.id} className="bg-brand-surface-2 p-2 rounded-lg text-center">
                                    <img src={land.image} alt={land.name} className="w-full rounded-md aspect-square object-cover"/>
                                    <p className="text-xs font-semibold truncate mt-2">{land.name}</p>
                                    <button onClick={() => handleStake(land.id)} className="w-full mt-2 py-1 text-xs bg-brand-accent-1 text-black font-bold rounded">Stake</button>
                                </div>
                            )) : <p className="text-sm text-brand-text-muted col-span-3 text-center py-4">Aucun terrain disponible.</p>}
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold text-white mb-2">Terrains stakés</h4>
                        <div className="space-y-2">
                             {stakedLands.length > 0 ? stakedLands.map(land => (
                                <div key={land.id} className="bg-brand-surface-2 p-2 rounded-lg flex items-center gap-3">
                                    <img src={land.image} alt={land.name} className="w-12 h-12 rounded-md object-cover"/>
                                    <div className="flex-grow">
                                        <p className="text-sm font-semibold truncate">{land.name}</p>
                                        <p className="text-xs text-green-400">Récompenses: {land.rewards.toFixed(2)} $BDPY</p>
                                    </div>
                                    <button onClick={() => handleUnstake(land.id)} className="px-3 py-1 text-xs bg-brand-primary text-black font-bold rounded">Unstake</button>
                                </div>
                            )) : <p className="text-sm text-brand-text-muted text-center py-4">Aucun terrain staké.</p>}
                        </div>
                    </div>
                </div>
                <div className="md:col-span-1 bg-brand-bg p-4 rounded-lg border border-brand-surface-2">
                    <h4 className="font-bold text-white text-center">Résumé</h4>
                     <div className="text-center my-4">
                        <p className="text-sm text-brand-text-muted">Total des Récompenses</p>
                        <p className="text-3xl font-bold text-green-400">{totalRewards.toFixed(2)} <span className="text-lg">$BDPY</span></p>
                    </div>
                    <button onClick={handleClaimAll} disabled={totalRewards === 0} className="w-full py-2 bg-green-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">
                        Réclamer Tout
                    </button>
                     <div className="mt-4 text-center">
                        <p className="text-sm text-brand-text-muted">APY Estimé</p>
                        <p className="text-xl font-bold text-white">18.5%</p>
                    </div>
                </div>
            </div>
        </Section>
    );
};

// --- MAIN PAGE COMPONENT ---
export default function GamingPlatformPage() {
    const { connectWallet } = useAppContext();
    return (
        <div className="animate-fadeIn space-y-8 md:space-y-12">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Gaming Platform <span className="text-brand-accent-1">– Hub Web3</span></h1>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    <button className="px-3 py-1.5 text-sm font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-1 hover:text-black">Créer un Monde</button>
                    <button className="px-3 py-1.5 text-sm font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-1 hover:text-black">Minter Monde</button>
                    <button className="px-3 py-1.5 text-sm font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-1 hover:text-black">Publier</button>
                    <button onClick={connectWallet} className="px-3 py-1.5 text-sm font-semibold text-black bg-brand-accent-1 rounded-lg flex items-center gap-1"><WalletIcon className="w-4 h-4"/> Connecter</button>
                </div>
            </header>

            {/* Global Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={Mountain} title="Mondes Créés" value={statsData.worlds.toString()} />
                <StatCard icon={Paintbrush} title="Assets NFT" value={statsData.assets.toLocaleString()} />
                <StatCard icon={CircleDollarSign} title="Revenus (30j)" value={<><span className="text-brand-accent-3">{statsData.revenueEth} ETH</span><span className="text-sm text-brand-text-muted"> / {statsData.revenueBdpy.toLocaleString()} $BDPY</span></>} />
                <StatCard icon={Users} title="Joueurs Actifs" value={statsData.activePlayers.toLocaleString()} chart />
            </div>
            
            {/* My Worlds */}
            <section>
                <h2 className="text-3xl font-bold text-white mb-6">Mes Mondes</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {myWorldsData.map(world => <WorldCard key={world.name} {...world} />)}
                    <div className="bg-brand-surface rounded-2xl border-2 border-dashed border-brand-surface-2 flex flex-col items-center justify-center text-brand-text-muted p-6 min-h-[240px] hover:border-brand-accent-1 hover:text-white cursor-pointer transition-colors">
                        <Plus className="w-12 h-12"/>
                        <p className="mt-2 font-bold">Créer un nouveau monde</p>
                    </div>
                </div>
            </section>
            
            <LandStakingSection />

            {/* Templates & Quick Launch */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section>
                    <h3 className="text-2xl font-bold text-white mb-4">Templates de Mondes</h3>
                     <div className="grid grid-cols-3 gap-4">
                        {templatesData.map(template => (
                             <div key={template.name} className="bg-brand-surface rounded-lg border border-brand-surface-2 group transition-all hover:border-brand-accent-2">
                                <img src={template.image} alt={template.name} className="h-20 w-full object-cover rounded-t-lg"/>
                                <p className="text-center font-semibold text-white text-xs p-2">{template.name}</p>
                            </div>
                        ))}
                    </div>
                </section>
                <section>
                    <h3 className="text-2xl font-bold text-white mb-4">Lancement Rapide de Contrats</h3>
                    <div className="space-y-3">
                        <Link href="/NFT721Page" className="block bg-brand-surface p-3 rounded-lg hover:bg-brand-surface-2 flex items-center gap-3"><Boxes className="w-6 h-6 text-brand-accent-3"/><div><p className="font-bold text-white text-sm">Collection d'Assets (ERC-721)</p><p className="text-xs text-brand-text-muted">Pour objets uniques.</p></div></Link>
                        <Link href="/NFT1155Page" className="block bg-brand-surface p-3 rounded-lg hover:bg-brand-surface-2 flex items-center gap-3"><Boxes className="w-6 h-6 text-brand-accent-3"/><div><p className="font-bold text-white text-sm">Objets Multiples (ERC-1155)</p><p className="text-xs text-brand-text-muted">Pour consommables, matériaux.</p></div></Link>
                        <Link href="/CreateTokenPage" className="block bg-brand-surface p-3 rounded-lg hover:bg-brand-surface-2 flex items-center gap-3"><CircleDollarSign className="w-6 h-6 text-brand-accent-3"/><div><p className="font-bold text-white text-sm">Monnaie du jeu (ERC-20)</p><p className="text-xs text-brand-text-muted">Créer l'économie de votre jeu.</p></div></Link>
                    </div>
                </section>
            </div>
            
             {/* Marketplace & Dapp Connections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section>
                    <h3 className="text-2xl font-bold text-white mb-4">Marketplace Intégrée</h3>
                    <div className="bg-brand-surface p-4 rounded-lg space-y-3">
                        {marketplaceData.topSales.map(sale => (
                            <div key={sale.name} className="flex items-center gap-3 p-2 bg-brand-surface-2 rounded-md">
                                <img src={sale.image} alt={sale.name} className="w-10 h-10 rounded"/>
                                <p className="flex-grow font-semibold text-white text-sm">{sale.name}</p>
                                <p className="font-bold text-brand-accent-1 text-sm">{sale.price}</p>
                            </div>
                        ))}
                         <Link href="/NFTMarketplacePage" className="block text-center w-full mt-2 py-2 text-sm font-semibold text-white bg-brand-surface-2 rounded-lg hover:bg-brand-accent-1 hover:text-black">Voir plus</Link>
                    </div>
                </section>
                <section>
                    <h3 className="text-2xl font-bold text-white mb-4">Connecter vos Services Web3</h3>
                     <div className="space-y-3">
                        <Link href="/YieldFarmingPage" className="block bg-brand-surface p-3 rounded-lg hover:bg-brand-surface-2"><p className="font-bold text-white text-sm">DeFi: Créer un pool de liquidité</p></Link>
                        <Link href="/DAOBuilderPage" className="block bg-brand-surface p-3 rounded-lg hover:bg-brand-surface-2"><p className="font-bold text-white text-sm">DAO: Configurer la gouvernance</p></Link>
                        <Link href="/LaunchpoolPage" className="block bg-brand-surface p-3 rounded-lg hover:bg-brand-surface-2"><p className="font-bold text-white text-sm">Launchpad: Préparer une vente d'assets</p></Link>
                    </div>
                </section>
            </div>

            {/* Activity Ticker */}
            <section className="bg-brand-surface rounded-lg border border-brand-surface-2 p-2 overflow-hidden">
                <div className="flex animate-marquee whitespace-nowrap">
                    {activityTickerData.concat(activityTickerData).map((activity, index) => (
                        <div key={index} className="flex items-center gap-2 mx-4 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                            <p className="text-brand-text-muted">{activity}</p>
                        </div>
                    ))}
                </div>
            </section>

             <style>{`
                @keyframes marquee {
                    0% { transform: translateX(0%); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 30s linear infinite;
                }
            `}</style>
        </div>
    );
}