import React from 'react';
import { RouterProvider, useRouter } from './routing';
import MegaMenu from './components/MegaMenu';
import CommandPalette from './components/CommandPalette';
import { useAppContext } from './contexts/AppContext';
import WalletConnectModal from './components/WalletConnectModal';
import { HelpCircle } from './components/icons';
import Link from './components/Link';


// Page Imports
import HomePage from './pages/index';
import CreateTokenPage from './pages/CreateTokenPage';
import SecureTokenPage from './pages/SecureTokenPage';
import BurnMintTokenPage from './pages/BurnMintTokenPage';
import StakingStandardPage from './pages/StakingStandardPage';
import DualTokenStakingPage from './pages/DualTokenStakingPage';
import LaunchpoolPage from './pages/LaunchpoolPage';
import MiningPoolPage from './pages/MiningPoolPage';
import ICOBuilderPage from './pages/ICOBuilderPage';
import CrowdfundingPage from './pages/CrowdfundingPage';
import MegadropPage from './pages/MegadropPage';
import AirdropToolPage from './pages/AirdropToolPage';
import NFT721Page from './pages/NFT721Page';
import NFT1155Page from './pages/NFT1155Page';
import NFTMarketplacePage from './pages/NFTMarketplacePage';
import TopSellersPage from './pages/TopSellersPage';
import FanTokenPage from './pages/FanTokenPage';
import FanNFTPage from './pages/FanNFTPage';
import XPLeaderboardPage from './pages/XPLeaderboardPage';
import DAOBuilderPage from './pages/DAOBuilderPage';
import GovernancePage from './pages/GovernancePage';
import WalletConnectPage from './pages/WalletConnectPage';
import RPCGeneratorPage from './pages/RPCGeneratorPage';
import AuditorPage from './pages/AuditorPage';
import Web3AssistantPage from './pages/Web3AssistantPage';
import MetadataManagerPage from './pages/MetadataManagerPage';
import AffiliatesPage from './pages/AffiliatesPage';
import ReferralProgramPage from './pages/ReferralProgramPage';
import CryptoPaymentsPage from './pages/CryptoPaymentsPage';
import VIPInstitutionalPage from './pages/VIPInstitutionalPage';
import Web3AcademyPage from './pages/Web3AcademyPage';
import DocumentationPage from './pages/DocumentationPage';
import TestnetSandboxPage from './pages/TestnetSandboxPage';
import MyDappsPage from './pages/MyDappsPage';
import MyProjectsPage from './pages/MyProjectsPage';
import DeploymentHistoryPage from './pages/DeploymentHistoryPage';
import SettingsPage from './pages/SettingsPage';
import DAppDetailPage from './pages/dapps/[id]';
import AllCollectionsPage from './pages/AllCollectionsPage';
import NFTCollectionPage from './pages/collections/[id]';

// Infra & Finance Missing Imports
import DEXBuilderPage from './pages/DEXBuilderPage';
import BridgeProtocolPage from './pages/BridgeProtocolPage';
import OracleNetworkPage from './pages/OracleNetworkPage';
import IdentitySystemPage from './pages/IdentitySystemPage';
import StorageNetworkPage from './pages/StorageNetworkPage';
import StakingPlatformPage from './pages/StakingPlatformPage';
import YieldFarmingPage from './pages/YieldFarmingPage';
import LendingProtocolPage from './pages/LendingProtocolPage';
import InsuranceProtocolPage from './pages/InsuranceProtocolPage';
import ProposalManagerPage from './pages/ProposalManagerPage';
import TreasuryManagementPage from './pages/TreasuryManagementPage';
import MultiSigWalletPage from './pages/MultiSigWalletPage';
import ArtGalleryPage from './pages/ArtGalleryPage';
import GamingPlatformPage from './pages/GamingPlatformPage';
import MetaverseBuilderPage from './pages/MetaverseBuilderPage';
import EventMonitorPage from './pages/EventMonitorPage';

// New Dashboard Pages
import TokensDashboardPage from './pages/dashboard/TokensDashboardPage';
import StakingDashboardPage from './pages/dashboard/StakingDashboardPage';
import IcoDashboardPage from './pages/dashboard/IcoDashboardPage';


