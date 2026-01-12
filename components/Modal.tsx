

import React from 'react';
import { X } from './icons';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string;
    icon?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, title, icon, size = '2xl' }) => {
    if (!isOpen) return null;

    React.useEffect(() => {
        const originalStyle = window.getComputedStyle(document.body).overflow;
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, [isOpen]);
    
    const sizeClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        '2xl': 'max-w-2xl',
    };
    const modalSizeClass = sizeClasses[size];


    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center animate-fadeIn overflow-y-auto p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div 
                className={`bg-brand-surface w-full ${modalSizeClass} rounded-2xl shadow-lg border border-brand-surface-2 p-6 m-4`} 
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 id="modal-title" className="text-xl font-bold text-white flex items-center gap-2">
                        {icon}
                        {title}
                    </h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-brand-surface-2" aria-label="Fermer la modale">
                        <X className="w-6 h-6 text-brand-text-muted" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

export default Modal;