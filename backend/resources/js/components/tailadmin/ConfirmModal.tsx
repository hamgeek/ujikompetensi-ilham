import Button from './Button';
import Modal from './Modal';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    danger?: boolean;
}

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel = 'Ya, Lanjutkan',
    cancelLabel = 'Batal',
    loading = false,
    danger = true,
}: ConfirmModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="md" preventClose={loading}>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {message}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
                <Button variant="outline" onClick={onClose} disabled={loading}>
                    {cancelLabel}
                </Button>
                <Button
                    variant={danger ? 'danger' : 'primary'}
                    onClick={onConfirm}
                    disabled={loading}
                >
                    {loading ? 'Memproses...' : confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}
