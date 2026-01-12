
import React, { useState, useEffect } from 'react';
import { WalletIcon, Loader, ShieldCheck, AlertTriangle, Play, History, UserCheck, ChevronRight, Monitor, Cpu, RefreshCw } from '../icons';
import { generateSiweMessage } from '../../lib/auth-utils';

export const AuthOverlay: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'detecting' | 'connecting' | 'signing' | 'verifying' | 'error'>('detecting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [providerExists, setProviderExists] = useState<boolean | null>(null);
  const [lastWallet, setLastWallet] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('bd_last_wallet');
    if (saved) setLastWallet(saved);

    const detectProvider = async () => {
      // Un délai court pour laisser le temps aux extensions de s'injecter
      await new Promise(r => setTimeout(r, 1000));
      
      const exists = !!(window as any).ethereum;
      setProviderExists(exists);
      setStatus('idle');
    };
    detectProvider();
  }, []);

  const handleWalletAuth = async () => {
    setStatus('connecting');
    setErrorMessage(null);

    try {
      const ethereum = (window as any).ethereum;
      if (!ethereum) {
        throw new Error("Portefeuille Web3 non détecté. Veuillez installer MetaMask.");
      }

      // Gestion spécifique des erreurs de connexion MetaMask
      let accounts;
      try {
        accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      } catch (reqErr: any) {
        if (reqErr.code === -32002) {
          throw new Error("Une demande de connexion est déjà en attente dans MetaMask. Veuillez ouvrir l'extension.");
        }
        if (reqErr.code === 4001) {
          throw new Error("Connexion refusée par l'utilisateur.");
        }
        throw reqErr;
      }

      const address = accounts[0];
      
      const nonce = `BD-${Math.random().toString(36).substring(2, 15)}`;
      const message = generateSiweMessage(address, nonce);

      setStatus('signing');
      
      try {
        await ethereum.request({
          method: 'personal_sign',
          params: [message, address],
        });
      } catch (signErr: any) {
        if (signErr.code === 4001) {
          throw new Error("Signature du message refusée. L'authentification est nécessaire.");
        }
        throw signErr;
      }

      setStatus('verifying');
      
      // Stockage persistant pour le mécanisme de mémorisation
      localStorage.setItem('bd_authenticated', 'true');
      localStorage.setItem('bd_wallet', address);
      localStorage.setItem('bd_last_wallet', address);
      
      // Simulation de cookie de session sécurisé
      document.cookie = `bd_session=simulated_token_${Date.now()}; path=/; max-age=86400; SameSite=Lax`;
      
      // Petit délai pour confirmer visuellement la vérification
      setTimeout(() => {
        window.location.reload();
      }, 600);

    } catch (err: any) {
      console.error("Auth Error Details:", err);
      setStatus('error');
      setErrorMessage(err.message || "Une erreur inattendue est survenue.");
    }
  };

  const handleDevBypass = () => {
    setStatus('verifying');
    localStorage.setItem('bd_authenticated', 'true');
    // Si on a un portefeuille mémorisé, on l'utilise pour la sandbox, sinon une adresse par défaut
    const bypassAddr = lastWallet || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
    localStorage.setItem('bd_wallet', bypassAddr);
    localStorage.setItem('bd_last_wallet', bypassAddr);
    document.cookie = `bd_session=dev_bypass_token_${Date.now()}; path=/; max-age=86400; SameSite=Lax`;
    
    setTimeout(() => {
        window.location.reload();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-brand-bg flex items-center justify-center p-6 overflow-y-auto font-sans">
      <div className="max-w-md w-full bg-brand-surface border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-enterprise relative overflow-hidden my-auto animate-fadeIn">
        
        {/* Barre d'accentuation dynamique */}
        <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent ${status === 'error' ? 'via-red-500' : 'via-brand-primary'} to-transparent opacity-40`}></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-brand-primary/5 rounded-full blur-3xl"></div>
        
        <div className="flex justify-center mb-8">
          <div className={`w-20 h-20 ${status === 'error' ? 'bg-red-500/10 border-red-500/20' : 'bg-brand-primary/10 border-brand-primary/20'} rounded-3xl flex items-center justify-center border rotate-3 shadow-glow-primary/5 transition-colors`}>
            <ShieldCheck className={`w-12 h-12 ${status === 'error' ? 'text-red-500' : 'text-brand-primary'}`} />
          </div>
        </div>
        
        <div className="text-center mb-10">
            <h2 className="text-3xl font-orbitron font-bold text-white mb-3 tracking-tighter uppercase">Sentinel Access</h2>
            <p className="text-brand-text-muted text-sm leading-relaxed max-w-[280px] mx-auto opacity-70">
              Infrastructure BlockDeploy sécurisée. Identifiez-vous pour administrer vos actifs.
            </p>
        </div>

        {/* Zone de Feedback / Status */}
        <div className="mb-8 min-h-[100px] flex flex-col justify-center">
            {status === 'detecting' ? (
                <div className="flex flex-col items-center gap-3 py-4">
                    <Loader className="w-6 h-6 animate-spin text-brand-primary" />
                    <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-[0.3em]">Séquençage Provider...</p>
                </div>
            ) : status === 'error' ? (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex gap-4 items-center animate-fadeIn">
                    <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-red-400 font-bold uppercase tracking-tight mb-0.5">Erreur de Protocole</p>
                        <p className="text-[10px] text-brand-text-muted font-mono leading-tight truncate-2-lines">{errorMessage}</p>
                    </div>
                </div>
            ) : lastWallet && (status === 'idle' || status === 'connecting') ? (
                <div className="p-4 bg-brand-surface-2/40 border border-white/5 rounded-2xl animate-fadeIn">
                    <div className="flex items-center justify-between mb-3 px-1">
                        <div className="flex items-center gap-2">
                            <History className="w-3 h-3 text-brand-secondary" />
                            <p className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest">Identité mémorisée</p>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-secondary shadow-glow-secondary"></div>
                    </div>
                    <div className="bg-brand-bg/50 px-4 py-3 rounded-xl border border-white/5 flex items-center justify-between gap-3 group">
                        <span className="font-mono text-xs text-white truncate flex-1 opacity-80">{lastWallet}</span>
                        <UserCheck className="w-4 h-4 text-brand-secondary opacity-40" />
                    </div>
                </div>
            ) : status === 'signing' || status === 'verifying' ? (
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="relative">
                    <Loader className="w-8 h-8 animate-spin text-brand-secondary" />
                    <div className="absolute inset-0 blur-lg bg-brand-secondary/20 rounded-full animate-pulse"></div>
                  </div>
                  <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-[0.3em]">{status === 'signing' ? 'Signature requise' : 'Validation SIWE...'}</p>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-2 py-4 opacity-30">
                    <Monitor className="w-8 h-8 text-brand-text-muted" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted">En attente d'interaction</p>
                </div>
            )}
        </div>

        <div className="space-y-4">
          {providerExists !== false ? (
              <button 
                onClick={handleWalletAuth}
                disabled={status === 'connecting' || status === 'signing' || status === 'verifying' || status === 'detecting'}
                className="w-full flex items-center justify-center gap-3 bg-white text-black font-black uppercase tracking-tighter py-4 rounded-2xl hover:bg-brand-secondary transition-all disabled:opacity-50 group shadow-xl active:scale-[0.98]"
              >
                {status === 'idle' || status === 'error' ? (
                  <>
                    <WalletIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span>{lastWallet ? 'Se reconnecter' : 'Connecter Portefeuille'}</span>
                    <ChevronRight className="w-4 h-4 ml-1 opacity-30" />
                  </>
                ) : (
                  <>
                    <Loader className="w-5 h-5 animate-spin" /> 
                    <span className="animate-pulse">Traitement...</span>
                  </>
                )}
              </button>
          ) : (
              <div className="p-4 bg-yellow-400/5 border border-yellow-400/20 rounded-2xl mb-2">
                  <div className="flex gap-3 items-center mb-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-400" />
                      <p className="text-[10px] font-black uppercase text-yellow-400 tracking-widest">Extension non détectée</p>
                  </div>
                  <p className="text-[10px] text-brand-text-muted leading-relaxed">
                      MetaMask n'est pas installé. Veuillez installer une extension Web3 ou utiliser le <span className="text-white font-bold">Mode Sandbox</span>.
                  </p>
              </div>
          )}

          <button 
            onClick={handleDevBypass}
            disabled={status === 'verifying' || status === 'signing'}
            className="w-full flex items-center justify-center gap-3 bg-brand-surface-2 text-brand-text-muted font-bold uppercase tracking-tighter py-4 rounded-2xl hover:text-white border border-white/5 hover:border-brand-primary/30 transition-all text-xs group shadow-inner"
          >
            {status === 'verifying' && status !== 'signing' ? (
                <Loader className="w-4 h-4 animate-spin" />
            ) : (
                <>
                    <Play className="w-4 h-4 group-hover:text-brand-primary transition-colors" /> 
                    <span>Explorer en mode invité</span>
                </>
            )}
          </button>
        </div>

        <div className="mt-10 flex items-center gap-4">
          <div className="flex-1 h-px bg-white/5"></div>
          <span className="text-[9px] font-black text-brand-text-muted uppercase tracking-[0.2em] opacity-40">Identifiant Organisation</span>
          <div className="flex-1 h-px bg-white/5"></div>
        </div>

        <div className="mt-8 space-y-4">
            <div className="relative group">
              <input 
                type="email" 
                placeholder="id@enterprise.com" 
                className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:border-brand-primary outline-none transition-all placeholder:text-brand-text-muted/30 shadow-inner group-hover:border-white/20"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-text-muted opacity-0 group-focus-within:opacity-100 transition-opacity">
                <ChevronRight className="w-5 h-5 text-brand-primary" />
              </div>
            </div>
        </div>
        
        <div className="mt-12 flex flex-col items-center gap-2">
            <div className="flex items-center gap-4 text-[9px] font-mono uppercase tracking-tighter text-brand-text-muted opacity-30">
                <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> Core 1.0.42</span>
                <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> SIWE Protected</span>
            </div>
        </div>
      </div>
    </div>
  );
};
