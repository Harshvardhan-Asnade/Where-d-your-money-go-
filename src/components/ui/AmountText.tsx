import { useCurrency } from '@/context/CurrencyContext';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface AmountTextProps {
    value: number;
    sign?: '+' | '-';
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    showCurrency?: boolean;
}

const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl',
    xl: 'text-4xl md:text-5xl font-bold tracking-tight'
};

const currencySizeStyles = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
    xl: 'text-2xl md:text-3xl font-medium'
};

export const AmountText = ({
    value,
    sign,
    size = 'md',
    className,
    showCurrency = true
}: AmountTextProps) => {
    const { formatAmount, currency } = useCurrency();
    const formattedValue = formatAmount(Math.abs(value));

    // Split into integer and decimal parts if applicable
    const parts = formattedValue.split('.');
    const integerPart = parts[0];
    const decimalPart = parts.length > 1 ? `.${parts[1]}` : '';

    return (
        <div className={cn('flex items-baseline gap-1', className)}>
            {sign && <span className={sizeStyles[size]}>{sign}</span>}
            {showCurrency && (
                <span className={cn('opacity-80', currencySizeStyles[size])}>
                    {currency.symbol}
                </span>
            )}
            <span className={sizeStyles[size]}>
                {integerPart}
                {decimalPart && (
                    <span className="opacity-60 text-[0.75em]">{decimalPart}</span>
                )}
            </span>
        </div>
    );
};
