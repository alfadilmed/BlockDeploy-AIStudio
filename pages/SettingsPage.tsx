
import React, { useState } from 'react';
import { UserCircle, Shield, Bell, Save, Palette, Monitor, Sun, Moon, LayoutGrid, Check } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

const TabButton: React.FC<{ title: string, icon: React.ElementType, active: boolean, onClick: () => void }> = ({ title, icon: Icon, active, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-3 px-4 py-3 font-bold rounded-lg transition-all duration-300 w-full text-left ${active ? 'bg-brand-primary/10 text-brand-primary' : 'text-brand-text-muted hover:bg-brand-surface-2'}`}
    >
        <Icon className="w-5 h-5"/>
        <span>{title}</span>
    </button>
);

const Toggle: React.FC<{ label: string, description: string, enabled: boolean, onToggle: () => void }> = ({ label, description, enabled, onToggle }) => (
    <div className="flex justify-between items-center">
        <div>
            <p className="font-semibold text-brand-text">{label}</p>
            <p className="text-sm text-brand-text-muted">{description}</p>
        </div>
        <button
            onClick={onToggle}
            type="button"
            role="switch"
            aria-checked={enabled}
            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${enabled ? 'bg-brand-primary' : 'bg-brand-surface-2'}`}
        >
            <span className="sr-only">{label}</span>
            <div className={`w-4 h-4 rounded-full bg-white transform transition-transform duration-300 ${enabled ? 'translate-x-6' : ''}`}></div>
        </button>
    </div>
);

const ACCENT_COLORS = [
    { name: 'Sentinel Red', hex: '#ED4747' },
    { name: 'Cyber Cyan', hex: '#00F0FF' },
    { name: 'Matrix Green', hex: '#4ade80' },
    { name: 'Royal Purple', hex: '#9b59b6' },
    { name: 'Sunset Gold', hex: '#f1c40f' },
];

