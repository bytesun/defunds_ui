export const getCurrencyName = (currency: any): string => {
    if (!currency) return 'Unknown';
    if (typeof currency === 'string') return currency;
    if (typeof currency !== 'object') return 'Unknown';

    if ('ICRC' in currency && typeof currency.ICRC === 'string') {
        return currency.ICRC;
    }

    const keys = Object.keys(currency);
    return keys.length > 0 ? keys[0] : 'Unknown';
};

export const getDecimalsByCurrency = (currency: string | any): number => {
    const currencyName = getCurrencyName(currency);
    const decimalsMap: Record<string, number> = {
        ICP: 8,
        ckBTC: 8,
        ckETH: 18,
        ckUSDC: 6,
        USDC: 6,
    };
    return decimalsMap[currencyName] || 8;
};

export const getCurrencyObjectByName = (currency: string) => {
    const currencyMap: Record<string, { [key: string]: null }> = {
        ICP: { ICP: null },
        ckBTC: { ckBTC: null },
        ckETH: { ckETH: null },
        ckUSDC: { ckUSDC: null },
    };

    if (currencyMap[currency]) {
        return currencyMap[currency];
    }

    return { ICRC: currency };
};

export const MAX_NAT64 = 18446744073709551615n;
export function parseTokenAmount(value: string | number, decimals: number): bigint {
    const match = /^(\d+)(?:\.(\d+))?$/.exec(String(value).trim());
    if (!match || !Number.isInteger(decimals) || decimals < 0 || decimals > 255 || (match[2] || '').length > decimals) throw new Error('Invalid amount or precision');
    const units = BigInt(match[1] + (match[2] || '').padEnd(decimals, '0'));
    if (units <= 0n || units > MAX_NAT64) throw new Error('Amount outside supported range');
    return units;
}
export function formatTokenAmount(value: bigint | string, decimals: number): string {
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) throw new Error('Invalid decimals');
    const n = BigInt(value);
    const digits = (n < 0n ? -n : n).toString().padStart(decimals + 1, '0');
    return (n < 0n ? '-' : '') + (decimals ? digits.slice(0, -decimals) + '.' + digits.slice(-decimals) : digits);
}
