/** The simulated caller's saved contacts. A pilot swaps this for the provider's name lookup. */
const CONTACTS: Record<string, string> = {
  "Ama Mensah": "024 ••• 4417",
  "Kofi Asante": "055 ••• 2086",
  "Efua Quansah": "054 ••• 7730",
  "Naa Lamptey": "020 ••• 9152",
  "Selorm Agbeko": "059 ••• 3364",
  "Kwame Owusu": "024 ••• 6091",
  "Akosua Frimpong": "053 ••• 1548",
};

/** "Ama" becomes "Ama Mensah" when only one contact fits. Anything else is kept as the caller said it. */
export function matchContact(name: string) {
  const wanted = name.toLowerCase();
  const found = Object.keys(CONTACTS).filter((c) => c.toLowerCase() === wanted || c.toLowerCase().startsWith(`${wanted} `));
  return found.length === 1 ? found[0] : name;
}

export const contactNumber = (name: string): string | null => CONTACTS[name] ?? null;
