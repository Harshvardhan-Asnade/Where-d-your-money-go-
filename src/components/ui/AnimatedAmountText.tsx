import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { cn } from '@/lib/utils';
import { AmountTextProps } from './AmountText';

interface AnimatedAmountTextProps extends Omit<AmountTextProps, 'value'> {
    value: number;
}

export const AnimatedAmountText = ({
    value,
    sign,
    size = 'md',
    className,
}: AnimatedAmountTextProps) => {
    const { currency } = useCurrency();
    const [isMounted, setIsMounted] = useState(false);

    // Use a spring physics animation for the value
    const springValue = useSpring(value, {
        stiffness: 100,
        damping: 30,
        mass: 1,
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        springValue.set(value);
    }, [value, springValue]);

    // Transform the numeric value into a formatted string
    const displayValue = useTransform(springValue, (current) => {
        const absValue = Math.abs(current);
        // Note: we're formatting here manually instead of using formatAmount because 
        // we need it to update synchronously with the framer motion value
        const formattedNumber = new Intl.NumberFormat('en-US', {
            style: 'decimal',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(absValue);

        // Prepend sign if needed
        let prefix = sign ? (sign === '+' ? '+ ' : '- ') : '';
        if (!sign && current < 0) prefix = '- ';

        return `${prefix}${currency.symbol}${formattedNumber}`;
    });

    const sizeClasses = {
        sm: 'text-sm font-medium',
        md: 'text-base font-semibold',
        lg: 'text-2xl font-bold tracking-tight',
        xl: 'text-4xl font-extrabold tracking-tighter',
    };

    if (!isMounted) {
        // Fallback for SSR or initial render before motion is ready
        return (
            <span className={cn(sizeClasses[size], "font-outfit", className)}>
                {sign && (sign === '+' ? '+ ' : '- ')}
                {!sign && value < 0 && '- '}
                {currency.symbol}
                {Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
        );
    }

    return (
        <motion.span
            className={cn(sizeClasses[size], "font-outfit", className)}
        >
            {displayValue}
        </motion.span>
    );
};
