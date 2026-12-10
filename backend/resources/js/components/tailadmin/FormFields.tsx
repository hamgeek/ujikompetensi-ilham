import type {
    InputHTMLAttributes,
    LabelHTMLAttributes,
    SelectHTMLAttributes,
    TextareaHTMLAttributes,
} from 'react';

export function Label({ className = '', ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
    return (
        <label
            className={`mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300 ${className}`}
            {...props}
        />
    );
}

const fieldBase =
    'w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:ring-3 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-gray-500';

const normalBorder =
    'border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800';

const errorBorder =
    'border-error-500 focus:border-error-500 focus:ring-error-500/15';

export function Input({
    error,
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
    return (
        <div>
            <input
                className={`${fieldBase} ${error ? errorBorder : normalBorder} ${className}`}
                {...props}
            />
            {error && <p className="mt-1 text-xs text-error-500">{error}</p>}
        </div>
    );
}

export function Select({
    error,
    className = '',
    children,
    ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
    return (
        <div>
            <select
                className={`${fieldBase} ${error ? errorBorder : normalBorder} ${className}`}
                {...props}
            >
                {children}
            </select>
            {error && <p className="mt-1 text-xs text-error-500">{error}</p>}
        </div>
    );
}

export function TextArea({
    error,
    className = '',
    ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
    return (
        <div>
            <textarea
                className={`${fieldBase} ${error ? errorBorder : normalBorder} ${className}`}
                {...props}
            />
            {error && <p className="mt-1 text-xs text-error-500">{error}</p>}
        </div>
    );
}
