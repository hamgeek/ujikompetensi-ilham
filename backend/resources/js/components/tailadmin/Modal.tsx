import { type ReactNode,useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
    preventClose?: boolean;
}

const widthMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
};

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    maxWidth = 'lg',
    preventClose = false,
}: ModalProps) {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !preventClose) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, onClose, preventClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-900/50 p-4 backdrop-blur-[2px]">
            <div className="fixed inset-0" onClick={() => !preventClose && onClose()} />
            <div
                className={`relative z-10 my-auto w-full ${widthMap[maxWidth]} rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900`}
            >
                <div className="mb-4 flex items-center justify-between gap-4">
                    {title ? (
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                            {title}
                        </h3>
                    ) : (
                        <div />
                    )}
                    <button
                        type="button"
                        onClick={() => !preventClose && onClose()}
                        disabled={preventClose}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                        aria-label="Tutup"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
