

import React from 'react';
import { Users, Vote, Ticket, Gift } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

const UtilityCard: React.FC<{ icon: React.ElementType, title: string, description: string }> = ({ icon: Icon, title, description }) => (
    <div className="bg-brand-surface-2/50 p-6 rounded-xl border border-brand-surface-2 text-center">
        <Icon className="w-12 h-12 mx-auto text-brand-primary" />
        <h4 className="font-bold text-white mt-4">{title}</h4>
        <p className="text-sm text-brand-text-muted mt-2">{description}</p>
    </div>
);


export default function FanTokenPage() {
    const { showNotification } = useAppContext();

    const handleCreate = () => {
        showNotification('Création du Fan Token initiée !');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Lancer un <span className="text-brand-primary">Fan Token</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Créez un token pour fédérer et engager votre communauté de fans comme jamais auparavant.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div>
                    <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-2xl font-bold text-white mb-6">Configuration du Fan Token</h3>
                        <div className="space-y-6">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom du Token</label>
                                    <input type="text" placeholder="Ex: Titans Fan Token" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Symbole</label>
                                    <input type="text" placeholder="Ex: TITAN" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Total Supply</label>
                                <input type="number" placeholder="40000000" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                             <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Distribution initiale</label>
                                <p className="text-xs text-brand-text-muted">Comment les tokens seront-ils distribués au lancement ?</p>
                                <select className="w-full mt-2 bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                                    <option>Vente publique (Fan Token Offering)</option>
                                    <option>Airdrop aux membres existants</option>
                                    <option>Récompenses de participation</option>
                                </select>
                            </div>
                            <button onClick={handleCreate} className="w-full mt-6 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg transition-all">
                                Créer mon Fan Token
                            </button>
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-white mb-6">Utilités du Token</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <UtilityCard icon={Vote} title="Votes & Sondages" description="Laissez vos fans décider des prochains maillots, musiques d'entrée, etc." />
                        <UtilityCard icon={Ticket} title="Accès Exclusifs" description="Accès prioritaires à la billetterie, aux rencontres avec les joueurs/artistes." />
                        <UtilityCard icon={Gift} title="Récompenses & Merch" description="Accès à des NFTs et du merchandising exclusifs pour les détenteurs." />
                        <UtilityCard icon={Users} title="Contenu VIP" description="Accès à des contenus en coulisses, interviews et documentaires privés." />
                    </div>
                </div>
            </div>
        </div>
    );
}