const routes: { [key: string]: React.ComponentType } = {
    '/': HomePage,
    '/CreateTokenPage': CreateTokenPage,
    '/SecureTokenPage': SecureTokenPage,
    '/BurnMintTokenPage': BurnMintTokenPage,
    '/DEXBuilderPage': DEXBuilderPage,
    '/StakingStandardPage': StakingStandardPage,
    '/DualTokenStakingPage': DualTokenStakingPage,
    '/LaunchpoolPage': LaunchpoolPage,
    '/MiningPoolPage': MiningPoolPage,
    '/ICOBuilderPage': ICOBuilderPage,
    '/CrowdfundingPage': CrowdfundingPage,
    '/MegadropPage': MegadropPage,
    '/AirdropToolPage': AirdropToolPage,
    '/NFT721Page': NFT721Page,
    '/NFT1155Page': NFT1155Page,
    '/NFTMarketplacePage': NFTMarketplacePage,
    '/AllCollectionsPage': AllCollectionsPage,
    '/TopSellersPage': TopSellersPage,
    '/FanTokenPage': FanTokenPage,
    '/FanNFTPage': FanNFTPage,
    '/XPLeaderboardPage': XPLeaderboardPage,
    '/DAOBuilderPage': DAOBuilderPage,
    '/GovernancePage': GovernancePage,
    '/WalletConnectPage': WalletConnectPage,
    '/RPCGeneratorPage': RPCGeneratorPage,
    '/AuditorPage': AuditorPage,
    '/Web3AssistantPage': Web3AssistantPage,
    '/MetadataManagerPage': MetadataManagerPage,
    '/AffiliatesPage': AffiliatesPage,
    '/ReferralProgramPage': ReferralProgramPage,
    '/CryptoPaymentsPage': CryptoPaymentsPage,
    '/VIPInstitutionalPage': VIPInstitutionalPage,
    '/Web3AcademyPage': Web3AcademyPage,
    '/DocumentationPage': DocumentationPage,
    '/TestnetSandboxPage': TestnetSandboxPage,
    '/MyDappsPage': MyDappsPage,
    '/MyProjectsPage': MyProjectsPage,
    '/DeploymentHistoryPage': DeploymentHistoryPage,
    '/SettingsPage': SettingsPage,

    // Core Infra Routes
    '/BridgeProtocolPage': BridgeProtocolPage,
    '/OracleNetworkPage': OracleNetworkPage,
    '/IdentitySystemPage': IdentitySystemPage,
    '/StorageNetworkPage': StorageNetworkPage,
    '/EventMonitorPage': EventMonitorPage,

    // Finance Routes
    '/StakingPlatformPage': StakingPlatformPage,
    '/YieldFarmingPage': YieldFarmingPage,
    '/LendingProtocolPage': LendingProtocolPage,
    '/InsuranceProtocolPage': InsuranceProtocolPage,

    // DAO & Governance Routes
    '/ProposalManagerPage': ProposalManagerPage,
    '/TreasuryManagementPage': TreasuryManagementPage,
    '/MultiSigWalletPage': MultiSigWalletPage,

    // Gaming & Metaverse Routes
    '/GamingPlatformPage': GamingPlatformPage,
    '/MetaverseBuilderPage': MetaverseBuilderPage,
    '/ArtGalleryPage': ArtGalleryPage,

    // New Dashboard Routes
    '/dashboard/tokens': TokensDashboardPage,
    '/dashboard/staking': StakingDashboardPage,
    '/dashboard/ico': IcoDashboardPage,
};

const NotFoundPage = () => {
    return (
      <div className="text-center py-20 animate-fadeIn">
        <HelpCircle className="w-24 h-24 mx-auto text-brand-secondary mb-4" />
        <h1 className="text-4xl font-bold font-orbitron text-white">404 - Page non trouvée</h1>
        <p className="text-lg text-brand-text-muted mt-4">Désolé, la page que vous recherchez n'existe pas ou a été déplacée.</p>
        <Link href="/" className="mt-8 inline-block px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-primary/50 transition-all">
          Retour à l'accueil
        </Link>
      </div>
    );
  };

const PageRouter = () => {
    const { path } = useRouter();
    const cleanPath = path.split('#')[0];

    // Static routes
    const PageComponent = routes[cleanPath];
    if (PageComponent) {
        return <PageComponent />;
    }

    // Dynamic routes
    if (cleanPath.startsWith('/dapps/')) {
        return <DAppDetailPage />;
    }
    if (cleanPath.startsWith('/collections/')) {
        return <NFTCollectionPage />;
    }
    
    // Fallback to Not Found
    return <NotFoundPage />;
};

const App: React.FC = () => {
  const { isWalletModalOpen, setWalletModalOpen } = useAppContext();
  
  return (
    <RouterProvider>
      <div className="bg-brand-bg min-h-screen text-white font-sans" style={{ backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)', backgroundSize: '1.5rem 1.5rem' }}>
        <MegaMenu />
        <main className="w-full px-[4%] py-8">
          <PageRouter />
        </main>
        <CommandPalette />
        <WalletConnectModal 
          isOpen={isWalletModalOpen} 
          onClose={() => setWalletModalOpen(false)}
        />
      </div>
    </RouterProvider>
  );
};

export default App;