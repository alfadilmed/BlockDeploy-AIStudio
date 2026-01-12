import React from 'react';
import { useRouter } from '../routing';

const Link: React.FC<{
    href: string;
    className?: string;
    children: React.ReactNode;
    onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
    [x: string]: any;
}> = ({ href, className, children, onClick, ...props }) => {
    const { navigate } = useRouter();

    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
        // Exécute le gestionnaire onClick externe s'il est fourni (par exemple, pour fermer le menu mobile)
        if (onClick) {
            onClick(event);
        }

        // Comportement standard du navigateur pour un nouvel onglet/fenêtre
        if (event.ctrlKey || event.metaKey || event.defaultPrevented) {
            return;
        }
        
        // Empêche le rechargement complet de la page
        event.preventDefault();
        
        // Utilise la fonction de navigation personnalisée
        navigate(href);
    };

    return (
        <a href={`#${href}`} className={className} onClick={handleClick} {...props}>
            {children}
        </a>
    );
};

export default Link;