export default function SettingsPage() {
    const { showNotification, theme, setTheme, accentColor, setAccentColor } = useAppContext();
    const [activeTab, setActiveTab] = useState('profile');
    const [notifications, setNotifications] = useState({
        marketing: true,
        deploySuccess: true,
        deployFailed: true,
    });
    const [security, setSecurity] = useState({
        twoFA: false,
    });

    const toggleNotification = (key: keyof typeof notifications) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleSecurity = (key: keyof typeof security) => {
        setSecurity(prev => ({ ...prev, [key]: !prev[key] }));
    };
    
    const handleSave = () => {
        showNotification('Paramètres sauvegardés avec succès !');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-brand-text">Paramètres</h1>
                <p className="text-lg text-brand-text-muted mt-2">Gérez les informations de votre compte, la sécurité et l'apparence de l'interface.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-brand-surface p-4 rounded-2xl border border-white/5 sticky top-24 shadow-xl">
                        <nav className="space-y-2">
                           <TabButton title="Profil" icon={UserCircle} active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
                           <TabButton title="Apparence" icon={Palette} active={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} />
                           <TabButton title="Sécurité" icon={Shield} active={activeTab === 'security'} onClick={() => setActiveTab('security')} />
                           <TabButton title="Notifications" icon={Bell} active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')} />
                        </nav>
                    </div>
                </div>

                <div className="lg:col-span-3">
                    <div className="bg-brand-surface p-8 rounded-3xl border border-white/5 shadow-enterprise">
                        {activeTab === 'profile' && (
                            <div className="animate-fadeIn space-y-6">
                                <h2 className="text-2xl font-bold text-brand-text">Profil Public</h2>
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 rounded-full bg-brand-bg border border-white/10 flex items-center justify-center text-brand-primary text-4xl font-bold">U</div>
                                    <button className="px-4 py-2 bg-brand-surface-2 text-brand-text font-semibold rounded-lg hover:bg-opacity-80 transition-all border border-white/5">Changer l'avatar</button>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom d'utilisateur</label>
                                    <input type="text" defaultValue="User123" className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-brand-text focus:border-brand-primary outline-none transition-all" />
                                </div>
                                 <div>
                                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Adresse e-mail</label>
                                    <input type="email" defaultValue="user@example.com" className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-brand-text focus:border-brand-primary outline-none transition-all" />
                                </div>
                            </div>
                        )}

                        {activeTab === 'appearance' && (
                            <div className="animate-fadeIn space-y-10">
                                <div>
                                    <h2 className="text-2xl font-bold text-brand-text mb-2">Thème de l'Espace de Travail</h2>
                                    <p className="text-sm text-brand-text-muted mb-6">Adaptez l'interface à votre environnement lumineux.</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <button 
                                            onClick={() => setTheme('dark')}
                                            className={`p-4 rounded-2xl border-2 text-left transition-all group ${theme === 'dark' ? 'border-brand-primary bg-brand-primary/5' : 'border-white/5 bg-brand-bg hover:border-white/20'}`}
                                        >
                                            <div className="w-10 h-10 mb-3 bg-slate-900 rounded-lg flex items-center justify-center border border-white/10">
                                                <Moon className={`w-5 h-5 ${theme === 'dark' ? 'text-brand-primary' : 'text-brand-text-muted'}`} />
                                            </div>
                                            <p className="font-bold text-brand-text">Standard Dark</p>
                                            <p className="text-[10px] text-brand-text-muted uppercase font-black tracking-widest mt-1">Default Sentinel</p>
                                        </button>
                                        <button 
                                            onClick={() => setTheme('light')}
                                            className={`p-4 rounded-2xl border-2 text-left transition-all group ${theme === 'light' ? 'border-brand-primary bg-brand-primary/5' : 'border-white/5 bg-white hover:border-brand-primary/30'}`}
                                        >
                                            <div className="w-10 h-10 mb-3 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
                                                <Sun className={`w-5 h-5 ${theme === 'light' ? 'text-brand-primary' : 'text-slate-400'}`} />
                                            </div>
                                            <p className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-brand-text'}`}>Light Ops</p>
                                            <p className="text-[10px] text-brand-text-muted uppercase font-black tracking-widest mt-1">Daylight Mode</p>
                                        </button>
                                        <button 
                                            onClick={() => setTheme('contrast')}
                                            className={`p-4 rounded-2xl border-2 text-left transition-all group ${theme === 'contrast' ? 'border-brand-primary bg-brand-primary/5' : 'border-white/5 bg-black hover:border-white/20'}`}
                                        >
                                            <div className="w-10 h-10 mb-3 bg-black rounded-lg flex items-center justify-center border border-white/20">
                                                <Monitor className={`w-5 h-5 ${theme === 'contrast' ? 'text-brand-primary' : 'text-brand-text-muted'}`} />
                                            </div>
                                            <p className="font-bold text-brand-text">High Contrast</p>
                                            <p className="text-[10px] text-brand-text-muted uppercase font-black tracking-widest mt-1">Matrix Black</p>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <h2 className="text-2xl font-bold text-brand-text mb-2">Couleur d'Accentuation</h2>
                                    <p className="text-sm text-brand-text-muted mb-6">Personnalisez les touches de couleur principales de votre cockpit.</p>
                                    <div className="flex flex-wrap gap-4">
                                        {ACCENT_COLORS.map((color) => (
                                            <button
                                                key={color.hex}
                                                onClick={() => setAccentColor(color.hex)}
                                                className={`group flex flex-col items-center gap-2 p-1.5 rounded-2xl border-2 transition-all ${accentColor === color.hex ? 'border-white/20 bg-white/5' : 'border-transparent hover:bg-white/5'}`}
                                            >
                                                <div 
                                                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden transition-transform group-hover:scale-105"
                                                    style={{ backgroundColor: color.hex }}
                                                >
                                                    {accentColor === color.hex && <Check className="w-6 h-6 text-black" />}
                                                </div>
                                                <span className={`text-[10px] font-black uppercase tracking-tighter ${accentColor === color.hex ? 'text-brand-text' : 'text-brand-text-muted'}`}>{color.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="animate-fadeIn space-y-6">
                                <h2 className="text-2xl font-bold text-brand-text">Sécurité du compte</h2>
                                <div className="p-4 bg-brand-bg rounded-2xl border border-white/5 shadow-inner">
                                    <Toggle 
                                        label="Authentification à deux facteurs (2FA)" 
                                        description="Protégez votre compte avec une couche de sécurité supplémentaire."
                                        enabled={security.twoFA}
                                        onToggle={() => toggleSecurity('twoFA')}
                                    />
                                </div>
                                <div className="space-y-4">
                                    <h3 className="font-bold text-brand-text">Changer le mot de passe</h3>
                                    <input type="password" placeholder="Mot de passe actuel" className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-brand-text focus:border-brand-primary outline-none transition-all" />
                                    <input type="password" placeholder="Nouveau mot de passe" className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-brand-text focus:border-brand-primary outline-none transition-all" />
                                </div>
                            </div>
                        )}
                        {activeTab === 'notifications' && (
                            <div className="animate-fadeIn space-y-6">
                                <h2 className="text-2xl font-bold text-brand-text">Préférences de Notification</h2>
                                <div className="space-y-4 p-4 bg-brand-bg rounded-2xl border border-white/5 shadow-inner">
                                    <Toggle 
                                        label="E-mails marketing"
                                        description="Recevoir les actualités et les offres de BlockDeploy."
                                        enabled={notifications.marketing}
                                        onToggle={() => toggleNotification('marketing')}
                                    />
                                    <div className="h-px bg-white/5"></div>
                                    <Toggle 
                                        label="Déploiement réussi"
                                        description="Être notifié par e-mail quand un contrat est déployé."
                                        enabled={notifications.deploySuccess}
                                        onToggle={() => toggleNotification('deploySuccess')}
                                    />
                                    <div className="h-px bg-white/5"></div>
                                    <Toggle 
                                        label="Déploiement échoué"
                                        description="Être notifié si un déploiement rencontre une erreur."
                                        enabled={notifications.deployFailed}
                                        onToggle={() => toggleNotification('deployFailed')}
                                    />
                                </div>
                            </div>
                        )}
                        <div className="mt-10 pt-6 border-t border-white/5 flex justify-end">
                             <button onClick={handleSave} className="flex items-center gap-3 px-8 py-3.5 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-xl shadow-glow-primary hover:scale-[1.02] active:scale-95 transition-all">
                                <Save className="w-4 h-4"/> Sauvegarder les changements
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}