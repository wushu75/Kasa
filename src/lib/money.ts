export function formatCedis(amount: number) {
  const whole = Number.isInteger(amount);
  return `GH₵${amount.toLocaleString("en-GH", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

export function numberToWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : "");
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${numberToWords(n % 100)}` : ""}`;
  if (n < 1_000_000) {
    const rest = n % 1000;
    return `${numberToWords(Math.floor(n / 1000))} thousand${rest ? `${rest < 100 ? " and" : ""} ${numberToWords(rest)}` : ""}`;
  }
  return String(n);
}

/**
 * Text as it should be read aloud. Amounts are spoken in English in every
 * language, which is how most Ghanaians say larger sums of money.
 */
export function toSpeech(text: string) {
  return text
    .replace(/GH₵([\d,]+)(?:\.(\d{2}))?/g, (_, whole: string, pesewas?: string) => {
      const p = Number(pesewas ?? 0);
      return `${numberToWords(Number(whole.replaceAll(",", "")))} Ghana cedis${p ? `, ${numberToWords(p)} pesewas` : ""}`;
    })
    .replace(/\bKS-([\d-]+)/g, (_, digits: string) =>
      `K S, ${digits.split("-").map((g) => [...g].map((d) => ONES[Number(d)]).join(" ")).join(", ")}`,
    )
    .replace(/\bMoMo\b/g, "Momo");
}
