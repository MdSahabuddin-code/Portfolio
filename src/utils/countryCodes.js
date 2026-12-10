export const COUNTRY_CODES = [
  { code: "+91", iso: "IN", name: "India", min: 10, max: 10, pattern: /^[6-9]\d{9}$/, example: "98765 43210" },
  { code: "+1", iso: "US", name: "United States / Canada", min: 10, max: 10, example: "415 555 0199" },
  { code: "+44", iso: "GB", name: "United Kingdom", min: 10, max: 10, example: "7700 900077" },
  { code: "+971", iso: "AE", name: "United Arab Emirates", min: 9, max: 9, example: "50 123 4567" },
  { code: "+65", iso: "SG", name: "Singapore", min: 8, max: 8, example: "8123 4567" },
  { code: "+61", iso: "AU", name: "Australia", min: 9, max: 9, example: "412 345 678" },
  { code: "+49", iso: "DE", name: "Germany", min: 10, max: 12, example: "1512 3456789" },
  { code: "+33", iso: "FR", name: "France", min: 9, max: 9, example: "6 12 34 56 78" },
  { code: "+81", iso: "JP", name: "Japan", min: 10, max: 10, example: "90 1234 5678" },
  { code: "+86", iso: "CN", name: "China", min: 11, max: 11, example: "138 0013 8000" },
  { code: "+82", iso: "KR", name: "South Korea", min: 9, max: 11, example: "10 1234 5678" },
  { code: "+966", iso: "SA", name: "Saudi Arabia", min: 9, max: 9, example: "50 123 4567" },
  { code: "+974", iso: "QA", name: "Qatar", min: 8, max: 8, example: "3312 3456" },
  { code: "+965", iso: "KW", name: "Kuwait", min: 8, max: 8, example: "5001 2345" },
  { code: "+968", iso: "OM", name: "Oman", min: 8, max: 8, example: "9212 3456" },
  { code: "+973", iso: "BH", name: "Bahrain", min: 8, max: 8, example: "3612 3456" },
  { code: "+880", iso: "BD", name: "Bangladesh", min: 10, max: 10, example: "1712 345678" },
  { code: "+977", iso: "NP", name: "Nepal", min: 10, max: 10, example: "9841 234567" },
  { code: "+94", iso: "LK", name: "Sri Lanka", min: 9, max: 9, example: "71 234 5678" },
  { code: "+92", iso: "PK", name: "Pakistan", min: 10, max: 10, example: "300 1234567" },
  { code: "+60", iso: "MY", name: "Malaysia", min: 9, max: 10, example: "12 345 6789" },
  { code: "+62", iso: "ID", name: "Indonesia", min: 9, max: 12, example: "812 3456 7890" },
  { code: "+63", iso: "PH", name: "Philippines", min: 10, max: 10, example: "917 123 4567" },
  { code: "+66", iso: "TH", name: "Thailand", min: 9, max: 9, example: "81 234 5678" },
  { code: "+84", iso: "VN", name: "Vietnam", min: 9, max: 10, example: "91 234 5678" },
  { code: "+39", iso: "IT", name: "Italy", min: 9, max: 11, example: "312 345 6789" },
  { code: "+34", iso: "ES", name: "Spain", min: 9, max: 9, example: "612 34 56 78" },
  { code: "+31", iso: "NL", name: "Netherlands", min: 9, max: 9, example: "6 12345678" },
  { code: "+41", iso: "CH", name: "Switzerland", min: 9, max: 9, example: "78 123 45 67" },
  { code: "+46", iso: "SE", name: "Sweden", min: 7, max: 10, example: "70 123 45 67" },
  { code: "+47", iso: "NO", name: "Norway", min: 8, max: 8, example: "412 34 567" },
  { code: "+45", iso: "DK", name: "Denmark", min: 8, max: 8, example: "20 12 34 56" },
  { code: "+353", iso: "IE", name: "Ireland", min: 9, max: 9, example: "85 123 4567" },
  { code: "+351", iso: "PT", name: "Portugal", min: 9, max: 9, example: "912 345 678" },
  { code: "+48", iso: "PL", name: "Poland", min: 9, max: 9, example: "512 345 678" },
  { code: "+64", iso: "NZ", name: "New Zealand", min: 8, max: 10, example: "21 123 4567" },
  { code: "+55", iso: "BR", name: "Brazil", min: 10, max: 11, example: "11 91234 5678" },
  { code: "+52", iso: "MX", name: "Mexico", min: 10, max: 10, example: "55 1234 5678" },
  { code: "+27", iso: "ZA", name: "South Africa", min: 9, max: 9, example: "71 123 4567" },
  { code: "+234", iso: "NG", name: "Nigeria", min: 10, max: 10, example: "802 123 4567" },
  { code: "+254", iso: "KE", name: "Kenya", min: 9, max: 9, example: "712 345678" },
  { code: "+972", iso: "IL", name: "Israel", min: 9, max: 9, example: "50 123 4567" },
  { code: "+90", iso: "TR", name: "Turkey", min: 10, max: 10, example: "532 123 45 67" },
];

export function findCountryEntry(code) {
  return COUNTRY_CODES.find((entry) => entry.code === code) || null;
}

export function validateCountryCode(code) {
  const entry = findCountryEntry((code || "").trim());
  if (!entry) {
    return "Please select a valid country code.";
  }
  return "";
}

export function validatePhoneWithCountry(countryCode, rawPhone) {
  const trimmed = String(rawPhone || "").trim();
  if (!trimmed) {
    return { valid: true, error: "", digits: "", fullPhone: "" };
  }

  const country = findCountryEntry((countryCode || "").trim());
  if (!country) {
    return { valid: false, error: "Please select a valid country code first.", digits: "", fullPhone: "" };
  }

  if (!/^[0-9\s\-()]+$/.test(trimmed)) {
    return {
      valid: false,
      error: "Phone number can only contain digits, spaces, hyphens, or parentheses.",
      digits: "",
      fullPhone: "",
    };
  }

  const digits = trimmed.replace(/\D/g, "");

  if (country.code === "+91") {
    if (!country.pattern.test(digits)) {
      return {
        valid: false,
        error: "Enter a valid 10-digit Indian mobile number for +91 (starts with 6–9).",
        digits,
        fullPhone: "",
      };
    }
  } else if (digits.length < country.min || digits.length > country.max) {
    const lengthLabel =
      country.min === country.max ? `${country.min}` : `${country.min}–${country.max}`;
    return {
      valid: false,
      error: `Enter a valid ${lengthLabel}-digit phone number for ${country.name} (${country.code}).`,
      digits,
      fullPhone: "",
    };
  }

  return {
    valid: true,
    error: "",
    digits,
    fullPhone: `${country.code} ${digits}`,
  };
}
