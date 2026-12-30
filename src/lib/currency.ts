export interface SupportedCurrencyDto {
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
  countryCodes: string[];
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
}

export interface PlanCurrencyPriceDto {
  currencyCode: string;
  price: number;
  symbol: string;
  name?: string;
  decimalPlaces: number;
}

const CURRENCY_LOCALE_MAP: Record<string, string> = {
  INR: "en-IN",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
  AED: "en-AE",
  SAR: "en-SA",
};

const CURRENCY_STORAGE_KEY = "d5_preferred_currency";

export function formatCurrencyAmount(
  amount: number,
  currencyCode: string,
  decimalPlaces = 2
): string {
  const code = (currencyCode || "INR").toUpperCase();
  const locale = CURRENCY_LOCALE_MAP[code] || "en-US";
  const hasFraction = Math.abs(amount - Math.round(amount)) > 1e-6;
  const maxDigits = Math.min(3, Math.max(0, decimalPlaces));
  const minDigits = hasFraction ? maxDigits : 0;

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: minDigits,
      maximumFractionDigits: maxDigits,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(maxDigits)}`;
  }
}

export function getStoredCurrency(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    return val && /^[A-Za-z]{3}$/.test(val) ? val.toUpperCase() : null;
  } catch {
    return null;
  }
}

export function setStoredCurrency(code: string) {
  if (typeof window === "undefined") return;
  try {
    if (/^[A-Za-z]{3}$/.test(code)) {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, code.toUpperCase());
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
