

import React, { useState } from 'react';
import { Star, Ticket, Trophy, Film } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

const NftTemplateCard: React.FC<{ icon: React.ElementType, title: string, description: string, selected: boolean, onSelect: () => void }> = ({ icon: Icon, title, description, selected, onSelect }) => (
    <div 
        onClick={onSelect}
        className={`bg-brand-surface p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${selected ? 'border-brand-primary shadow-glow-primary' : 'border-brand-surface-2 hover:border-brand-primary/50'}`}
    >
        <Icon className={`w-10 h-10 mb-4 transition-colors duration-300 ${selected ? 'text-brand-primary' : 'text-brand-text-muted'}`} />
        <h4 className="text-lg font-bold text-white">{title}</h4>
        <p className="text-sm text-brand-text-muted mt-1">{description}</p>
    </div>
);


export default function FanNFTPage() {
    const { showNotification } = useAppContext();
    const [selectedTemplate, setSelectedTemplate] = useState('Collectible');

    const handleCreate = () => {
        showNotification(`Création de la collection de Fan NFTs "${selectedTemplate}" initiée.`);
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Créer des <span className="text-brand-primary">Fan NFTs</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Récompensez la fidélité de vos fans avec des NFTs uniques et mémorables.</p>
            </header>

            <div className="max-w-5xl mx-auto">
                <div className="mb-10 text-center">
                    <h2 className="text-2xl font-bold text-white mb-4">1. Choisissez un modèle pour votre Fan NFT</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <NftTemplateCard icon={Star} title="Collectible" description="Moments iconiques, cartes de joueurs, autographes digitaux." selected={selectedTemplate === 'Collectible'} onSelect={() => setSelectedTemplate('Collectible')} />
                        <NftTemplateCard icon={Ticket} title="Passe d'accès" description="Accès VIP, entrée pour un match, pass backstage." selected={selectedTemplate === 'Passe d\'accès'} onSelect={() => setSelectedTemplate('Passe d\'accès')} />
                        <NftTemplateCard icon={Trophy} title="Trophée de fidélité" description="Récompense pour les fans de la première heure, badges de participation." selected={selectedTemplate === 'Trophée de fidélité'} onSelect={() => setSelectedTemplate('Trophée de fidélité')} />
                        <NftTemplateCard icon={Film} title="Part de média" description="Possédez une part d'un futur contenu (musique, court-métrage)." selected={selectedTemplate === 'Part de média'} onSelect={() => setSelectedTemplate('Part de média')} />
                    </div>
                </div>
                
                <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                    <h2 className="text-2xl font-bold text-white mb-6">2. Configurez votre collection de NFTs "{selectedTemplate}"</h2>
                    <div className="space-y-6">
                         <div>
                            <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom de la collection</label>
                            <input type="text" placeholder={`Ex: Moments d'anthologie`} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nombre d'exemplaires</label>
                                <input type="number" placeholder="100" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                             <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Méthode de distribution</label>
                                <select className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                                    <option>Airdrop gratuit</option>
                                    <option>Achat direct (mint)</option>
                                    <option>Récompense pour une action</option>
                                </select>
                            </div>
                        </div>
                        <button onClick={handleCreate} className="w-full mt-6 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg transition-all">
                            Créer et Minter les NFTs
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}