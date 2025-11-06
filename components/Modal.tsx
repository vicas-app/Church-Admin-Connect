import React from 'react';
import { CloseIcon } from './Icon';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-brand-surface rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
                <header className="flex justify-between items-center p-4 border-b border-brand-border">
                    <h2 className="text-xl font-semibold text-brand-text">{title}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-brand-text transition-colors p-1 rounded-full hover:bg-gray-100">
                        <CloseIcon />
                    </button>
                </header>
                <div className="p-6 overflow-y-auto no-scrollbar">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;