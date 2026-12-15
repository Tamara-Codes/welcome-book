/* ============================================================================
 *  🪧  LANDING PAGE — EDIT ALL COPY HERE (English + Croatian)
 * ----------------------------------------------------------------------------
 *  This is the single file you edit to change the owner-facing landing page:
 *  the headline, the "how it works" steps, the demo preview ("Apartmani Mila —
 *  Njivice"), the value points, the prices, the contact details and the tiny
 *  inquiry form.
 *
 *  • Submission settings (where the inquiry goes) live in `inquiryConfig`.
 *  • Every visible string is bilingual: `{ en: '...', hr: '...' }`. The page
 *    picks a language automatically from the visitor's browser/OS locale and
 *    lets them switch via the flag toggle in the header — see `./i18n.tsx`.
 * ========================================================================== */

import type { IconName } from '../components/Icon'
import { formDelivery } from '../lib/forms'
import type { LText } from './i18n'

/* ---------- Where inquiries are sent ----------
 *
 *  The form is delivered via Web3Forms (https://web3forms.com): the message is
 *  POSTed in the background and arrives in your inbox — no email app opens for
 *  the visitor.
 *
 *  👉 PASTE YOUR WEB3FORMS ACCESS KEY BELOW.
 *     1. Go to https://web3forms.com
 *     2. Enter the email that should receive inquiries → you get an access key
 *        (a UUID like "a1b2c3d4-...").
 *     3. Paste it into WEB3FORMS_ACCESS_KEY here (or set VITE_WEB3FORMS_KEY in
 *        a `.env` file / Vercel env var — that takes precedence).
 *
 *  The access key is safe to keep in this file: Web3Forms keys are designed to
 *  live in front-end code and only allow submitting the form to your inbox.
 *
 *  If no key is configured, the form falls back to opening the visitor's email
 *  app with a pre-filled message (and says so honestly on submit).
 */
export const inquiryConfig = {
  ...formDelivery,
  /** URL of the live guest guide opened by the "live demo" button. Defaults to
   *  the bundled demo property at /mila; override with VITE_DEMO_URL. */
  demoUrl: (import.meta.env.VITE_DEMO_URL as string | undefined)?.trim() || '/mila',
  /** Where every "Create your guide" button goes. Until the self-serve sign-up
   *  is live this is the inquiry form; switch to '/app' when it ships (or set
   *  VITE_SIGNUP_URL). */
  signupUrl: (import.meta.env.VITE_SIGNUP_URL as string | undefined)?.trim() || '#kontakt',
}

/** The buy action, shown on every "Create your guide" button. */
export const buyCta = { en: 'Create your guide', hr: 'Izradite svoj vodič' } as LText

/* ---------- Brand + top navigation ---------- */

export const brand = {
  name: 'Welcome Book',
  tagline: { en: 'Digital guides for private accommodation', hr: 'Digitalni vodiči za privatni smještaj' } as LText,
}

export const nav: { label: LText; href: string }[] = [
  { label: { en: 'Demo', hr: 'Demo' }, href: '#demo' },
  { label: { en: "What's inside", hr: 'Što je u vodiču' }, href: '#vodic' },
  { label: { en: 'How it works', hr: 'Kako funkcionira' }, href: '#kako' },
  { label: { en: 'Pricing', hr: 'Cijena' }, href: '#cijene' },
  { label: { en: 'Contact', hr: 'Kontakt' }, href: '#kontakt' },
]

/* ---------- 1. Hero ---------- */

export const hero = {
  eyebrow: { en: 'For holiday rental hosts', hr: 'Za iznajmljivače' } as LText,
  /** The headline is split so the second sentence can be set in italic serif. */
  titleLead: { en: 'Fewer questions from guests.', hr: 'Manje pitanja od gostiju.' } as LText,
  titleEmphasis: { en: 'More peace for you.', hr: 'Više mira za Vas.' } as LText,
  subtitle: {
    en: 'A digital guide for your apartments. Guests scan a QR code and instantly see Wi-Fi, house rules, beaches, restaurants, shops and useful contacts, in their own language. No app, no sign-up.',
    hr: 'Digitalni vodič za Vaše apartmane. Gosti skeniraju QR kod i odmah vide Wi-Fi, kućni red, plaže, restorane, trgovine i korisne kontakte, na svom jeziku. Bez aplikacije, bez prijave.',
  } as LText,
  primaryCta: { en: 'Try the demo', hr: 'Isprobajte demo' } as LText,
  /** `{price}` is filled in from `pricing.offer.price`, so the price lives in one place. */
  trust: {
    en: '{price} per year for all your apartments · free QR magnets · 9 languages',
    hr: '{price} godišnje za sve Vaše apartmane · besplatni magneti s QR kodom · 9 jezika',
  } as LText,
}

