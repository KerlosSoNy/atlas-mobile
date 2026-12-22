import {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';
import countries from 'i18n-iso-countries';
import ar from 'i18n-iso-countries/langs/ar.json';
import en from 'i18n-iso-countries/langs/en.json';

countries.registerLocale(en);
countries.registerLocale(ar);

export type { CountryCode };

/** Same default and exclusions as the web phone input (`../atlas`). */
export const DEFAULT_COUNTRY: CountryCode = 'EG';
const EXCLUDED: readonly string[] = ['IL'];

export interface PhoneCountry {
  code: CountryCode;
  callingCode: string;
  flag: string;
  name: string;
}

/** Flag emoji built from the ISO 3166 code (two regional indicator letters). */
export function countryFlag(code: string): string {
  return code
    .toUpperCase()
    .replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65));
}

export function countryName(code: string, lang: string): string {
  const l = lang.startsWith('ar') ? 'ar' : 'en';
  return countries.getName(code, l) ?? countries.getName(code, 'en') ?? code;
}

/** Every selectable country, sorted by its name in the given language. */
export function getPhoneCountries(lang: string): PhoneCountry[] {
  const collator = new Intl.Collator(lang.startsWith('ar') ? 'ar' : 'en');
  return getCountries()
    .filter((code) => !EXCLUDED.includes(code))
    .map((code) => ({
      code,
      callingCode: getCountryCallingCode(code),
      flag: countryFlag(code),
      name: countryName(code, lang),
    }))
    .sort((a, b) => collator.compare(a.name, b.name));
}

export function callingCodeOf(country: CountryCode): string {
  return getCountryCallingCode(country);
}

/**
 * Turns user or stored input into E.164 (`+201012345678`).
 * Accepts `+…`, `00…`, digits stored without "+" (e.g. `2010…`) and
 * national numbers (`010…`) read against `country`. Returns '' when empty.
 */
export function toE164(raw: string, country: CountryCode = DEFAULT_COUNTRY): string {
  let v = (raw || '').replace(/[^\d+]/g, '');
  if (!v) return '';
  if (v.startsWith('00')) v = `+${v.slice(2)}`;
  if (v.startsWith('+')) return parsePhoneNumberFromString(v)?.number ?? v;

  const national = parsePhoneNumberFromString(v, country);
  if (national?.isValid()) return national.number;
  // Stored without "+" but already including the calling code.
  const international = parsePhoneNumberFromString(`+${v}`);
  if (international?.isValid()) return international.number;
  return national?.number ?? `+${callingCodeOf(country)}${v.replace(/^0+/, '')}`;
}

export function isValidPhone(value: string | undefined | null): boolean {
  return !!value && isValidPhoneNumber(value);
}

/** Splits an E.164 value into its country and national digits, for the input. */
export function splitPhone(
  value: string,
  fallback: CountryCode = DEFAULT_COUNTRY,
): { country: CountryCode; national: string } {
  const parsed = value ? parsePhoneNumberFromString(value) : undefined;
  if (parsed?.country && !EXCLUDED.includes(parsed.country)) {
    return { country: parsed.country, national: String(parsed.nationalNumber) };
  }
  if (parsed) {
    // Shared calling codes (e.g. +1) without a known country: keep the fallback if it matches.
    const country =
      getCountryCallingCode(fallback) === parsed.countryCallingCode
        ? fallback
        : (getCountries().find((c) => getCountryCallingCode(c) === parsed.countryCallingCode) ?? fallback);
    return { country, national: String(parsed.nationalNumber) };
  }
  return { country: fallback, national: value.replace(/\D/g, '') };
}

/** Builds the E.164 value from the picker's country and the typed national number. */
export function joinPhone(country: CountryCode, national: string): string {
  const digits = national.replace(/\D/g, '');
  if (!digits) return '';
  return parsePhoneNumberFromString(digits, country)?.number ?? `+${callingCodeOf(country)}${digits.replace(/^0+/, '')}`;
}
