

import React, { useState } from 'react';
import { Trophy, Users, Star, Gift, Settings } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';

const mockLeaderboard = [
    { rank: 1, user: '0xAb...C9B', xp: 15200, rewards: 'Diamond Tier' },
    { rank: 2, user: '0x1D...6E6', xp: 14850, rewards: 'Gold Tier' },
    { rank: 3, user: '0x7e...eFD', xp: 13500, rewards: 'Gold Tier' },
    { rank: 4, user: '0x3a...bCD', xp: 12100, rewards: 'Silver Tier' },
    { rank: 5, user: '0x9f...aBC', xp: 11500, rewards: 'Silver Tier' },
    { rank: 6, user: '0x2c...dEF', xp: 11200, rewards: 'Silver Tier' },
    { rank: 7, user: '0x8g...hIJ', xp: 10950, rewards: 'Silver Tier' },
    { rank: 8, user: '0x4k...lMN', xp: 10500, rewards: 'Bronze Tier' },
    { rank: 9, user: '0x6o...pQR', xp: 10200, rewards: 'Bronze Tier' },
    { rank: 10, user: '0x1s...tUV', xp: 9900, rewards: 'Bronze Tier' },
    { rank: 42, user: 'Vous', xp: 5600, rewards: 'Bronze Tier' },
];

const LeaderboardRow: React.FC<typeof mockLeaderboard[0]> = ({ rank, user, xp, rewards }) => {
    const isCurrentUser = user === 'Vous';
    const rankColors: { [key: number]: string } = { 1: 'text-brand-primary', 2: 'text-brand-secondary', 3: 'text-brand-text-muted' };
    const tierColors: { [key: string]: string } = {
        'Diamond Tier': 'bg-brand-secondary/20 text-brand-secondary',
        'Gold Tier': 'bg-brand-primary/20 text-brand-primary',
        'Silver Tier': 'bg-brand-surface-2 text-brand-text',
        'Bronze Tier': 'bg-brand-surface-2/50 text-brand-text-muted',
    };
    return (
        <tr className={`border-b border-brand-surface-2 ${isCurrentUser ? 'bg-brand-primary/10' : 'hover:bg-brand-surface-2/30'}`}>
            <td className="p-4 text-center">
                <span className={`font-bold text-lg ${rankColors[rank] || 'text-white'}`}>
                    {rank <= 3 && <Trophy className="w-5 h-5 inline-block mr-2" />}
                    {rank}
                </span>
            </td>
            <td className="p-4 font-semibold text-white">{user}</td>
            <td className="p-4 font-bold text-brand-primary">{xp.toLocaleString()} XP</td>
            <td className="p-4"><span className={`px-3 py-1 text-xs font-bold rounded-full ${tierColors[rewards]}`}>{rewards}</span></td>
        </tr>
    );
};

const ConfigureRewardsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { showNotification } = useAppContext();
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        showNotification("Configuration des récompenses sauvegardée !");
        onClose();
    };
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Action pour gagner des XP</label>
                <select className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white">
                    <option>Déployer un contrat</option>
                    <option>Participer à un vote DAO</option>
                    <option>Staker des tokens</option>
                </select>
            </div>
            <div>
                <label className="text-sm font-medium text-brand-text-muted mb-2 block">XP attribués</label>
                <input type="number" defaultValue="100" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-4 pt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-brand-surface-2 text-white font-semibold rounded-lg">Annuler</button>
                <button type="submit" className="px-6 py-2 bg-brand-primary text-black font-bold rounded-lg">Sauvegarder</button>
            </div>
        </form>
    );
};

export default function XPLeaderboardPage() {
    const [isModalOpen, setModalOpen] = useState(false);
    
    return (
        <div className="animate-fadeIn">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">XP & <span className="text-brand-primary">Classement</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2">Engagez votre communauté avec un système de points d'expérience et des récompenses.</p>
                </div>
                <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-brand-surface-2 text-white font-bold rounded-xl shadow-lg hover:bg-brand-primary/20 hover:text-brand-primary transition-all">
                    <Settings /> Configurer les Récompenses
                </button>
            </header>

            <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                    <thead className="bg-brand-surface-2/50">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted text-center">Rang</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Utilisateur</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">XP</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Récompenses</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mockLeaderboard.map(user => <LeaderboardRow key={user.rank} {...user} />)}
                    </tbody>
                </table>
            </div>
            
            <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Configurer les Actions & Récompenses">
                <ConfigureRewardsModal onClose={() => setModalOpen(false)} />
            </Modal>
        </div>
    );
}