/* ---------- 2. Benefits (same four points as the printed flyer) ---------- */

export const value = {
  eyebrow: { en: 'Why a digital guide', hr: 'Zašto digitalni vodič' } as LText,
  title: { en: 'Guests find the answers themselves.', hr: 'Gosti sami pronađu odgovore.' } as LText,
  intro: {
    en: 'Instead of messages at all hours and papers in drawers, guests get one tidy guide with everything they need. You get your time back.',
    hr: 'Umjesto poruka u svako doba i papira po ladicama, gosti dobiju jedan uredan vodič sa svime što im treba. Vama ostaje više vremena.',
  } as LText,
  points: [
    {
      icon: 'wifi' as IconName,
      text: { en: 'Everything guests need, in one place', hr: 'Sve što gostima treba na jednom mjestu' } as LText,
      desc: {
        en: 'Wi-Fi, house rules, beaches, restaurants, shops, useful contacts and getting around.',
        hr: 'Wi-Fi, kućni red, plaže, restorani, trgovine, korisni kontakti i prijevoz.',
      } as LText,
    },
    {
      icon: 'globe' as IconName,
      text: { en: '9 languages for your guests', hr: '9 jezika za Vaše goste' } as LText,
      desc: {
        en: 'The guide opens in the guest\'s own language: Croatian, English, German, Italian, Slovenian, Polish, Czech, Hungarian and Slovak.',
        hr: 'Vodič se otvara na jeziku gosta: hrvatski, engleski, njemački, talijanski, slovenski, poljski, češki, mađarski i slovački.',
      } as LText,
      chips: ['HR', 'EN', 'DE', 'IT', 'SL', 'PL', 'CS', 'HU', 'SK'],
    },
    {
      icon: 'phone' as IconName,
      text: { en: 'Works on any phone, no app', hr: 'Radi na svakom mobitelu, bez aplikacije' } as LText,
      desc: {
        en: 'Guests scan the QR code and the guide opens in the browser. Nothing to download, no sign-up.',
        hr: 'Gosti skeniraju QR kod i vodič se otvori u pregledniku. Ništa se ne preuzima, nema prijave.',
      } as LText,
    },
    {
      icon: 'qr' as IconName,
      text: { en: 'Free QR code magnets', hr: 'Besplatni magneti s QR kodom' } as LText,
      desc: {
        en: 'One fridge magnet per apartment, free. You can also print the QR code yourself.',
        hr: 'Jedan magnet za hladnjak po apartmanu, besplatno. QR kod možete i sami ispisati.',
      } as LText,
    },
  ] as { icon: IconName; text: LText; desc: LText; chips?: string[] }[],
}

/* ---------- 2b. What's in the guide (the app's real section names) ---------- */

