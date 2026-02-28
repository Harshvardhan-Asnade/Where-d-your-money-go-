import { api as realApi } from './realApi';
import { demoApi, IS_DEMO_MODE_KEY } from './demoApi';

// Determine if we are in demo mode
const isDemoMode = () => {
    // Only access localStorage if we are in a browser environment
    if (typeof window !== 'undefined') {
        return localStorage.getItem(IS_DEMO_MODE_KEY) === 'true';
    }
    return false;
};

// Proxy generation – typed without `any`
type ApiMethods = typeof realApi;
type ApiMethodKey = keyof ApiMethods;

const createProxy = (): ApiMethods => {
    const proxy = {} as Record<string, (...args: unknown[]) => unknown>;

    // Build a unified proxy that dispatches to demo or real API
    (Object.keys(realApi) as ApiMethodKey[]).forEach(<K extends ApiMethodKey>(key: K) => {
        proxy[key] = (...args: unknown[]) => {
            if (isDemoMode()) {
                const demoMethod = demoApi[key];
                if (demoMethod) {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    return (demoMethod as (...a: any[]) => unknown)(...args);
                } else {
                    console.warn(`[Demo Mode] Method ${key} not implemented in demo API.`);
                    return Promise.resolve();
                }
            } else {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return (realApi[key] as (...a: any[]) => unknown)(...args);
            }
        };
    });

    return proxy as ApiMethods;
};

export const api = createProxy();
