# Kasa

**Speak. Be understood.**

Kasa is voice AI that answers mobile money and bank customers in the language they speak at home: Twi, Fante, Ga, Ewe, Pidgin or Ghanaian English. It is built for Ghana first. *Kasa* means "speak" in Twi.

![Kasa handling a money transfer in Ewe, with English shown under each line](docs/voice-demo.jpg)

## Why Kasa

Phone support usually means a menu, a queue and a language the caller may not prefer. With Kasa there is no "press 1". A customer says what they need, mixing in English the way people do. Kasa works out the request, checks the details and answers on the same call.

- **For customers:** help in their own words, without reading a menu or typing a code.
- **For banks and mobile money providers:** routine calls, such as balances and PIN resets, can be answered automatically, while agents take the calls that need a person.

## Status

Kasa is a working prototype. The conversations run live, but the wallet is simulated and no real money moves. The next step is a pilot with a bank or mobile money provider, starting with one kind of call on a test system.

## Try it now

Download [`index.html`](index.html) and open it in a browser. There is nothing to install.

This single file contains the landing page, demo and dashboard. It has no server, so:

- calls are saved only in your browser
- pilot requests are [emailed to the Kasa team](#get-pilot-requests-by-email) and not saved anywhere else
- voices come from your browser: English and Pidgin replies are read aloud as written, and Twi, Fante, Ga and Ewe replies are read aloud in English
- the microphone uses your browser's speech recognition, which listens in English. Kasa still answers in the language you picked

## Languages

| Language | Greeting | Where it is spoken |
| --- | --- | --- |
| Asante Twi | Akwaaba | Ashanti and across Ghana |
| Fante | Akwaaba | Central and Western regions |
| Ga | Atuu | Greater Accra |
| Ewe | Woezɔ | Volta Region |
| Pidgin | Chale, welcome | Cities nationwide |
| Ghanaian English | You are welcome | Nationwide |

## What it does

**Voice demo.** Pick a language, then speak, type or play a sample call. A sample plays the whole conversation by itself, one message at a time, and then you can carry on the call yourself. English appears under every line.

| Sample call | What Kasa does |
| --- | --- |
| Check MoMo balance | Answers straight away, then says goodbye |
| Send money to someone | Repeats the amount and name, takes a correction, checks again, then shows a receipt |
| Forgot PIN | Offers a reset without asking for the PIN |
| Transaction status | Finds the last transfer and its reference |
| Talk to a human agent | Hands over as soon as the caller asks |
| Simple greeting | Greets the caller back |

**Dashboard.** Shows call volume, languages, how many calls Kasa resolved, and past calls. Select a call to open the full conversation beside the list, with the language and time of every line and a button to hear each Kasa reply. It comes with sample calls, each marked "Sample".

**Landing page.** Introduces Kasa and takes pilot requests.

### Safeguards

- **It never asks for a PIN.** If a caller gives theirs anyway, Kasa warns them and removes it before saving the call.
- **It repeats before it sends.** A corrected amount or name is read back again.
- **It knows when to stop.** Callers can ask for a person at any time, and Kasa hands over after three misunderstandings.
- **It never improvises.** Replies come from a fixed set of lines, not a language model.

## Run the full app

The full app adds a server, a database and natural voices in all six languages.

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run setup   # creates .env and the database, and adds sample calls
npm run dev     # http://localhost:3000
```

The demo is at `/demo` and the dashboard at `/dashboard`. For a presentation, use the faster production build: `npm run build && npm start`.

### Turn on the voices

Speech recognition and natural voices come from [Khaya AI](https://khaya-sdk.readthedocs.io) by GhanaNLP. **Twi, Fante, Ga and Ewe need a Khaya key to be spoken or heard.** Without one, their replies appear as text while the browser reads the English meaning aloud, and the microphone listens in English. English and Pidgin use the browser's own voice.

Add the key to `.env` and restart the app:

```bash
KHAYA_API_KEY="your key"
```

### Get pilot requests by email

Every request is saved in the database. To be emailed as well, create a free [Resend](https://resend.com) account and add two lines to `.env`:

```bash
RESEND_API_KEY="your key"
PILOT_NOTIFY_EMAIL="you@example.com"
```

Until you verify a domain with Resend, it only delivers to the address you signed up with. After that, set `PILOT_FROM_EMAIL` to send from your own domain to anyone. If either line is missing, or an email fails, the form still works and the server log says why.

The one-file version has no server, so it sends requests through [Web3Forms](https://web3forms.com), to the address its access key was created with. To change the address, create a new key, set it as `PILOT_FORM_KEY` in `.env`, then run `npm run build:html` and copy `html/kasa.html` over `index.html`.

If you already had the app installed, run `npx prisma migrate deploy` once to update the database.

### Before going live

- **Set `DASHBOARD_PASSWORD` in `.env`.** Without it, anyone who can reach the site can open the dashboard and read the calls.
- **Have native speakers review the wording.** The translations are first drafts.
- **Test Pidgin with Ghanaian speakers.** Khaya's Pidgin model is trained on Nigerian Pidgin.
- **Connect real systems.** Replace the simulated wallet with the provider's own.
- **Use HTTPS and a server with a disk.** The microphone needs HTTPS, and SQLite does not keep its data on serverless hosts such as Vercel.

### Commands

| Command | What it does |
| --- | --- |
| `npm test` | Checks every sample call in every language |
| `npm run typecheck`, `npm run lint` | Check the code |
| `npm run voices` | Renders the sample calls in advance, so they play instantly (needs the Khaya key) |
| `npm run db:seed` | Recreates the sample calls without touching live ones |
| `npm run build:html` | Builds the single-file demo as `html/kasa.html`. Copy it over `index.html` to update that file |

## Built with

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Prisma 7 and SQLite.
