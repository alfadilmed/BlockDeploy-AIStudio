import React from 'react';
import { CircleDollarSign, Settings, Code, CheckSquare } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';

const codeSnippet = {
    "html": "<div id='blockdeploy-payment-widget'></div>",
    "script": "<script src='https://sdk.blockdeploy.io/payments.js'></script>",
    "initialize": "BlockDeployPayments.create({\n  container: '#blockdeploy-payment-widget',\n  apiKey: 'YOUR_API_KEY',\n  amount: 99.99,\n  currency: 'USD'\n});"
};

const TransactionRow: React.FC<{ id: string, amount: string, token: string, status: string }> = ({ id, amount, token, status }) => (
    <tr className="border-b border-brand-surface-2 hover:bg-brand-surface-2/30">
        <td className="p-4 font-mono text-brand-text-muted">{id}</td>
        <td className="p-4 text-white font-bold">{amount}</td>
        <td className="p-4 text-white">{token}</td>
        <td className="p-4"><span className="px-3 py-1 text-xs font-bold rounded-full bg-brand-secondary/20 text-brand-secondary">{status}</span></td>
    </tr>
);

export default function CryptoPaymentsPage() {
    const { showNotification } = useAppContext();
    const formattedCode = `<!-- 1. Add this div where you want the widget -->
${codeSnippet.html}

<!-- 2. Include the SDK script -->
${codeSnippet.script}

<!-- 3. Initialize the payment widget -->
<script>
  ${codeSnippet.initialize}
</script>`;

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Intégration de <span className="text-brand-primary">Paiements Crypto</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Acceptez facilement les paiements en cryptomonnaies sur votre site ou DApp.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-8">
                    <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3"><Settings /> Configuration</h3>
                        <div className="space-y-4">
                             <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Monnaies acceptées</label>
                                <div className="flex flex-wrap gap-2">
                                    <span className="flex items-center gap-2 bg-brand-surface-2 px-3 py-1 rounded-full cursor-pointer"><CheckSquare className="w-4 h-4 text-brand-secondary"/> ETH</span>
                                    <span className="flex items-center gap-2 bg-brand-surface-2 px-3 py-1 rounded-full cursor-pointer"><CheckSquare className="w-4 h-4 text-brand-secondary"/> USDC</span>
                                    <span className="flex items-center gap-2 bg-brand-surface-2 px-3 py-1 rounded-full cursor-pointer"><CheckSquare className="w-4 h-4 text-brand-secondary"/> USDT</span>
                                    <span className="flex items-center gap-2 bg-brand-surface-2 px-3 py-1 rounded-full cursor-pointer">MATIC</span>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Adresse de réception</label>
                                <input type="text" defaultValue="0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3"><Code /> Code d'intégration du Widget</h3>
                        <CodeViewer code={formattedCode} language="typescript" />
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <h3 className="text-2xl font-bold text-white mb-6 text-center">Aperçu du Widget</h3>
                    <div className="bg-white text-black p-6 rounded-2xl shadow-2xl sticky top-24">
                        <h4 className="font-bold text-lg text-center">Payer avec Crypto</h4>
                        <div className="mt-4">
                            <p className="text-sm text-gray-500">Montant</p>
                            <p className="text-3xl font-bold">$99.99 USD</p>
                        </div>
                        <div className="mt-6 space-y-3">
                            <button onClick={() => showNotification('Sélection de Ethereum pour le paiement...')} className="w-full py-3 border-2 border-gray-200 rounded-lg font-semibold text-left px-4 flex items-center gap-3 hover:border-blue-500">
                                <img src="https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=032" className="w-6 h-6"/> Ethereum
                            </button>
                            <button onClick={() => showNotification('Sélection de USDC pour le paiement...')} className="w-full py-3 border-2 border-gray-200 rounded-lg font-semibold text-left px-4 flex items-center gap-3 hover:border-blue-500">
                                <img src="https://cryptologos.cc/logos/usd-coin-usdc-logo.svg?v=032" className="w-6 h-6"/> USDC
                            </button>
                        </div>
                         <button onClick={() => showNotification('Ouverture de la modale de connexion du wallet...')} className="w-full mt-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700">Connecter le Wallet & Payer</button>
                    </div>
                </div>
            </div>

             <div className="mt-12 bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden">
                <div className="p-6"><h2 className="text-2xl font-bold text-white">Dernières Transactions</h2></div>
                <table className="w-full text-left">
                    <thead className="bg-brand-surface-2/50">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">ID</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Montant</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Token</th>
                            <th className="p-4 text-sm font-semibold text-brand-text-muted">Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        <TransactionRow id="tx_123abc" amount="99.99" token="USDC" status="Confirmé" />
                        <TransactionRow id="tx_456def" amount="0.05" token="ETH" status="Confirmé" />
                    </tbody>
                </table>
            </div>
        </div>
    );
}
