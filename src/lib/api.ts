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

// Proxy generation
const createProxy = () => {
    const proxy: any = {};

    // Get all methods from realApi to build the proxy interface
    Object.keys(realApi).forEach((key) => {
        proxy[key] = (...args: any[]) => {
            if (isDemoMode()) {
                const demoMethod = (demoApi as any)[key];
                if (demoMethod) {
                    return demoMethod(...args);
                } else {
                    console.warn(`[Demo Mode] Method ${key} not implemented in demo API.`);
                    return Promise.resolve(); // Or throw error
                }
            } else {
                return (realApi as any)[key](...args);
            }
        };
    });

    return proxy as typeof realApi;
};

export const api = createProxy();
