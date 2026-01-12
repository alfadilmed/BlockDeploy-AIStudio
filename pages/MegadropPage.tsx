

import React, { useRef, useState } from 'react';
import { Gift, Users, CheckSquare, UploadCloud, Send, FileText } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';

const DropStatusCard: React.FC<{ title: string, value: string, icon: React.ElementType }> = ({ title, value, icon: Icon }) => (
    <div className="bg-brand-surface-2/50 p-4 rounded-lg flex items-center gap-4">
        <Icon className="w-8 h-8 text-brand-primary"/>
        <div>
            <p className="text-sm text-brand-text-muted">{title}</p>
            <p className="text-xl font-bold text-white">{value}</p>
        </div>
    </div>
);

export default function MegadropPage() {
    const { showNotification } = useAppContext();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);
    const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
    const [fileName, setFileName] = useState('');

    const handlePlanDrop = () => {
        setConfirmModalOpen(true);
    };
    
    const confirmPlanDrop = () => {
        showNotification('Planification du Megadrop initiée !', 'success');
        setConfirmModalOpen(false);
    }

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file.name);
            showNotification(`Fichier "${file.name}" sélectionné.`);
        }
    };
    
    const handleViewDetails = () => {
        setDetailsModalOpen(true);
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Organiser un <span className="text-brand-primary">Megadrop</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Engagez la communauté et récompensez vos utilisateurs avec un événement de distribution massif.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                    <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-2xl font-bold text-white mb-6">Nouveau Megadrop</h3>
                        <div className="space-y-6">
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Token à distribuer</label>
                                <input type="text" placeholder="Adresse du contrat du token" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                             <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Critères d'éligibilité</label>
                                <select className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                                    <option>Snapshot de détenteurs de token</option>
                                    <option>Participants à la gouvernance</option>
                                    <option>Liste d'adresses (CSV)</option>
                                    <option>Utilisateurs d'une DApp spécifique</option>
                                </select>
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".csv" className="hidden" />
                            <div onClick={handleUploadClick} className="border-2 border-dashed border-brand-surface-2 rounded-xl p-8 text-center cursor-pointer hover:border-brand-primary hover:bg-brand-primary/10 transition-colors">
                                <UploadCloud className="w-12 h-12 mx-auto text-brand-text-muted"/>
                                <p className="mt-4 text-white font-semibold">Uploader un fichier CSV d'adresses</p>
                                {fileName ? (
                                    <p className="text-sm text-brand-secondary mt-2 font-mono">{fileName}</p>
                                ) : (
                                    <p className="text-sm text-brand-text-muted">ou glissez-déposez le fichier ici.</p>
                                )}
                            </div>
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Montant par portefeuille éligible</label>
                                <input type="number" placeholder="100" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                            <button onClick={handlePlanDrop} className="w-full mt-6 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg transition-all">
                                Planifier le Megadrop
                            </button>
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-2">
                    <div className="bg-brand-surface p-6 rounded-2xl border-2 border-brand-secondary/40 shadow-glow-secondary sticky top-24">
                        <h3 className="text-2xl font-bold text-white mb-6">Drop Actif: $MAT Season 1</h3>
                        <div className="space-y-4">
                           <DropStatusCard icon={Gift} title="Tokens à distribuer" value="10,000,000 MAT" />
                           <DropStatusCard icon={Users} title="Portefeuilles éligibles" value="25,480" />
                           <DropStatusCard icon={CheckSquare} title="Tokens réclamés" value="6,890,120 (68.9%)" />
                        </div>
                         <div className="mt-6">
                             <p className="text-sm text-brand-text-muted mb-2">Progression</p>
                             <div className="w-full bg-brand-surface-2 rounded-full h-4">
                                <div className="bg-brand-secondary h-4 rounded-full" style={{ width: '68.9%' }}></div>
                            </div>
                         </div>
                         <button onClick={handleViewDetails} className="w-full mt-8 py-2.5 bg-brand-surface-2 hover:bg-brand-secondary text-white font-bold rounded-lg transition-colors">
                            Voir les détails du Drop
                        </button>
                    </div>
                </div>
            </div>

            <Modal isOpen={isConfirmModalOpen} onClose={() => setConfirmModalOpen(false)} title="Confirmer le Megadrop">
                <p className="text-brand-text-muted mb-4">Veuillez vérifier les informations. Une fois planifié, le drop sera prêt à être initié.</p>
                 <div className="space-y-2 bg-brand-bg p-4 rounded-lg border border-brand-surface-2">
                    <div className="flex justify-between"><span className="text-brand-text-muted">Token:</span><span className="font-mono text-white">0x... (from input)</span></div>
                    <div className="flex justify-between"><span className="text-brand-text-muted">Fichier:</span><span className="font-mono text-white">{fileName || "Aucun"}</span></div>
                    <div className="flex justify-between"><span className="text-brand-text-muted">Montant/wallet:</span><span className="font-mono text-white">100</span></div>
                </div>
                 <div className="flex justify-end gap-4 mt-6">
                    <button onClick={() => setConfirmModalOpen(false)} className="px-4 py-2 bg-brand-surface-2 text-white font-semibold rounded-lg">Annuler</button>
                    <button onClick={confirmPlanDrop} className="px-4 py-2 bg-brand-secondary text-white font-semibold rounded-lg flex items-center gap-2"><Send /> Confirmer</button>
                </div>
            </Modal>
            
            <Modal isOpen={isDetailsModalOpen} onClose={() => setDetailsModalOpen(false)} title="Détails de '$MAT Season 1'">
                <p className="text-brand-text-muted mb-4">Voici les informations détaillées sur le Megadrop en cours.</p>
                <div className="space-y-3">
                    <DropStatusCard icon={Gift} title="Total à distribuer" value="10,000,000 MAT" />
                    <DropStatusCard icon={Users} title="Total éligible" value="25,480" />
                    <DropStatusCard icon={Users} title="A réclamé" value="18,123" />
                    <DropStatusCard icon={FileText} title="Adresse du contrat" value="0x123...abc" />
                </div>
                <button onClick={() => setDetailsModalOpen(false)} className="w-full mt-6 py-2 bg-brand-surface-2 text-white font-bold rounded-lg hover:bg-opacity-80">Fermer</button>
            </Modal>
        </div>
    );
}