export const guideContents = {
  eyebrow: { en: "What's in the guide", hr: 'Što je u vodiču' } as LText,
  title: { en: 'Everything your guests want to know, already answered.', hr: 'Sve što gosta zanima, već je odgovoreno.' } as LText,
  intro: {
    en: 'Beaches, restaurants, shops and useful contacts for your area are already filled in. You only add what is yours, like the Wi-Fi password.',
    hr: 'Plaže, restorani, trgovine i korisni kontakti za Vaše mjesto već su ispunjeni. Vi dodate samo ono što je Vaše, poput Wi-Fi lozinke.',
  } as LText,
  items: [
    { icon: 'wifi' as IconName, title: { en: 'Wi-Fi', hr: 'Wi-Fi' } as LText, desc: { en: 'Network and password, one tap to copy.', hr: 'Mreža i lozinka, kopiranje jednim dodirom.' } as LText },
    { icon: 'rules' as IconName, title: { en: 'House rules', hr: 'Kućni red' } as LText, desc: { en: 'Check-in and check-out, quiet hours, waste sorting.', hr: 'Dolazak i odlazak, tišina, odvajanje otpada.' } as LText },
    { icon: 'beach' as IconName, title: { en: 'Beaches', hr: 'Plaže' } as LText, desc: { en: 'The nearest beaches, with distance and directions.', hr: 'Najbliže plaže, s udaljenošću i uputama.' } as LText },
    { icon: 'restaurant' as IconName, title: { en: 'Restaurants', hr: 'Restorani' } as LText, desc: { en: 'Restaurants, taverns and cafés nearby.', hr: 'Restorani, konobe i kafići u blizini.' } as LText },
    { icon: 'bike' as IconName, title: { en: 'Activities & rentals', hr: 'Aktivnosti i najam' } as LText, desc: { en: 'Boat, bike and scooter rentals, trips and activities.', hr: 'Najam brodica, bicikala i skutera, izleti i aktivnosti.' } as LText },
    { icon: 'shop' as IconName, title: { en: 'Shops', hr: 'Trgovine' } as LText, desc: { en: 'Supermarkets, bakery, pharmacy and ATM.', hr: 'Trgovine, pekara, ljekarna i bankomat.' } as LText },
    { icon: 'phone' as IconName, title: { en: 'Useful contacts', hr: 'Korisni kontakti' } as LText, desc: { en: 'Your number, emergency services, doctor, taxi.', hr: 'Vaš broj, hitne službe, liječnik, taksi.' } as LText },
    { icon: 'ferry' as IconName, title: { en: 'Arrival & getting around', hr: 'Dolazak i prijevoz' } as LText, desc: { en: 'Ferries, buses, airport and parking.', hr: 'Trajekti, autobusi, zračna luka i parking.' } as LText },
  ] as { icon: IconName; title: LText; desc: LText }[],
}

/* ---------- 3. How it works (same three steps as the printed flyer) ---------- */

export const howItWorks = {
  eyebrow: { en: 'How it works', hr: 'Kako funkcionira' } as LText,
  title: { en: 'From your details to a finished guide in three steps.', hr: 'Od Vaših podataka do gotovog vodiča u tri koraka.' } as LText,
  ctaNote: { en: 'Ready in a few minutes, 55 € a year for all your apartments.', hr: 'Gotovo za par minuta, 55 € godišnje za sve Vaše apartmane.' } as LText,
  steps: [
    {
      icon: 'wifi' as IconName,
      title: { en: 'You enter your Wi-Fi password', hr: 'Upišete svoju Wi-Fi lozinku' } as LText,
      body: {
        en: 'Beaches, restaurants, shops and useful contacts are already filled in for you. Change only what you want.',
        hr: 'Plaže, restorani, trgovine i korisni kontakti već su ispunjeni za Vas. Promijenite samo ono što želite.',
      } as LText,
    },
    {
      icon: 'globe' as IconName,
      title: { en: 'Your guide is ready right away, in 9 languages', hr: 'Vaš vodič je odmah gotov, na 9 jezika' } as LText,
      body: {
        en: 'You can print the QR code yourself, and we deliver fridge magnets with the QR code for free, one per apartment, to a BOX NOW parcel locker.',
        hr: 'QR kod možete sami ispisati, a magnete za hladnjak s QR kodom dostavljamo Vam besplatno, jedan za svaki apartman, u BOX NOW paketomat.',
      } as LText,
    },
    {
      icon: 'qr' as IconName,
      title: { en: 'Guests scan, you get peace of mind', hr: 'Gosti skeniraju, a Vi imate mir' } as LText,
      body: {
        en: 'They scan the QR code and the guide opens in their language, with no app and no sign-up. The guide also reminds them to leave you a review.',
        hr: 'Skeniraju QR kod i vodič se otvori na njihovom jeziku, bez aplikacije i bez prijave. Vodič ih također podsjeti da Vam ostave recenziju.',
      } as LText,
    },
  ] as { icon: IconName; title: LText; body: LText }[],
}

/* ---------- 4. Demo guest guide ("Apartmani Mila — Njivice") ----------
 *  Fictional, anonymised sample content. It should read like a REAL apartment
 *  guide. Edit freely — each entry becomes a card in the phone preview.
 */

