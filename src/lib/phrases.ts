import type { LanguageId } from "./languages";

/**
 * Everything Kasa can say, in all six languages.
 *
 * These are first-draft translations. Have a native speaker of each language
 * review them before a pilot or a recorded demo: this file is the only place
 * that needs to change.
 */
export type PhraseKey =
  | "greeting" | "balance" | "askRecipient" | "askAmount" | "confirmSend" | "sent"
  | "cancelled" | "insufficient" | "pinHelp" | "pinSent" | "pinWarning" | "status"
  | "agent" | "thanks" | "fallback";

export type PhraseVars = Partial<Record<"amount" | "name" | "balance" | "ref", string>>;

const PHRASES: Record<LanguageId, Record<PhraseKey, string>> = {
  eng: {
    greeting: "You are welcome. My name is Kasa. How may I help you today?",
    balance: "Your MoMo balance is {balance}. Is there anything else I can do for you?",
    askRecipient: "Who should I send the money to?",
    askAmount: "How much do you want to send to {name}?",
    confirmSend: "You want to send {amount} to {name}. Should I go ahead?",
    sent: "It is done. I have sent {amount} to {name}. You have {balance} left.",
    cancelled: "Okay, I have stopped it. No money has left your wallet.",
    insufficient: "Your money is not enough. You have {balance}, so I cannot send {amount}.",
    pinHelp: "Don't worry. Never tell anyone your PIN, not even me. Should I send a PIN reset message to your phone?",
    pinSent: "I have sent the message to your phone. Choose a new PIN and keep it secret.",
    pinWarning: "Please don't tell me or anyone else your PIN. I have removed it from this call.",
    status: "The {amount} you sent to {name} has been received. The reference is {ref}.",
    agent: "I am calling one of our customer care officers for you. Please hold on.",
    thanks: "You are welcome. Thank you for calling us. Goodbye.",
    fallback: "Sorry, I did not get that. You can ask about your balance, sending money, your PIN, or money you have sent.",
  },
  pcm: {
    greeting: "Chale, you're welcome. My name be Kasa. How I fit help you today?",
    balance: "Your MoMo balance be {balance}. You want make I help you with something else?",
    askRecipient: "Who you want make I send the money give?",
    askAmount: "How much you want send give {name}?",
    confirmSend: "You want send {amount} give {name}. Make I do am?",
    sent: "E don go. I send {amount} give {name}. {balance} dey your MoMo inside.",
    cancelled: "Okay, I stop am. No money comot from your wallet.",
    insufficient: "Your money no reach. {balance} dey your MoMo inside, so I no fit send {amount}.",
    pinHelp: "No worry. No tell anybody your PIN, even me self. Make I send PIN reset message come your phone?",
    pinSent: "I send the message come your phone. Choose new PIN, then keep am secret.",
    pinWarning: "Abeg, no tell me or anybody your PIN. I don comot am from this call.",
    status: "The {amount} wey you send give {name}, e don reach am. The reference be {ref}.",
    agent: "I dey call one of our customer care people for you. Abeg hold on.",
    thanks: "You're welcome. Thank you say you call us. Bye bye.",
    fallback: "Sorry, I no hear that one well. You fit ask about your balance, how to send money, your PIN, or money wey you send.",
  },
  twi: {
    greeting: "Akwaaba! Yɛfrɛ me Kasa. Mɛyɛ dɛn aboa wo ɛnnɛ?",
    balance: "Sika a ɛwɔ wo MoMo so yɛ {balance}. Wopɛ mmoa foforɔ bi?",
    askRecipient: "Hwan na wopɛ sɛ mede sika no kɔma no?",
    askAmount: "Sika ahe na wopɛ sɛ mede kɔma {name}?",
    confirmSend: "Wopɛ sɛ mede {amount} kɔma {name}. Menkɔ so?",
    sent: "Ayɛ yie. Mede {amount} akɔma {name}. Aka {balance} wɔ wo MoMo so.",
    cancelled: "Yoo, magyae. Sika biara mfirii wo MoMo so.",
    insufficient: "Wo sika nnɔɔso. {balance} na ɛwɔ wo MoMo so, enti merentumi mfa {amount} nkɔ.",
    pinHelp: "Mma ɛnhaw wo. Nka wo PIN nkyerɛ obiara, me mpo nka ho. Memfa PIN foforɔ ho nkra mmrɛ wo wɔ wo fon so?",
    pinSent: "Mede nkra no aba wo fon so. Paw PIN foforɔ na fa sie.",
    pinWarning: "Mesrɛ wo, nka wo PIN nkyerɛ me anaa obi foforɔ. Mayi afiri ha.",
    status: "Sika a wode kɔmaa {name} no, {amount}, aduru ne nkyɛn. Nɔma no ne {ref}.",
    agent: "Merefrɛ yɛn dwumayɛni baako ama wo. Mesrɛ wo, twɛn kakra.",
    thanks: "Yɛnni aseda. Yɛda wo ase sɛ wofrɛɛ yɛn. Nante yie.",
    fallback: "Kafra, mante aseɛ. Wobɛtumi abisa wo sika, sika a wopɛ sɛ wode kɔ, wo PIN, anaa sika a wode kɔeɛ ho asɛm.",
  },
  fat: {
    greeting: "Akwaaba! Wɔfrɛ me Kasa. Mebɛyɛ dɛn aboa wo ndɛ?",
    balance: "Sika a ɔwɔ wo MoMo do yɛ {balance}. Epɛ mboa fofor bi?",
    askRecipient: "Woana na epɛ dɛ medze sika no kɔma no?",
    askAmount: "Sika ahen na epɛ dɛ medze kɔma {name}?",
    confirmSend: "Epɛ dɛ medze {amount} kɔma {name}. Menkɔ do?",
    sent: "Ɔayɛ yie. Medze {amount} akɔma {name}. Aka {balance} wɔ wo MoMo do.",
    cancelled: "Yoo, megyaa. Sika biara emmfi wo MoMo do.",
    insufficient: "Wo sika nndɔɔ do. {balance} na ɔwɔ wo MoMo do, ntsi merinntum dze {amount} akɔ.",
    pinHelp: "Mma ɔnnhaw wo. Nnka wo PIN nnkyerɛ obiara, emi so nka ho. Memfa PIN fofor ho nkra mbrɛ wo wɔ wo fon do?",
    pinSent: "Medze nkra no aba wo fon do. Paw PIN fofor na fa sie.",
    pinWarning: "Mesrɛ wo, nnka wo PIN nnkyerɛ me anaa obi fofor. Meeyi efi ha.",
    status: "Sika a edze kɔmaa {name} no, {amount}, oeduru ne nkyɛn. Nɔma no nye {ref}.",
    agent: "Merofrɛ hɛn edwumayɛnyi kor ama wo. Mesrɛ wo, twɛn kakra.",
    thanks: "Yɛnnyi ndaase. Yɛda wo ase dɛ efrɛɛ hɛn. Nantsew yie.",
    fallback: "Kafra, mantse ase. Ebotum ebisa wo sika, sika a epɛ dɛ edze kɔ, wo PIN, anaa sika a edze kɔe ho asɛm.",
  },
  gaa: {
    greeting: "Atuu! Atsɛɔ mi Kasa. Mɛni mafee maye mabua bo ŋmɛnɛ?",
    balance: "Shika ni yɔɔ o-MoMo lɛ nɔ ji {balance}. Ani ootao yelikɛbuamɔ kroko?",
    askRecipient: "Namɔ ootao ni mikɛ shika lɛ aha?",
    askAmount: "Shika enyiɛ ootao ni mikɛ aha {name}?",
    confirmSend: "Ootao ni mikɛ {amount} aha {name}. Ani maya nɔ?",
    sent: "Egbe naa. Mikɛ {amount} eha {name}. Eshwɛ {balance} yɛ o-MoMo lɛ nɔ.",
    cancelled: "Yoo, mikpa. Shika ko jeee o-MoMo lɛ nɔ.",
    insufficient: "O-shika lɛ shɛɛɛ. {balance} yɔɔ o-MoMo lɛ nɔ, no hewɔ lɛ minyɛŋ mikɛ {amount} aya.",
    pinHelp: "Kaaha ehao bo. Kaakɛɛ mɔ ko o-PIN lɛ, mi po kaakɛɛ mi. Ani mikɛ PIN hee he sane amaje bo yɛ o-fon lɛ nɔ?",
    pinSent: "Mikɛ sane lɛ emaje bo yɛ o-fon lɛ nɔ. Halamɔ PIN hee ni okɛto jogbaŋŋ.",
    pinWarning: "Ofainɛ, kaakɛɛ mi loo mɔ ko o-PIN lɛ. Mijie kɛjɛ biɛ.",
    status: "Shika ni okɛha {name} lɛ, {amount}, eshɛ edɛŋ. Nɔma lɛ ji {ref}.",
    agent: "Miitsɛ wɔnitsulɔ kome miiha bo. Ofainɛ, mɛɛ fioo.",
    thanks: "Oyiwaladɔŋŋ akɛ otsɛ wɔ. Yaa jogbaŋŋ.",
    fallback: "Ofainɛ, minuuu shishi. Obaanyɛ obi o-shika he sane, shika ni ootao okɛmaje, o-PIN, loo shika ni okɛmaje.",
  },
  ewe: {
    greeting: "Woezɔ! Woyɔam be Kasa. Aleke mawɔ akpe ɖe ŋuwò egbea?",
    balance: "Ga si le wò MoMo dzi enye {balance}. Èdi kpekpeɖeŋu bubu aɖea?",
    askRecipient: "Ameka nèdi be maɖo ga la ɖo?",
    askAmount: "Ga nenie nèdi be maɖo ɖe {name}?",
    confirmSend: "Èdi be maɖo {amount} ɖe {name}. Mayi edzia?",
    sent: "Ewu enu. Meɖo {amount} ɖe {name}. Ga si susɔ ɖe wò MoMo dzi enye {balance}.",
    cancelled: "Yoo, metɔe. Ga aɖeke medo le wò MoMo dzi o.",
    insufficient: "Wò ga la mede o. {balance} koe le wò MoMo dzi, eya ta nyemate ŋu aɖo {amount} o.",
    pinHelp: "Mègatsi dzi o. Mègagblɔ wò PIN na ame aɖeke o, nye gɔ̃ hã. Maɖo PIN yeye ŋuti gbedasi ɖe wò fon dzia?",
    pinSent: "Meɖo gbedasi la ɖe wò fon dzi. Tia PIN yeye eye nàdzrae ɖo nyuie.",
    pinWarning: "Taflatse, mègagblɔ wò PIN nam alo na ame bubu aɖeke o. Meɖee ɖa le afi sia.",
    status: "Ga si nèɖo ɖe {name}, {amount}, ɖo esi. Xexlẽdzesi la enye {ref}.",
    agent: "Mele míaƒe dɔwɔla ɖeka yɔm na wò. Taflatse, lala vie.",
    thanks: "Akpe be nèyɔ mí. Hede nyuie.",
    fallback: "Taflatse, nyemese egɔme o. Àte ŋu abia nya tso wò ga, ga si nèdi be yeaɖo, wò PIN, alo ga si nèɖo xoxo ŋu.",
  },
};

export function say(key: PhraseKey, language: LanguageId, vars: PhraseVars = {}) {
  const fill = (lang: LanguageId) =>
    PHRASES[lang][key].replace(/\{(\w+)\}/g, (_, k: keyof PhraseVars) => vars[k] ?? "");
  return { text: fill(language), english: language === "eng" ? null : fill("eng") };
}

export function greetingFor(language: LanguageId) {
  return say("greeting", language);
}
