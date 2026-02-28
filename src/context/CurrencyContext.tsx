/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY';

interface Currency {
    code: CurrencyCode;
    symbol: string;
    locale: string;
}

const currencies: Record<CurrencyCode, Currency> = {
    INR: { code: 'INR', symbol: '₹', locale: 'en-IN' },
    USD: { code: 'USD', symbol: '$', locale: 'en-US' },
    EUR: { code: 'EUR', symbol: '€', locale: 'de-DE' },
    GBP: { code: 'GBP', symbol: '£', locale: 'en-GB' },
    JPY: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
};

interface CurrencyContextType {
    currency: Currency;
    setCurrency: (code: CurrencyCode) => void;
    availableCurrencies: typeof currencies;
    formatAmount: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export default function CurrencyProvider({ children }: { children: React.ReactNode }) {
    const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(() => {
        const saved = localStorage.getItem('currency');
        return (saved as CurrencyCode) || 'INR';
    });

    useEffect(() => {
        localStorage.setItem('currency', currencyCode);
    }, [currencyCode]);

    const setCurrency = (code: CurrencyCode) => {
        setCurrencyCode(code);
    };

    const formatAmount = (amount: number) => {
        const current = currencies[currencyCode];
        return new Intl.NumberFormat(current.locale, {
            style: 'currency',
            currency: current.code,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    return (
        <CurrencyContext.Provider value={{
            currency: currencies[currencyCode],
            setCurrency,
            availableCurrencies: currencies,
            formatAmount
        }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (context === undefined) {
        throw new Error('useCurrency must be used within a CurrencyProvider');
    }
    return context;
};
