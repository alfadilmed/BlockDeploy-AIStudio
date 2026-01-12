import React, { useState } from 'react';
import { BookUser, ChevronRight } from '../components/icons';

const docContent: { [key: string]: React.ReactNode } = {
    'Bienvenue': (
        <>
            <h2>Bienvenue sur BlockDeploy</h2>
            <p>BlockDeploy est une plateforme no-code conçue pour simplifier radicalement le processus de création, de déploiement et de gestion de smart contracts et d'applications décentralisées (DApps). Que vous soyez un développeur expérimenté cherchant à accélérer votre workflow ou un entrepreneur souhaitant lancer un projet Web3 sans expertise technique approfondie, BlockDeploy est l'outil qu'il vous faut.</p>
            <h3>Notre Mission</h3>
            <p>Notre mission est de démocratiser l'accès à la technologie blockchain en fournissant des outils intuitifs, puissants et sécurisés. Nous croyons que l'avenir du web est décentralisé, et nous voulons donner à chacun les moyens de participer à cette révolution.</p>
            <h3>Que pouvez-vous construire ?</h3>
            <ul>
                <li><strong>Tokens Fongibles (ERC-20):</strong> Créez la monnaie de votre projet, un fan token ou un token utilitaire.</li>
                <li><strong>NFTs (ERC-721/1155):</strong> Lancez des collections d'art digital, des items de jeu, des memberships, etc.</li>
                <li><strong>DeFi:</strong> Mettez en place des pools de staking, des launchpools ou des programmes de yield farming.</li>
                <li><strong>DAOs:</strong> Fondez une organisation autonome décentralisée pour une gouvernance communautaire.</li>
            </ul>
        </>
    ),
    'Démarrage rapide': (
        <>
            <h2>Démarrage rapide</h2>
            <p>Lancer votre premier contrat avec BlockDeploy est un jeu d'enfant. Suivez ces trois étapes simples :</p>
            <ol>
                <li><strong>Connectez votre Wallet :</strong> Utilisez le bouton "Connecter Wallet" en haut à droite pour vous connecter avec MetaMask ou WalletConnect.</li>
                <li><strong>Choisissez un modèle :</strong> Naviguez vers la section désirée (par exemple, "Créer un Token") et remplissez les informations de base.</li>
                <li><strong>Déployez :</strong> Cliquez sur "Déployer". BlockDeploy s'occupe de la compilation et du déploiement sur la blockchain de votre choix.</li>
            </ol>
            <pre><code>{`// Exemple de démarrage rapide avec notre SDK (bientôt disponible)
import BlockDeploy from '@blockdeploy/sdk';

const client = new BlockDeploy('YOUR_API_KEY');

async function deployToken() {
    const contract = await client.createToken({
        name: 'My Token',
        symbol: 'MTK',
    });
    console.log('Contract deployed at:', contract.address);
}`}</code></pre>
        </>
    ),
    'Créer un token ERC-20': (
        <>
            <h2>Guide : Créer un token ERC-20</h2>
            <p>Ce guide vous montrera comment utiliser notre interface pour déployer un token ERC-20 standard.</p>
            <p>Rendez-vous sur la page <a href="#/CreateTokenPage">"Créer un Token"</a>. Vous y trouverez les champs suivants :</p>
            <ul>
                <li><strong>Nom du Token :</strong> Le nom complet de votre token (ex: "My Awesome Token").</li>
                <li><strong>Symbole :</strong> Le symbole boursier de votre token (ex: "MAT").</li>
                <li><strong>Total Supply :</strong> La quantité totale de tokens qui existera.</li>
            </ul>
            <p>Vous pouvez également sélectionner des fonctionnalités optionnelles comme "Burnable" (permet de détruire des tokens) ou "Mintable" (permet d'en créer de nouveaux après le déploiement). Une fois configuré, cliquez sur "Vérifier & Déployer".</p>
        </>
    ),
};

const navLinks = [
    { section: 'Introduction', items: ['Bienvenue', 'Démarrage rapide'] },
    { section: 'Guides', items: ['Créer un token ERC-20'] }
];

const DocLink: React.FC<{ title: string, active?: boolean, onClick: () => void }> = ({ title, active, onClick }) => (
    <button onClick={onClick} className={`w-full flex justify-between items-center px-4 py-2 rounded-lg text-sm text-left transition-colors ${active ? 'bg-brand-primary/10 text-brand-primary font-bold' : 'text-brand-text-muted hover:bg-brand-surface-2 hover:text-white'}`}>
        {title}
        {active && <ChevronRight className="w-4 h-4" />}
    </button>
);


export default function DocumentationPage() {
    const [activeArticle, setActiveArticle] = useState('Bienvenue');

    return (
        <div className="animate-fadeIn">
             <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Documentation</h1>
                <p className="text-lg text-brand-text-muted mt-2">Trouvez tout ce dont vous avez besoin pour construire avec BlockDeploy.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <aside className="lg:col-span-1">
                    <div className="bg-brand-surface p-4 rounded-2xl border border-brand-surface-2 sticky top-24">
                        {navLinks.map(section => (
                            <div key={section.section} className="mb-4">
                                <h3 className="text-lg font-bold text-white p-2 mb-2">{section.section}</h3>
                                <nav className="space-y-1">
                                    {section.items.map(item => (
                                        <DocLink 
                                            key={item}
                                            title={item} 
                                            active={activeArticle === item} 
                                            onClick={() => setActiveArticle(item)} 
                                        />
                                    ))}
                                </nav>
                            </div>
                        ))}
                    </div>
                </aside>
                <main className="lg:col-span-3">
                    <article className="prose prose-invert prose-headings:font-orbitron prose-headings:text-brand-primary prose-a:text-brand-secondary max-w-none bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                        {docContent[activeArticle] || <p>Contenu non trouvé.</p>}
                    </article>
                </main>
            </div>
        </div>
    );
}
