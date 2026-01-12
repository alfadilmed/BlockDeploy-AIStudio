import React from 'react';
import { UserPlus, Gift, Share2, Copy } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

const RewardStep: React.FC<{ step: number, title: string, description: string, completed: boolean }> = ({ step, title, description, completed }) => (
    <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 flex-shrink-0 ${completed ? 'bg-brand-primary border-brand-primary text-black' : 'bg-brand-surface border-brand-surface-2 text-brand-text-muted'}`}>
            {completed ? '✓' : step}
        </div>
        <div>
            <h4 className={`font-bold ${completed ? 'text-white' : 'text-brand-text'}`}>{title}</h4>
            <p className="text-sm text-brand-text-muted">{description}</p>
        </div>
    </div>
);

export default function ReferralProgramPage() {
    const { showNotification } = useAppContext();
    const referralCode = "BLOCK-USER123";

    const handleCopy = () => {
        navigator.clipboard.writeText(referralCode);
        showNotification("Code de parrainage copié !");
    };

    const handleShare = (platform: string) => {
        showNotification(`Partage sur ${platform} simulé.`);
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12 text-center">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Parrainez un ami</h1>
                <p className="text-lg text-brand-text-muted mt-2">Invitez vos amis sur BlockDeploy et recevez tous les deux des récompenses exclusives.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="bg-brand-surface p-8 rounded-2xl border border-brand-surface-2 text-center">
                    <h3 className="text-2xl font-bold text-white mb-2">Votre Code de Parrainage</h3>
                    <div className="my-6 p-4 border-2 border-dashed border-brand-primary rounded-xl">
                        <span className="text-3xl font-mono font-bold text-brand-primary tracking-widest">{referralCode}</span>
                    </div>
                     <button 
                        onClick={handleCopy}
                        className="w-full mb-6 flex items-center justify-center gap-2 py-3 bg-brand-primary text-black font-bold rounded-lg hover:bg-opacity-80 transition-opacity">
                        <Copy className="w-5 h-5"/> Copier le code
                    </button>
                    <p className="text-brand-text-muted mb-4">Ou partagez directement :</p>
                    <div className="flex justify-center gap-4">
                        <button onClick={() => handleShare('X (Twitter)')} className="w-12 h-12 bg-[#1DA1F2] text-white rounded-full flex items-center justify-center font-bold text-xl hover:opacity-80 transition-opacity">X</button>
                        <button onClick={() => handleShare('Telegram')} className="w-12 h-12 bg-[#26A5E4] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity">
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.51.71l-4.88-3.58-2.32 2.23c-.25.28-.47.48-.97.48z"/></svg>
                        </button>
                         <button onClick={() => handleShare('Discord')} className="w-12 h-12 bg-[#5865F2] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity">
                            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4464.8257-.6986 1.3328a18.394 18.394 0 00-3.328 0c-.2607-.5347-.5047-1.0025-.7182-1.3934a.0741.0741 0 00-.0785-.0372A19.7913 19.7913 0 003.6797 4.3698a.0741.0741 0 00-.0372.0785c-.0372.211-.1479.626-.2401 1.0337a.0741.0741 0 00.0372.087C4.698 6.5562 6.3195 7.2831 7.7494 7.8252a.0741.0741 0 00.087-.0372c.1664-.2692.3243-.547.4695-.8162a.0741.0741 0 00-.0287-.0956c-.3837-.1664-.7759-.3327-1.1502-.516a.0741.0741 0 00-.056-.0094c-.3243.087-.6302.1932-.9176.3243a.0741.0741 0 00-.0466.0785c-.0186.1213-.028.2426-.0372.364a14.0852 14.0852 0 00-1.983 5.892.0741.0741 0 00.0466.087c.364.1859.728.3623 1.092.5273a.0741.0741 0 00.0956-.0287c.138-.2426.2846-.4938.4227-.745a.0741.0741 0 00-.0287-.0956c-.5691-.3057-1.1287-.6388-1.6598-.981a.0741.0741 0 00-.0654.0186c-.138.1119-.2607.2332-.3837.3545a.0741.0741 0 00.0094.0956c2.2533 1.5848 4.722 2.1818 7.1594 2.219a15.421 15.421 0 001.0734.0094c2.4374-.0372 4.9061-.6172 7.1594-2.219a.0741.0741 0 00.0094-.0956c-.123-.1213-.2451-.2426-.3837-.3545a.0741.0741 0 00-.0654-.0186c-.5311.3422-1.0907.6753-1.6598.981a.0741.0741 0 00-.0287.0956c.138.2512.2846.5024.4227.745a.0741.0741 0 00.0956.0287c.364-.165.728-.3414 1.092-.5273a.0741.0741 0 00.0466-.087 14.0852 14.0852 0 00-1.983-5.892.0741.0741 0 00-.0372-.364.0741.0741 0 00-.0466-.0785c-.2874-.1311-.5933-.2372-.9176-.3243a.0741.0741 0 00-.056.0094c-.3743.1832-.7665.3495-1.1502.516a.0741.0741 0 00-.0287.0956c.1452.2692.3031.547.4695.8162a.0741.0741 0 00.087.0372c1.4299-.5421 3.0514-1.269 4.2987-1.983a.0741.0741 0 00.0372-.087c-.0922-.3981-.2029-.8248-.2401-1.0337a.0741.0741 0 00-.0372-.0785zM8.02 15.3312c-.87.0-1.5784-1.045-1.5784-2.3117s.7084-2.3117 1.5784-2.3117c.8887 0 1.597 1.045 1.5784 2.3117s-.7084 2.3117-1.5784 2.3117zm7.9644 0c-.87.0-1.5784-1.045-1.5784-2.3117s.7084-2.3117 1.5784-2.3117c.8887 0 1.597 1.045 1.5784 2.3117s-.7084 2.3117-1.5784 2.3117z"/></svg>
                        </button>
                    </div>
                </div>

                 <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-white mb-4">Comment ça marche ?</h3>
                    <RewardStep
                        step={1}
                        title="Partagez votre code"
                        description="Partagez votre code unique avec vos amis, votre communauté ou sur vos réseaux sociaux."
                        completed={true}
                    />
                    <RewardStep
                        step={2}
                        title="Votre ami s'inscrit"
                        description="Votre ami utilise votre code lors de son inscription et effectue sa première action (ex: déploiement d'un contrat)."
                        completed={false}
                    />
                    <RewardStep
                        step={3}
                        title="Recevez vos récompenses"
                        description="Vous et votre ami recevez instantanément vos récompenses (ex: crédits de déploiement, tokens, etc.)."
                        completed={false}
                    />
                </div>
            </div>
        </div>
    );
}
