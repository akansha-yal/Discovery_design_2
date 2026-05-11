// Auth state — phone + OTP for the gate before descent.

export type Country = {
  code: string;    // "IN"
  dial: string;    // "+91"
  name: string;    // "India"
  flag: string;    // 🇮🇳
};

export const COUNTRIES: Country[] = [
  { code: "IN", dial: "+91",  name: "India",          flag: "🇮🇳" },
  { code: "US", dial: "+1",   name: "United States",  flag: "🇺🇸" },
  { code: "GB", dial: "+44",  name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", dial: "+1",   name: "Canada",         flag: "🇨🇦" },
  { code: "AU", dial: "+61",  name: "Australia",      flag: "🇦🇺" },
  { code: "DE", dial: "+49",  name: "Germany",        flag: "🇩🇪" },
  { code: "FR", dial: "+33",  name: "France",         flag: "🇫🇷" },
  { code: "JP", dial: "+81",  name: "Japan",          flag: "🇯🇵" },
  { code: "SG", dial: "+65",  name: "Singapore",      flag: "🇸🇬" },
  { code: "AE", dial: "+971", name: "UAE",            flag: "🇦🇪" },
  { code: "BR", dial: "+55",  name: "Brazil",         flag: "🇧🇷" },
  { code: "NG", dial: "+234", name: "Nigeria",        flag: "🇳🇬" },
  { code: "ZA", dial: "+27",  name: "South Africa",   flag: "🇿🇦" },
];

let _auth: {
  country: Country;
  phone: string;
  verified: boolean;
} = {
  country: COUNTRIES[0],
  phone: "",
  verified: false,
};

export function setCountry(c: Country) { _auth.country = c; }
export function getCountry(): Country { return _auth.country; }
export function setPhone(p: string) { _auth.phone = p; }
export function getPhone(): string { return _auth.phone; }
export function setVerified(v: boolean) { _auth.verified = v; }
export function isVerified(): boolean { return _auth.verified; }
export function resetAuth() {
  _auth = { country: COUNTRIES[0], phone: "", verified: false };
}
