import React, { useState } from 'react';
import { Send, List, History, CheckCircle2 } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';

interface AirdropHistory {
    date: string;
    token: string;
    amount: string;
    recipients: number;
}

const initialHistory: AirdropHistory[] = [
    { date: "24/05/2024", token: "MAT", amount: "50,000", recipients: 350 },
    { date: "12/04/2024", token: "NFTC", amount: "10,000", recipients: 120 },
];

const AirdropHistoryItem: React.FC<AirdropHistory> = ({ date, token, amount, recipients }) => (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-brand-surface-2/50 rounded-lg gap-4">
        <div className="flex-1">
            <p className="text-white font-bold">{token} Airdrop</p>
            <p className="text-sm text-brand-text-muted">{date}</p>
        </div>
        <div className="flex-1 text-left sm:text-center">
            <p className="text-sm text-brand-text-muted">Total distribué</p>
            <p className="font-semibold text-white">{amount} {token}</p>
        </div>
        <div className="flex-1 text-left sm:text-center">
            <p className="text-sm text-brand-text-muted">Destinataires</p>
            <p className="font-semibold text-white">{recipients}</p>
        </div>
        <div className="flex-shrink-0">
             <span className="px-3 py-1 text-xs font-bold rounded-full bg-brand-secondary/20 text-brand-secondary flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4"/>
                Terminé
            </span>
        </div>
    </div>
);


export default function AirdropToolPage() {
    const { showNotification } = useAppContext();
    const [listValue, setListValue] = useState('');
    const [tokenAddress, setTokenAddress] = useState('0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984'); // Example: UNI Token
    const [history, setHistory] = useState<AirdropHistory[]>(initialHistory);
    const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
    const [airdropDetails, setAirdropDetails] = useState({ count: 0, total: 0, tokenSymbol: 'TOKEN' });

    const handleSend = () => {
        const lines = listValue.trim().split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0 || listValue.trim() === '') {
            showNotification('La liste des destinataires est vide.', 'error');
            return;
        }

        let totalAmount = 0;
        let recipientCount = 0;
        const addressRegex = /^0x[a-fA-F0-9]{40}$/;

        for (const line of lines) {
            const parts = line.split(/[,;\s]+/);
            if (parts.length !== 2) {
                showNotification(`Ligne invalide détectée: "${line}". Le format doit être "adresse,montant".`, 'error');
                return;
            }
            const [address, amountStr] = parts;
            const amount = parseFloat(amountStr);
            if (!address || !amountStr || isNaN(amount) || !addressRegex.test(address.trim())) {
                showNotification(`Ligne invalide détectée: "${line}". Le format doit être "adresse,montant".`, 'error');
                return;
            }
            totalAmount += amount;
            recipientCount++;
        }
        
        // A real implementation would get the symbol from the token address
        const tokenSymbol = "MYT"; 
        setAirdropDetails({ count: recipientCount, total: totalAmount, tokenSymbol });
        setConfirmModalOpen(true);
    };

    const handleConfirmSend = () => {
        const newHistoryItem: AirdropHistory = {
            date: new Date().toLocaleDateString('fr-FR'),
            token: airdropDetails.tokenSymbol,
            amount: airdropDetails.total.toLocaleString(),
            recipients: airdropDetails.count
        };
        setHistory(prev => [newHistoryItem, ...prev]);
        setConfirmModalOpen(false);
        setListValue('');
        showNotification('Airdrop envoyé avec succès !');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Airdrop <span className="text-brand-primary">Tool</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Distribuez rapidement et efficacement des tokens à une liste de portefeuilles.</p>
            </header>
            
            <div className="max-w-4xl mx-auto">
                <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                    <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3"><Send /> Lancer un nouvel Airdrop</h3>
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="token-address" className="text-sm font-medium text-brand-text-muted mb-2 block">Adresse du contrat du token</label>
                            <input id="token-address" type="text" placeholder="0x..." value={tokenAddress} onChange={e => setTokenAddress(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                        </div>
                        <div>
                            <label htmlFor="recipient-list" className="text-sm font-medium text-brand-text-muted mb-2 block">Liste des destinataires et montants</label>
                            <textarea
                                id="recipient-list"
                                value={listValue}
                                onChange={e => setListValue(e.target.value)}
                                placeholder="Format: adresse,montant&#10;0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B,100&#10;0x1Db3439a222C519ab44bb1144fC28167b4Fa6EE6,250"
                                className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white font-mono text-sm h-48 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                aria-label="Liste des destinataires et montants"
                            ></textarea>
                            <p className="text-xs text-brand-text-muted mt-2">Une ligne par destinataire, au format `adresse,montant`. Le total des tokens sera calculé automatiquement.</p>
                        </div>
                         <button onClick={handleSend} className="w-full mt-6 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg transition-all">
                            Vérifier et Envoyer
                        </button>
                    </div>
                </div>

                <div className="mt-12">
                     <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3"><History /> Historique des Airdrops</h3>
                     <div className="space-y-4">
                        {history.length > 0 ? (
                           history.map((item, index) => <AirdropHistoryItem key={index} {...item} />)
                        ) : (
                           <p className="text-center text-brand-text-muted py-8">Aucun airdrop dans l'historique.</p>
                        )}
                     </div>
                </div>
            </div>

            <Modal isOpen={isConfirmModalOpen} onClose={() => setConfirmModalOpen(false)} title="Confirmer l'Airdrop">
                 <div>
                    <p className="text-brand-text-muted mb-4">Veuillez vérifier les détails de l'airdrop. Cette action est irréversible et initiera des transactions sur la blockchain.</p>
                    <div className="space-y-3 bg-brand-bg p-4 rounded-lg border border-brand-surface-2">
                        <div className="flex justify-between">
                            <span className="text-brand-text-muted">Nombre de destinataires:</span>
                            <span className="font-bold text-white">{airdropDetails.count}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-brand-text-muted">Montant total à distribuer:</span>
                             <span className="font-bold text-white">{airdropDetails.total.toLocaleString()} {airdropDetails.tokenSymbol}</span>
                        </div>
                    </div>
                    <div className="flex justify-end gap-4 mt-6">
                        <button onClick={() => setConfirmModalOpen(false)} className="px-4 py-2 bg-brand-surface-2 text-white font-semibold rounded-lg hover:bg-opacity-80 transition-opacity">Annuler</button>
                        <button onClick={handleConfirmSend} className="px-4 py-2 bg-brand-secondary text-white font-semibold rounded-lg flex items-center gap-2 hover:bg-opacity-80 transition-colors"><CheckCircle2 className="w-5 h-5"/> Confirmer et Envoyer</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}