export const demoGuide = {
  eyebrow: { en: 'Sample guide', hr: 'Primjer vodiča' } as LText,
  sectionTitle: { en: "This is how your guests see the guide", hr: 'Ovako Vaši gosti vide vodič' } as LText,
  sectionIntro: {
    en: 'This is a sample guide for "Apartmani Mila" in Njivice on Krk. Yours is made with your details and recommendations, this is just an illustration.',
    hr: 'Ovo je primjer vodiča za „Apartmani Mila“ u Njivicama na Krku. Vaš je napravljen s Vašim podacima i preporukama, ovo je samo prikaz.',
  } as LText,
  /** Short bullets shown beside the phone preview. */
  highlights: [
    { en: 'Welcome and house rules', hr: 'Dobrodošlica i kućni red' },
    { en: 'Wi-Fi and check-in / check-out', hr: 'Wi-Fi i check-in / check-out' },
    { en: 'Beaches, restaurants and shops', hr: 'Plaže, restorani i trgovine' },
    { en: 'Arrival, transport and emergency numbers', hr: 'Dolazak, prijevoz i hitni brojevi' },
  ] as LText[],
  /** Header inside the phone frame. */
  propertyName: 'Apartmani Mila',
  propertyPlace: { en: 'Njivice, island of Krk', hr: 'Njivice, otok Krk' } as LText,
  propertyTagline: {
    en: 'Your home on the Adriatic in Njivice, on the island of Krk.',
    hr: 'Vaš dom uz Jadran u Njivicama, na otoku Krku.',
  } as LText,
  /** Each section shown inside the demo guide. `icon` ∈ IconName. */
  sections: [
    {
      icon: 'sun' as IconName,
      title: { en: 'Welcome', hr: 'Dobrodošli' } as LText,
      body: {
        en: "Welcome to Apartmani Mila! We're delighted to have you. All the important information for a pleasant stay is in this guide, feel free to open it whenever you need it.",
        hr: 'Dobro došli u Apartmani Mila! Drago nam je što ste tu. Sve važne informacije za ugodan boravak nalaze se u ovom vodiču, slobodno ga otvorite kad god Vam zatreba.',
      } as LText,
    },
    {
      icon: 'wifi' as IconName,
      title: { en: 'Wi-Fi', hr: 'Wi‑Fi' } as LText,
      body: {
        en: 'Network: ApartmaniMila · Password: more2026. The signal covers the whole apartment and the terrace.',
        hr: 'Mreža: ApartmaniMila · Lozinka: more2026. Signal pokriva cijeli apartman i terasu.',
      } as LText,
    },
    {
      icon: 'key' as IconName,
      title: { en: 'Check-in / Check-out', hr: 'Check‑in / Check‑out' } as LText,
      body: {
        en: 'Arrival from 3:00 PM, departure by 10:00 AM. Keys are collected on the ground floor, let us know your approximate arrival time so we can welcome you.',
        hr: 'Dolazak od 15:00, odlazak do 10:00. Ključeve preuzimate u prizemlju, javite okvirno vrijeme dolaska da Vas dočekamo.',
      } as LText,
    },
    {
      icon: 'rules' as IconName,
      title: { en: 'House rules', hr: 'Kućni red' } as LText,
      body: {
        en: 'Quiet hours from 10 PM to 8 AM · Please no smoking indoors · Sort waste according to the labels · Pets by prior arrangement.',
        hr: 'Tišina od 22:00 do 8:00 · Molimo ne pušiti u zatvorenom · Otpad odvojite prema oznakama · Kućni ljubimci uz prethodni dogovor.',
      } as LText,
    },
    {
      icon: 'parking' as IconName,
      title: { en: 'Parking', hr: 'Parking' } as LText,
      body: {
        en: 'Free parking space in front of the house, marked with the number 2. Let us know if you need a second spot.',
        hr: 'Besplatno parkirno mjesto ispred kuće, označeno brojem 2. Za drugi automobil javite nam se.',
      } as LText,
    },
    {
      icon: 'beach' as IconName,
      title: { en: 'Nearby beaches', hr: 'Plaže u blizini' } as LText,
      body: {
        en: 'Kijac beach: a Blue Flag pebble beach with a shallow entry ideal for kids, a 10-minute walk. Jadran beach along the promenade: 5 minutes.',
        hr: 'Plaža Kijac: šljunčana plaža s plavom zastavom, plitki ulaz idealan za djecu, 10 min hoda. Plaža Jadran uz šetnicu: 5 min.',
      } as LText,
    },
    {
      icon: 'restaurant' as IconName,
      title: { en: 'Restaurants and cafés', hr: 'Restorani i kafići' } as LText,
      body: {
        en: 'Restaurant Rivica: a well-known seafood restaurant on the waterfront. Konoba Njivice: home cooking and šurlice pasta. Beach Bar Insula: cocktails at sunset.',
        hr: 'Restaurant Rivica: poznati riblji restoran na rivi. Konoba Njivice: domaća kuhinja i šurlice. Beach Bar Insula: koktel uz zalazak sunca.',
      } as LText,
    },
    {
      icon: 'shop' as IconName,
      title: { en: 'Shops, pharmacy and ATM', hr: 'Trgovine, ljekarna i bankomat' } as LText,
      body: {
        en: 'Krk store in Njivice: a few minutes on foot. A larger Lidl in Omišalj (5 km). Pharmacy and ATMs in the centre of Njivice.',
        hr: 'Trgovina Krk u Njivicama: par minuta hoda. Veći Lidl u Omišlju (5 km). Ljekarna i bankomati u centru Njivica.',
      } as LText,
    },
    {
      icon: 'compass' as IconName,
      title: { en: 'Arrival and transport', hr: 'Dolazak i prijevoz' } as LText,
      body: {
        en: 'The Krk Bridge is toll-free, you can drive right to the door. Rijeka Airport is on the island near Omišalj (about 15 minutes). Arriva buses run around the island.',
        hr: 'Krčki most je besplatan, dolazite autom do vrata. Zračna luka Rijeka je na otoku kod Omišlja (cca 15 min). Otokom voze Arriva autobusi.',
      } as LText,
    },
    {
      icon: 'alert' as IconName,
      title: { en: 'Emergency numbers', hr: 'Hitni brojevi' } as LText,
      body: {
        en: '112: the single number for all emergency services. 192 police · 193 fire brigade · 194 ambulance.',
        hr: '112: jedinstveni broj za sve hitne službe. 192 policija · 193 vatrogasci · 194 hitna pomoć.',
      } as LText,
    },
    {
      icon: 'star' as IconName,
      title: { en: 'A review after your stay', hr: 'Recenzija nakon boravka' } as LText,
      body: {
        en: "If you enjoyed staying with us, we'd be grateful for a few words. Here you'd find a link to Booking, Airbnb or Google, whichever suits you.",
        hr: 'Ako Vam je kod nas bilo lijepo, bit ćemo zahvalni na nekoliko riječi. Ovdje stoji link na Booking, Airbnb ili Google, kako Vama odgovara.',
      } as LText,
    },
  ],
  /** Button that opens the live guide (./app), shown only if demoUrl is set. */
  liveButton: { en: 'Open the live demo guide', hr: 'Otvori živi demo vodiča' } as LText,
}

