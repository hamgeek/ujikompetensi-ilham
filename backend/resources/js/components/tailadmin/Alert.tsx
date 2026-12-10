import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

type AlertVariant = 'success' | 'error' | 'warning' | 'info';

interface AlertProps {
    variant: AlertVariant;
    title?: string;
    message: string;
}

const styles: Record<AlertVariant, string> = {
    success: 'border-success-500/40 bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400',
    error: 'border-error-500/40 bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400',
    warning: 'border-warning-500/40 bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
    info: 'border-blue-light-500/40 bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-400',
};

export default function Alert({ variant, title, message }: AlertProps) {
    const Icon =
        variant === 'success'
            ? CheckCircle2
            : variant === 'error'
              ? AlertCircle
              : variant === 'warning'
                ? TriangleAlert
                : Info;

    return (
        <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${styles[variant]}`}>
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
                {title && <p className="font-semibold">{title}</p>}
                <p className={title ? 'mt-0.5 opacity-90' : ''}>{message}</p>
            </div>
        </div>
    );
}
