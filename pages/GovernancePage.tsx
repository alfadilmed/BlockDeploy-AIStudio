

import React, { useState } from 'react';
import { Vote, Shield, CheckCircle2, XCircle, Clock, PlusCircle } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';

type ProposalStatus = 'Active' | 'Passed' | 'Failed';

interface Proposal {
    id: number;
    title: string;
    status: ProposalStatus;
    votesFor: string;
    votesAgainst: string;
    endsIn?: string;
}

const initialProposals: Proposal[] = [
   {id: 5, title: "PIP-05: Partenariat avec une nouvelle marketplace", status: "Active", votesFor: "1,250,000", votesAgainst: "340,000", endsIn: "2 jours"},
   {id: 6, title: "PIP-06: Allouer des fonds au marketing", status: "Active", votesFor: "880,000", votesAgainst: "50,000", endsIn: "5 jours"},
   {id: 4, title: "PIP-04: Augmenter les récompenses de staking", status: "Passed", votesFor: "2,100,000", votesAgainst: "150,000"},
   {id: 3, title: "PIP-03: Refonte du site web", status: "Passed", votesFor: "1,800,000", votesAgainst: "450,000"},
   {id: 2, title: "PIP-02: Changer le logo", status: "Failed", votesFor: "600,000", votesAgainst: "1,200,000"},
];

const ProposalCard: React.FC<{
    title: string;
    status: ProposalStatus;
    votesFor: string;
    votesAgainst: string;
    endsIn?: string;
}> = ({ title, status, votesFor, votesAgainst, endsIn }) => {
    const { showNotification } = useAppContext();
    const statusStyles = {
        Active: { border: 'border-brand-secondary/50', icon: Clock, iconColor: 'text-brand-secondary', textColor: 'text-brand-secondary' },
        Passed: { border: 'border-white/20', icon: CheckCircle2, iconColor: 'text-white', textColor: 'text-white' },
        Failed: { border: 'border-brand-primary/50', icon: XCircle, iconColor: 'text-brand-primary', textColor: 'text-brand-primary' },
    };
    const { border, icon: Icon, iconColor, textColor } = statusStyles[status];
    const totalVotes = parseInt(votesFor.replace(/,/g, '')) + parseInt(votesAgainst.replace(/,/g, ''));
    const forPercentage = totalVotes > 0 ? (parseInt(votesFor.replace(/,/g, '')) / totalVotes) * 100 : 0;
    const againstPercentage = totalVotes > 0 ? (parseInt(votesAgainst.replace(/,/g, '')) / totalVotes) * 100 : 0;

    const handleVote = (vote: 'Pour' | 'Contre') => {
        showNotification(`Vote '${vote}' enregistré pour : ${title}`);
    };

    return (
        <div className={`bg-brand-surface p-6 rounded-2xl border ${border} transition-all duration-300 hover:bg-brand-surface-2/30`}>
            <div className="flex justify-between items-start">
                <h3 className="text-lg font-bold text-white pr-4">{title}</h3>
                <span className={`px-3 py-1 text-xs font-bold rounded-full bg-white/5 ${textColor} flex items-center gap-2`}>
                    <Icon className="w-4 h-4"/>{status}
                </span>
            </div>
            
            <div className="mt-4 space-y-2">
                <div className="w-full bg-brand-surface-2 rounded-full h-3 flex overflow-hidden">
                    <div className="bg-brand-secondary h-full" style={{ width: `${forPercentage}%` }}></div>
                    <div className="bg-brand-primary h-full" style={{ width: `${againstPercentage}%` }}></div>
                </div>
                <div className="flex justify-between text-xs font-mono">
                    <span className="text-brand-secondary">POUR: {votesFor}</span>
                    <span className="text-brand-primary">CONTRE: {votesAgainst}</span>
                </div>
            </div>

            {status === 'Active' && (
                <div className="flex gap-4 mt-6">
                    <button onClick={() => handleVote('Pour')} className="flex-1 py-2 bg-brand-secondary/20 text-brand-secondary font-bold rounded-lg hover:bg-brand-secondary/40 transition-colors">Voter Pour</button>
                    <button onClick={() => handleVote('Contre')} className="flex-1 py-2 bg-brand-primary/20 text-brand-primary font-bold rounded-lg hover:bg-brand-primary/40 transition-colors">Voter Contre</button>
                </div>
            )}
             {endsIn && <p className="text-xs text-brand-text-muted text-center mt-4">Se termine dans {endsIn}</p>}
        </div>
    );
};

export default function GovernancePage() {
    const { showNotification } = useAppContext();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [proposals, setProposals] = useState<Proposal[]>(initialProposals);

    const handleCreateProposal = (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const title = (form.elements.namedItem('title') as HTMLInputElement).value;

        const newProposal: Proposal = {
            id: Date.now(),
            title: title || 'Nouvelle proposition',
            status: "Active",
            votesFor: "0",
            votesAgainst: "0",
            endsIn: "7 jours"
        };

        setProposals(prev => [newProposal, ...prev]);
        showNotification('Nouvelle proposition soumise avec succès !', 'success');
        setCreateModalOpen(false);
    };
    
    const activeProposals = proposals.filter(p => p.status === 'Active');
    const pastProposals = proposals.filter(p => p.status !== 'Active');

    return (
        <div className="animate-fadeIn">
            <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Gouvernance</h1>
                    <p className="text-lg text-brand-text-muted mt-2">Participez aux décisions de votre DAO en votant sur les propositions.</p>
                </div>
                <div className="flex-shrink-0">
                     <button onClick={() => setCreateModalOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-glow-primary transition-all">
                        <PlusCircle /> Créer une proposition
                    </button>
                </div>
            </header>

            <div className="mb-12">
                <label htmlFor="dao-select" className="sr-only">Sélectionner une DAO</label>
                 <select id="dao-select" className="w-full md:w-auto bg-brand-surface border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                    <option>Project Phoenix DAO</option>
                    <option>Art Collectors Guild</option>
                </select>
            </div>
            
            <div className="space-y-12">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-6">Propositions Actives</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {activeProposals.map(p => <ProposalCard key={p.id} {...p} />)}
                    </div>
                    {activeProposals.length === 0 && <p className="text-center py-8 text-brand-text-muted">Aucune proposition active pour le moment.</p>}
                </div>
                 <div>
                    <h2 className="text-2xl font-bold text-white mb-6">Historique des Propositions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {pastProposals.map(p => <ProposalCard key={p.id} {...p} />)}
                    </div>
                     {pastProposals.length === 0 && <p className="text-center py-8 text-brand-text-muted">Aucun historique de propositions.</p>}
                </div>
            </div>

            <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Créer une nouvelle proposition" icon={<PlusCircle />}>
                <form onSubmit={handleCreateProposal} className="space-y-4">
                    <div>
                        <label htmlFor="title" className="text-sm font-medium text-brand-text-muted mb-2 block">Titre de la proposition</label>
                        <input id="title" name="title" type="text" required placeholder="Ex: Allouer des fonds au marketing" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                        <label htmlFor="description" className="text-sm font-medium text-brand-text-muted mb-2 block">Description</label>
                        <textarea id="description" name="description" rows={5} required placeholder="Décrivez votre proposition en détail..." className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={() => setCreateModalOpen(false)} className="px-4 py-2 bg-brand-surface-2 text-white font-semibold rounded-lg">Annuler</button>
                        <button type="submit" className="px-6 py-2 bg-brand-primary text-black font-bold rounded-lg">Soumettre</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}