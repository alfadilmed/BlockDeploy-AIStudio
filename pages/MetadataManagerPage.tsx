

import React, { useRef, useState } from 'react';
import { FileJson, Edit, UploadCloud, Check, Save } from '../components/icons';
import { DUMMY_DAPPS } from '../constants';
import { useAppContext } from '../contexts/AppContext';

const mockMetadata = {
    "name": "Cybernetic Ape #234",
    "description": "A CyberApe from the year 3042.",
    "image": "ipfs://Qm.../234.png",
    "attributes": [
        { "trait_type": "Background", "value": "Neon Grid" },
        { "trait_type": "Fur", "value": "Chrome" },
        { "trait_type": "Eyes", "value": "Laser" }
    ]
};

export default function MetadataManagerPage() {
    const { showNotification } = useAppContext();
    const [jsonContent, setJsonContent] = useState(JSON.stringify(mockMetadata, null, 2));
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };
    
    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            showNotification(`Fichier "${file.name}" sélectionné pour la mise à jour groupée.`);
        }
    };
    
    const handleValidate = () => {
        try {
            JSON.parse(jsonContent);
            showNotification('Le JSON est valide !', 'success');
        } catch (error: any) {
            showNotification(`Erreur de validation JSON: ${error.message}`, 'error');
        }
    };
    
    const handleSave = () => {
        handleValidate(); // Auto-validate before saving
        showNotification('Sauvegarde des métadonnées initiée.');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Metadata <span className="text-brand-primary">Manager</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Gérez et mettez à jour facilement les métadonnées de vos collections NFT.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                     <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2 sticky top-24">
                        <h3 className="text-xl font-bold text-white mb-4">Gestion</h3>
                         <div>
                            <label className="text-sm font-medium text-brand-text-muted mb-2 block">Sélectionner une collection</label>
                            <select className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                                <option>CyberApes</option>
                                {DUMMY_DAPPS.filter(d => d.name.includes("NFT")).map(dapp => <option key={dapp.id}>{dapp.name}</option>)}
                            </select>
                        </div>
                        <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".json,.csv" className="hidden" />
                        <div onClick={handleUploadClick} className="mt-6 border-2 border-dashed border-brand-surface-2 rounded-xl p-6 text-center cursor-pointer hover:border-brand-primary hover:bg-brand-primary/10 transition-colors">
                            <UploadCloud className="w-10 h-10 mx-auto text-brand-text-muted"/>
                            <p className="mt-3 text-white font-semibold">Mise à jour groupée</p>
                            <p className="text-xs text-brand-text-muted">Uploadez un fichier JSON ou CSV.</p>
                        </div>
                     </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-white">Éditeur de Métadonnées</h3>
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mr-2">Token ID:</label>
                                <input type="number" defaultValue="234" className="w-24 bg-brand-bg border border-brand-surface-2 rounded-lg px-3 py-1 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                        </div>
                        <div className="bg-brand-bg rounded-lg border border-brand-surface-2 relative">
                            <textarea
                                value={jsonContent}
                                onChange={(e) => setJsonContent(e.target.value)}
                                className="w-full h-96 p-4 font-mono text-sm text-brand-text-muted bg-transparent focus:outline-none resize-none"
                            ></textarea>
                        </div>
                        <div className="flex gap-4 mt-6">
                            <button onClick={handleValidate} className="flex-1 flex items-center justify-center gap-2 py-3 bg-brand-surface-2 text-white font-bold rounded-lg hover:bg-opacity-70 transition-opacity">
                                <Check className="w-5 h-5"/> Valider le JSON
                            </button>
                            <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-2 py-3 bg-brand-primary text-black font-bold rounded-lg shadow-lg hover:shadow-glow-primary">
                                <Save className="w-5 h-5"/> Sauvegarder
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}