

import React from 'react';
import { Link as LinkIcon, Users, CircleDollarSign, BarChart, Copy } from '../components/icons';

const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string }> = ({ icon: Icon, title, value }) => (
    <div className="bg-brand-surface p-6 rounded-xl border border-brand-surface-2">
        <Icon className="w-8 h-8 mb-4 text-brand-primary" />
        <p className="text-sm text-brand-text-muted">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
    </div>
);

const CommissionRow: React.FC<{ date: string, from: string, amount: string, status: 'Payée' | 'En attente' }> = ({ date, from, amount, status }) => (
     <tr className="border-b border-brand-surface-2 hover:bg-brand-surface-2/30">
        <td className="p-4 text-brand-text">{date}</td>
        <td className="p-4 text-white font-mono">{from}</td>
        <td className="p-4 font-bold text-white">{amount}</td>
        <td className="p-4">
            <span className={`px-3 py-1 text-xs font-bold rounded-full ${status === 'Payée' ? 'bg-brand-secondary/20 text-brand-secondary' : 'bg-brand-text-muted/10 text-brand-text-muted'}`}>
                {status}
            </span>
        </td>
    </tr>
);

export default function AffiliatesPage() {
    const referralLink = "https://blockdeploy.io/join?ref=user123";

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Programme <span className="text-brand-primary">d'Affiliation</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Gagnez des commissions en recommandant BlockDeploy à de nouveaux utilisateurs.</p>
            </header>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatCard icon={LinkIcon} title="Clics" value="1,452" />
                <StatCard icon={Users} title="Inscrits" value="87" />
                <StatCard icon={BarChart} title="Taux de conversion" value="5.99%" />
                <StatCard icon={CircleDollarSign} title="Gains (30j)" value="$1,250" />
            </div>

            <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2 mb-12">
                <h3 className="text-2xl font-bold text-white mb-4">Votre lien d'affiliation</h3>
                <div className="relative">
                    <input type="text" readOnly value={referralLink} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg pl-4 pr-16 py-3 font-mono text-brand-secondary" />
                    <button onClick={() => navigator.clipboard.writeText(referralLink)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-primary text-black rounded-lg hover:bg-opacity-80 transition-opacity" aria-label="Copier le lien d'affiliation" title="Copier le lien d'affiliation">
                        <Copy className="w-5 h-5"/>
                    </button>
                </div>
            </div>

             <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden">
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-white">Historique des commissions</h2>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-brand-surface-2/50">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Date</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Provenance</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Montant</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        <CommissionRow date="15/05/2024" from="Déploiement DApp" amount="$50.00" status="Payée" />
                        <CommissionRow date="12/05/2024" from="Abonnement Pro" amount="$25.00" status="Payée" />
                        <CommissionRow date="28/04/2024" from="Déploiement DApp" amount="$50.00" status="Payée" />
                        <CommissionRow date="25/05/2024" from="Déploiement DApp" amount="$50.00" status="En attente" />
                    </tbody>
                </table>
            </div>
        </div>
    );
}