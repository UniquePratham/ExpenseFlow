// lib/countries.ts
// A local country + currency list.
//
// The onboarding form used to fetch this from restcountries.com/v3.1, which
// has been deprecated and now returns `{ success: false }`. That left the
// country dropdown empty, so the "Complete Setup" button stayed disabled and
// no user could finish onboarding. A static list removes the network
// dependency entirely and cannot break again.

export type Country = {
  name: string
  code: string
  currency: string
  currencyCode: string
}

export const COUNTRIES: Country[] = [
  { name: "Australia", code: "AU", currency: "Australian dollar", currencyCode: "AUD" },
  { name: "Austria", code: "AT", currency: "Euro", currencyCode: "EUR" },
  { name: "Bangladesh", code: "BD", currency: "Bangladeshi taka", currencyCode: "BDT" },
  { name: "Belgium", code: "BE", currency: "Euro", currencyCode: "EUR" },
  { name: "Brazil", code: "BR", currency: "Brazilian real", currencyCode: "BRL" },
  { name: "Canada", code: "CA", currency: "Canadian dollar", currencyCode: "CAD" },
  { name: "Chile", code: "CL", currency: "Chilean peso", currencyCode: "CLP" },
  { name: "China", code: "CN", currency: "Chinese yuan", currencyCode: "CNY" },
  { name: "Colombia", code: "CO", currency: "Colombian peso", currencyCode: "COP" },
  { name: "Czechia", code: "CZ", currency: "Czech koruna", currencyCode: "CZK" },
  { name: "Denmark", code: "DK", currency: "Danish krone", currencyCode: "DKK" },
  { name: "Egypt", code: "EG", currency: "Egyptian pound", currencyCode: "EGP" },
  { name: "Finland", code: "FI", currency: "Euro", currencyCode: "EUR" },
  { name: "France", code: "FR", currency: "Euro", currencyCode: "EUR" },
  { name: "Germany", code: "DE", currency: "Euro", currencyCode: "EUR" },
  { name: "Greece", code: "GR", currency: "Euro", currencyCode: "EUR" },
  { name: "Hong Kong", code: "HK", currency: "Hong Kong dollar", currencyCode: "HKD" },
  { name: "Hungary", code: "HU", currency: "Hungarian forint", currencyCode: "HUF" },
  { name: "India", code: "IN", currency: "Indian rupee", currencyCode: "INR" },
  { name: "Indonesia", code: "ID", currency: "Indonesian rupiah", currencyCode: "IDR" },
  { name: "Ireland", code: "IE", currency: "Euro", currencyCode: "EUR" },
  { name: "Israel", code: "IL", currency: "Israeli new shekel", currencyCode: "ILS" },
  { name: "Italy", code: "IT", currency: "Euro", currencyCode: "EUR" },
  { name: "Japan", code: "JP", currency: "Japanese yen", currencyCode: "JPY" },
  { name: "Kenya", code: "KE", currency: "Kenyan shilling", currencyCode: "KES" },
  { name: "Malaysia", code: "MY", currency: "Malaysian ringgit", currencyCode: "MYR" },
  { name: "Mexico", code: "MX", currency: "Mexican peso", currencyCode: "MXN" },
  { name: "Netherlands", code: "NL", currency: "Euro", currencyCode: "EUR" },
  { name: "New Zealand", code: "NZ", currency: "New Zealand dollar", currencyCode: "NZD" },
  { name: "Nigeria", code: "NG", currency: "Nigerian naira", currencyCode: "NGN" },
  { name: "Norway", code: "NO", currency: "Norwegian krone", currencyCode: "NOK" },
  { name: "Pakistan", code: "PK", currency: "Pakistani rupee", currencyCode: "PKR" },
  { name: "Peru", code: "PE", currency: "Peruvian sol", currencyCode: "PEN" },
  { name: "Philippines", code: "PH", currency: "Philippine peso", currencyCode: "PHP" },
  { name: "Poland", code: "PL", currency: "Polish zloty", currencyCode: "PLN" },
  { name: "Portugal", code: "PT", currency: "Euro", currencyCode: "EUR" },
  { name: "Romania", code: "RO", currency: "Romanian leu", currencyCode: "RON" },
  { name: "Saudi Arabia", code: "SA", currency: "Saudi riyal", currencyCode: "SAR" },
  { name: "Singapore", code: "SG", currency: "Singapore dollar", currencyCode: "SGD" },
  { name: "South Africa", code: "ZA", currency: "South African rand", currencyCode: "ZAR" },
  { name: "South Korea", code: "KR", currency: "South Korean won", currencyCode: "KRW" },
  { name: "Spain", code: "ES", currency: "Euro", currencyCode: "EUR" },
  { name: "Sri Lanka", code: "LK", currency: "Sri Lankan rupee", currencyCode: "LKR" },
  { name: "Sweden", code: "SE", currency: "Swedish krona", currencyCode: "SEK" },
  { name: "Switzerland", code: "CH", currency: "Swiss franc", currencyCode: "CHF" },
  { name: "Taiwan", code: "TW", currency: "New Taiwan dollar", currencyCode: "TWD" },
  { name: "Thailand", code: "TH", currency: "Thai baht", currencyCode: "THB" },
  { name: "Turkey", code: "TR", currency: "Turkish lira", currencyCode: "TRY" },
  { name: "Ukraine", code: "UA", currency: "Ukrainian hryvnia", currencyCode: "UAH" },
  { name: "United Arab Emirates", code: "AE", currency: "UAE dirham", currencyCode: "AED" },
  { name: "United Kingdom", code: "GB", currency: "British pound", currencyCode: "GBP" },
  { name: "United States", code: "US", currency: "United States dollar", currencyCode: "USD" },
  { name: "Vietnam", code: "VN", currency: "Vietnamese dong", currencyCode: "VND" },
]

export function findCountry(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code === code)
}