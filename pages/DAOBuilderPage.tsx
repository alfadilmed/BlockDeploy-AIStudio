import React from 'react';
import { Shield, Coins, Vote, Gem } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Link from '../components/Link';

const DAOCard: React.FC<{ name: string, members: number, proposals: number, treasury: string }> = ({ name, members, proposals, treasury }) => {
    return (
        <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2 transition-all duration-300 hover:border-brand-secondary hover:shadow-glow-secondary">
            <h3 className="text-xl font-bold text-white flex items-center gap-3"><Shield /> {name}</h3>
            <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                <div>
                    <p className="text-2xl font-bold text-white">{members}</p>
                    <p className="text-xs text-brand-text-muted">Membres</p>
                </div>
                <div>
                    <p className="text-2xl font-bold text-white">{proposals}</p>
                    <p className="text-xs text-brand-text-muted">Propositions</p>
                </div>
                 <div>
                    <p className="text-2xl font-bold text-white">{treasury}</p>
                    <p className="text-xs text-brand-text-muted">Trésorerie</p>
                </div>
            </div>
            <Link href="/GovernancePage" className="block w-full text-center mt-6 py-2 bg-brand-secondary/80 hover:bg-brand-secondary text-white font-bold rounded-lg transition-colors">
                Accéder à la DAO
            </Link>
        </div>
    );
};

export default function DAOBuilderPage() {
    const { showNotification } = useAppContext();

    const handleLaunch = () => {
        showNotification('Lancement de la nouvelle DAO initié !');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">DAO <span className="text-brand-primary">Builder</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Créez et lancez votre propre Organisation Autonome Décentralisée sans écrire une ligne de code.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                    <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-2xl font-bold text-white mb-6">Créer une nouvelle DAO</h3>
                        <div className="space-y-6">
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom de la DAO</label>
                                <input type="text" placeholder="Ex: Nova Collective" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                            
                            <div className="border-t border-brand-surface-2 pt-6">
                                <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Coins /> Token de Gouvernance</h4>
                                <select className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                                    <option>Utiliser un token existant</option>
                                    <option>Créer un nouveau token de gouvernance</option>
                                </select>
                            </div>
                            
                            <div className="border-t border-brand-surface-2 pt-6">
                                <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Vote /> Paramètres de vote</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-medium text-brand-text-muted mb-2 block">Quorum (%)</label>
                                        <input type="number" placeholder="4" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-brand-text-muted mb-2 block">Durée de vote (heures)</label>
                                        <input type="number" placeholder="72" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                    </div>
                                </div>
                            </div>
                            
                            <button onClick={handleLaunch} className="w-full mt-6 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-glow-primary transition-all">
                                Lancer ma DAO
                            </button>
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-2">
                    <h3 className="text-2xl font-bold text-white mb-6">Mes DAOs</h3>
                    <div className="space-y-6">
                        <DAOCard name="Project Phoenix DAO" members={1250} proposals={15} treasury="$1.2M" />
                        <DAOCard name="Art Collectors Guild" members={340} proposals={8} treasury="$5.6M" />
                    </div>
                </div>
            </div>
        </div>
    );
}