/* ---------- Demo call-to-action band ---------- */

export const demoCta = {
  eyebrow: { en: 'See for yourself', hr: 'Uvjerite se sami' } as LText,
  title: { en: 'See a finished guide, live.', hr: 'Pogledajte gotov vodič uživo.' } as LText,
  body: {
    en: 'Open a sample of a finished guide and see what it looks like on a guest\'s phone. Yours has your own details and recommendations.',
    hr: 'Otvorite primjer gotovog vodiča i pogledajte kako izgleda na mobitelu gosta. Vaš vodič sadrži Vaše podatke i preporuke.',
  } as LText,
  button: { en: 'Try the demo', hr: 'Isprobajte demo' } as LText,
}

/* ---------- 5. Pricing ----------
 *  One flat offer: the same price no matter how many apartments the property
 *  has. Change `price` / `unit` here and the hero line below picks it up.
 */

export const pricing = {
  eyebrow: { en: 'Pricing', hr: 'Cijena' } as LText,
  title: { en: 'One price, no hidden costs.', hr: 'Jedna cijena, bez skrivenih troškova.' } as LText,
  intro: {
    en: 'The same yearly price whether you rent out one apartment or ten.',
    hr: 'Ista godišnja cijena imate li jedan apartman ili deset.',
  } as LText,
  offer: {
    label: { en: 'One price', hr: 'Jedna cijena' } as LText,
    /** Written the local way: "€55" in English, "55 €" in Croatian. */
    price: { en: '€55', hr: '55 €' } as LText,
    unit: { en: 'per year', hr: 'godišnje' } as LText,
    forAll: { en: 'for all your apartments', hr: 'za sve Vaše apartmane' } as LText,
    included: [
      { en: 'One guide for all your apartments', hr: 'Jedan vodič za sve Vaše apartmane' },
      { en: 'Guide in 9 languages: Croatian, English, German, Italian, Slovenian, Polish, Czech, Hungarian and Slovak', hr: 'Vodič na 9 jezika: hrvatski, engleski, njemački, talijanski, slovenski, poljski, češki, mađarski i slovački' },
      { en: 'Works on any phone, no app', hr: 'Radi na svakom mobitelu, bez aplikacije' },
      { en: 'QR code you can print yourself', hr: 'QR kod koji možete sami ispisati' },
      { en: 'Free fridge magnet with the QR code for each apartment, delivered to a BOX NOW parcel locker', hr: 'Besplatan magnet za hladnjak s QR kodom za svaki apartman, dostava u BOX NOW paketomat' },
      { en: 'Gentle review reminder', hr: 'Nježan podsjetnik za recenziju' },
    ] as LText[],
  },
}

