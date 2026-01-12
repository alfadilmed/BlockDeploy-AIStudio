import React from 'react';
import { VipIcon, ShieldCheck, Briefcase, Mail } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

const ServiceHighlight: React.FC<{ icon: React.ElementType, title: string, description: string }> = ({ icon: Icon, title, description }) => (
    <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-brand-primary/10 rounded-full flex items-center justify-center border-2 border-brand-primary/50">
            <Icon className="w-8 h-8 text-brand-primary" />
        </div>
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="text-brand-text-muted mt-2">{description}</p>
    </div>
);

export default function VIPInstitutionalPage() {
    const { showNotification } = useAppContext();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        showNotification('Votre demande a bien été envoyée. Notre équipe vous contactera bientôt.');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-16 text-center">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Services <span className="text-brand-primary">VIP & Institutionnels</span></h1>
                <p className="text-lg text-brand-text-muted mt-4 max-w-4xl mx-auto">Des solutions sur-mesure pour les entreprises, les fonds d'investissement et les clients à fort volume qui exigent le meilleur niveau de service, de sécurité et de support.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
                <ServiceHighlight icon={Briefcase} title="Déploiements sur-mesure" description="Développement et déploiement de smart contracts complexes par nos experts." />
                <ServiceHighlight icon={ShieldCheck} title="Sécurité Renforcée" description="Audits prioritaires, monitoring avancé et protocoles de sécurité personnalisés." />
                <ServiceHighlight icon={VipIcon} title="Support Premium" description="Un gestionnaire de compte dédié et un support technique disponible 24/7." />
            </div>

            <div className="max-w-3xl mx-auto bg-brand-surface p-8 md:p-12 rounded-2xl border-2 border-brand-primary/50 shadow-glow-primary">
                <h2 className="text-3xl font-bold text-white text-center mb-8">Contactez notre équipe dédiée</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom complet</label>
                            <input type="text" placeholder="John Doe" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom de l'entreprise</label>
                            <input type="text" placeholder="Acme Inc." className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-brand-text-muted mb-2 block">Adresse e-mail professionnelle</label>
                        <input type="email" placeholder="john.doe@acme.com" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-brand-text-muted mb-2 block">Votre message</label>
                        <textarea placeholder="Décrivez brièvement vos besoins..." rows={4} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"></textarea>
                    </div>
                    <button type="submit" className="w-full mt-6 flex items-center justify-center gap-3 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-primary/50 transition-all transform hover:scale-105">
                        <Mail className="w-5 h-5"/> Envoyer la demande
                    </button>
                </form>
            </div>
        </div>
    );
}
