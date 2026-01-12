import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from '../../routing';
import { NFT_COLLECTION_PAGE_DATA } from '../../constants';
import { HelpCircle, Layers3, Users, BarChart, ExternalLink, Filter, Search, ChevronLeft, ChevronRight, X, CircleDollarSign } from '../../components/icons';
import Modal from '../../components/Modal';
import Link from '../../components/Link';

const Stat: React.FC<{ label: string, value: string, icon?: React.ElementType }> = ({ label, value, icon: Icon }) => (
    <div className="bg-black/20 backdrop-blur-sm p-4 rounded-lg text-center">
        <div className="flex items-center justify-center gap-1.5 mb-1">
            {Icon && <Icon className="w-4 h-4 text-brand-text-muted" />}
            <p className="text-sm text-brand-text-muted">{label}</p>
        </div>
        <p className="text-2xl font-bold text-white">{value}</p>
    </div>
);

const NFTCard: React.FC<{ nft: any, onSelect: () => void }> = ({ nft, onSelect }) => (
    <div 
        className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden group transition-all duration-300 hover:shadow-glow-primary hover:-translate-y-1 cursor-pointer"
        onClick={onSelect}
    >
        <img src={nft.image} alt={nft.name} className="w-full h-auto aspect-square object-cover"/>
        <div className="p-4">
            <h4 className="font-bold text-white truncate">{nft.name}</h4>
            <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-brand-text-muted">Prix</p>
                <p className="font-semibold text-brand-primary">{nft.price} ETH</p>
            </div>
        </div>
    </div>
);

const NFTDetailModal: React.FC<{ nft: any, collectionName: string, onClose: () => void }> = ({ nft, collectionName, onClose }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <img src={nft.image} alt={nft.name} className="w-full h-auto aspect-square object-cover rounded-2xl"/>
            <div className="space-y-4">
                <div>
                    <p className="text-sm text-brand-text-muted">{collectionName}</p>
                    <h3 className="text-3xl font-bold text-white">{nft.name}</h3>
                    <p className="text-sm text-brand-text-muted">Propriétaire: <span className="font-mono text-brand-secondary">{nft.owner}</span></p>
                </div>
                <div className="space-y-3">
                    <h4 className="font-bold text-white">Attributs</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {nft.attributes.map((attr: any) => (
                            <div key={attr.trait_type} className="bg-brand-surface-2 p-3 rounded-lg text-center">
                                <p className="text-xs text-brand-text-muted uppercase">{attr.trait_type}</p>
                                <p className="font-semibold text-white">{attr.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-brand-surface-2 p-4 rounded-lg">
                    <p className="text-sm text-brand-text-muted">Prix actuel</p>
                    <p className="text-2xl font-bold text-brand-primary">{nft.price} ETH</p>
                </div>
                <button className="w-full py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-glow-primary transition-all">
                    Acheter maintenant
                </button>
            </div>
        </div>
    );
};

const Pagination: React.FC<{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }> = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;
    return (
        <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="p-2 bg-brand-surface-2 rounded-md disabled:opacity-50 hover:bg-brand-primary hover:text-black transition-colors"><ChevronLeft className="w-5 h-5"/></button>
            <span className="text-brand-text-muted font-semibold">Page {currentPage} sur {totalPages}</span>
            <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 bg-brand-surface-2 rounded-md disabled:opacity-50 hover:bg-brand-primary hover:text-black transition-colors"><ChevronRight className="w-5 h-5"/></button>
        </div>
    );
};


export default function NFTCollectionPage() {
    const { path } = useRouter();
    const [collection, setCollection] = useState<any | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedNft, setSelectedNft] = useState<any | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    useEffect(() => {
        const parts = path.split('/');
        const id = parts.length > 2 ? parts[2] : null;
        if (id) {
            setCollection(NFT_COLLECTION_PAGE_DATA[id] || null);
        }
    }, [path]);

    const filteredNfts = useMemo(() => {
        if (!collection) return [];
        return collection.nfts.filter((nft: any) => 
            nft.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [collection, searchTerm]);

    const totalPages = Math.ceil(filteredNfts.length / itemsPerPage);
    const paginatedNfts = filteredNfts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    if (!collection) {
        return (
            <div className="text-center py-20 animate-fadeIn">
                <HelpCircle className="w-24 h-24 mx-auto text-brand-secondary mb-4" />
                <h1 className="text-4xl font-bold font-orbitron text-white">404 - Collection non trouvée</h1>
                <p className="text-lg text-brand-text-muted mt-4">Désolé, la collection que vous recherchez n'existe pas.</p>
                <Link href="/AllCollectionsPage" className="mt-8 inline-block px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-glow-primary transition-all">
                    Retour aux collections
                </Link>
            </div>
        );
    }

    return (
        <div className="animate-fadeIn">
            <header className="relative h-64 md:h-80 rounded-2xl overflow-hidden mb-[-80px]">
                 <img src={collection.bannerImage} alt={`${collection.name} banner`} className="w-full h-full object-cover"/>
                 <div className="absolute inset-0 bg-gradient-to-t from-brand-bg to-transparent"></div>
            </header>

            <div className="max-w-6xl mx-auto px-4 relative">
                <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
                    <img src={collection.logo} alt={`${collection.name} logo`} className="w-40 h-40 rounded-2xl border-4 border-brand-bg shadow-2xl"/>
                    <div className="text-center md:text-left py-4">
                        <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">{collection.name}</h1>
                        <p className="text-brand-text-muted mt-2">par <a href="#" className="font-semibold text-brand-secondary hover:underline">{collection.creatorName}</a></p>
                    </div>
                </div>

                <p className="text-brand-text max-w-3xl my-6">{collection.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Stat label="Items" value={collection.stats.items.toLocaleString()} icon={Layers3}/>
                    <Stat label="Propriétaires" value={collection.stats.owners.toLocaleString()} icon={Users}/>
                    <Stat label="Floor Price" value={collection.stats.floor} icon={CircleDollarSign}/>
                    <Stat label="Volume Total" value={collection.stats.volume} icon={BarChart}/>
                </div>

                <div className="my-8 bg-brand-surface p-4 rounded-2xl border border-brand-surface-2">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted" />
                        <input
                            type="text"
                            placeholder={`Rechercher dans ${collection.name}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        />
                    </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                    {paginatedNfts.map((nft: any) => (
                        <NFTCard key={nft.id} nft={nft} onSelect={() => setSelectedNft(nft)} />
                    ))}
                </div>

                 {filteredNfts.length === 0 && (
                    <div className="text-center py-16 text-brand-text-muted">
                        <p className="font-bold text-lg">Aucun NFT ne correspond à votre recherche.</p>
                    </div>
                )}
                
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>

            {selectedNft && (
                <Modal isOpen={!!selectedNft} onClose={() => setSelectedNft(null)} title="Détails du NFT" size="2xl">
                    <NFTDetailModal nft={selectedNft} collectionName={collection.name} onClose={() => setSelectedNft(null)} />
                </Modal>
            )}
        </div>
    );
}