/* ---------- 6. Review reminder (ethical wording) ---------- */

export const reviewFeature = {
  title: { en: 'A gentle review reminder', hr: 'Nježan podsjetnik za recenziju' } as LText,
  body: {
    en: 'The guide gently reminds guests to leave a review on Booking, Airbnb or Google, with no pressure.',
    hr: 'Vodič nježno podsjeti goste da ostave recenziju na Bookingu, Airbnbu ili Googleu, bez pritiska.',
  } as LText,
}

/* ---------- 7. Contact ---------- */

export const contact = {
  eyebrow: { en: 'Your location', hr: 'Vaša lokacija' } as LText,
  title: { en: 'Your location is not available yet?', hr: 'Vaše mjesto još nije dostupno?' } as LText,
  intro: {
    en: 'We are adding new places all the time. Tell us where your apartments are and we will let you know as soon as your location is ready.',
    hr: 'Stalno dodajemo nova mjesta. Recite nam gdje su Vaši apartmani i javit ćemo Vam čim Vaša lokacija bude spremna.',
  } as LText,
}

/* ---------- 8. Tiny inquiry form ---------- */

export const formCopy = {
  title: { en: 'Let us know', hr: 'Javite nam' } as LText,
  description: {
    en: 'Your name, email and the place where your apartments are. We will email you when it is available.',
    hr: 'Vaše ime, e-mail i mjesto gdje su Vaši apartmani. Javit ćemo Vam e-mailom kad bude dostupno.',
  } as LText,
  submit: { en: 'Notify me', hr: 'Obavijestite me' } as LText,
  submitting: { en: 'Sending…', hr: 'Šaljem…' } as LText,
  success: {
    en: 'Thank you! We will let you know as soon as your location is available.',
    hr: 'Hvala! Javit ćemo Vam se čim Vaša lokacija bude dostupna.',
  } as LText,
  successMailto: {
    en: 'Your email app will open with a pre-filled message. Just send it and we will let you know when your location is available.',
    hr: 'Otvorit će se Vaša aplikacija za e-mail s pripremljenom porukom. Samo je pošaljite i javit ćemo Vam se kad Vaša lokacija bude dostupna.',
  } as LText,
  error: { en: 'Something went wrong. Please try again in a moment.', hr: 'Nešto je pošlo po zlu. Pokušajte ponovno za trenutak.' } as LText,
  requiredHint: { en: 'Fields marked with * are required.', hr: 'Polja označena s * su obavezna.' } as LText,
  namePlaceholder: { en: 'Your name', hr: 'Vaše ime' } as LText,
  emailPlaceholder: { en: 'you@email.com', hr: 'vas@email.com' } as LText,
  locationPlaceholder: { en: 'e.g. Preko, island of Ugljan', hr: 'npr. Preko, otok Ugljan' } as LText,
  messagePlaceholder: { en: 'Anything else you would like to tell us (optional)', hr: 'Još nešto što nam želite reći (nije obavezno)' } as LText,
}

export const formLabels = {
  fullName: { en: 'Name', hr: 'Ime' } as LText,
  email: { en: 'Email', hr: 'E-mail' } as LText,
  location: { en: 'Location of your apartments', hr: 'Mjesto Vaših apartmana' } as LText,
  message: { en: 'Message', hr: 'Poruka' } as LText,
}

/** The data captured by the (tiny) form. */
export interface InquiryData {
  fullName: string
  email: string
  location: string
  message: string
}

/* ---------- Email fallback (mailto) ---------- */

export const emailSubject = { en: 'Location request: digital apartment guide', hr: 'Zahtjev za lokaciju: digitalni vodič' } as LText

/** Build the pre-filled email body for the mailto fallback. */
export function buildEmailBody(data: InquiryData, lang: 'en' | 'hr'): string {
  return lang === 'hr'
    ? [
        'Bok, moje mjesto još nije dostupno. Javite mi kad bude.',
        '',
        `Ime: ${data.fullName}`,
        `E-mail: ${data.email}`,
        `Lokacija: ${data.location}`,
        '',
        'Poruka:',
        data.message || '-',
        '',
      ].join('\n')
    : [
        "Hi, my location is not available yet. Please let me know when it is.",
        '',
        `Name: ${data.fullName}`,
        `Email: ${data.email}`,
        `Location: ${data.location}`,
        '',
        'Message:',
        data.message || '-',
        '',
      ].join('\n')
}

/* ---------- 9. Footer ---------- */

/** The company that owns the product. Shown in the footer copyright line. */
export const company = { name: 'Nos Astra' }

export const footer = {
  tagline: { en: 'Digital guides for private accommodation.', hr: 'Digitalni vodiči za privatni smještaj.' } as LText,
  copyright: { en: 'All rights reserved.', hr: 'Sva prava pridržana.' } as LText,
}

/* ---------- Phone preview (mirrors the real guest app's home screen) ---------- */

export const phonePreview = {
  tiles: [
    { icon: 'wifi' as IconName, label: { en: 'Wi-Fi', hr: 'Wi-Fi' } as LText },
    { icon: 'rules' as IconName, label: { en: 'House rules', hr: 'Kućni red' } as LText },
    { icon: 'beach' as IconName, label: { en: 'Beaches', hr: 'Plaže' } as LText },
    { icon: 'restaurant' as IconName, label: { en: 'Restaurants', hr: 'Restorani' } as LText },
    { icon: 'bike' as IconName, label: { en: 'Activities & rentals', hr: 'Aktivnosti i najam' } as LText },
    { icon: 'shop' as IconName, label: { en: 'Shops', hr: 'Trgovine' } as LText },
    { icon: 'phone' as IconName, label: { en: 'Useful contacts', hr: 'Korisni kontakti' } as LText },
    { icon: 'ferry' as IconName, label: { en: 'Arrival & getting around', hr: 'Dolazak i prijevoz' } as LText },
  ] as { icon: IconName; label: LText }[],
  nav: [
    { icon: 'home' as IconName, label: { en: 'Home', hr: 'Početna' } as LText, active: true },
    { icon: 'info' as IconName, label: { en: 'Info', hr: 'Info' } as LText },
    { icon: 'compass' as IconName, label: { en: 'Explore', hr: 'Istraži' } as LText },
    { icon: 'phone' as IconName, label: { en: 'Contacts', hr: 'Kontakti' } as LText },
  ] as { icon: IconName; label: LText; active?: boolean }[],
  quickAccess: { en: 'Quick access', hr: 'Brzi pristup' } as LText,
  welcomeBold: { en: 'Welcome! ', hr: 'Dobrodošli! ' } as LText,
  welcomeBody: {
    en: 'We are glad you are here. Everything you need for a relaxed stay in Njivice is right here, just tap the button below.',
    hr: 'Drago nam je što ste tu. Sve što Vam treba za opušten boravak u Njivicama nalazi se ovdje, samo dotaknite gumb ispod.',
  } as LText,
}
