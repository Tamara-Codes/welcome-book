/* ============================================================================
 *  🪧  LANDING PAGE — EDIT ALL COPY HERE (Croatian only)
 * ----------------------------------------------------------------------------
 *  This is the single file you edit to change the owner-facing landing page:
 *  the headline, the "how it works" steps, the demo preview ("Apartmani Mila —
 *  Njivice"), the value points, the prices, the contact details and the tiny
 *  inquiry form.
 *
 *  • Submission settings (where the inquiry goes) live in `inquiryConfig`.
 *  • The landing page is Croatian only: every visible string is a plain
 *    Croatian string. (The guest guides keep their own 9 languages.)
 * ========================================================================== */

import type { IconName } from '../components/Icon'
import { formDelivery } from '../lib/forms'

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
export const buyCta = 'Izradite svoj vodič'

/* ---------- Brand + top navigation ---------- */

export const brand = {
  name: 'Welcome Book',
  tagline: 'Digitalni vodiči za privatni smještaj',
}

export const nav: { label: string; href: string }[] = [
  { label: 'Demo', href: '#demo' },
  { label: 'Što je u vodiču', href: '#vodic' },
  { label: 'Kako funkcionira', href: '#kako' },
  { label: 'Cijena', href: '#cijene' },
  { label: 'Kontakt', href: '#kontakt' },
]

/* ---------- 1. Hero ---------- */

export const hero = {
  eyebrow: 'Za iznajmljivače',
  /** The headline is split so the second sentence can be set in italic serif. */
  titleLead: 'Manje pitanja od gostiju.',
  titleEmphasis: 'Više mira za Vas.',
  subtitle: 'Digitalni vodič za Vaše apartmane. Gosti skeniraju QR kod i odmah vide Wi-Fi, kućni red, plaže, restorane, trgovine i korisne kontakte, na svom jeziku. Bez aplikacije, bez prijave.',
  primaryCta: 'Isprobajte demo',
  /** `{price}` is filled in from `pricing.offer.price`, so the price lives in one place. */
  trust: '{price} godišnje za sve Vaše apartmane · besplatni magneti s QR kodom · 9 jezika',
}

/* ---------- 2. Benefits (same four points as the printed flyer) ---------- */

export const value = {
  eyebrow: 'Zašto digitalni vodič',
  title: 'Gosti sami pronađu odgovore.',
  intro: 'Umjesto poruka u svako doba i papira po ladicama, gosti dobiju jedan uredan vodič sa svime što im treba. Vama ostaje više vremena.',
  points: [
    {
      icon: 'wifi' as IconName,
      text: 'Sve što gostima treba na jednom mjestu',
      desc: 'Wi-Fi, kućni red, plaže, restorani, trgovine, korisni kontakti i prijevoz.',
    },
    {
      icon: 'globe' as IconName,
      text: '9 jezika za Vaše goste',
      desc: 'Vodič se otvara na jeziku gosta: hrvatski, engleski, njemački, talijanski, slovenski, poljski, češki, mađarski i slovački.',
      chips: ['HR', 'EN', 'DE', 'IT', 'SL', 'PL', 'CS', 'HU', 'SK'],
    },
    {
      icon: 'phone' as IconName,
      text: 'Radi na svakom mobitelu, bez aplikacije',
      desc: 'Gosti skeniraju QR kod i vodič se otvori u pregledniku. Ništa se ne preuzima, nema prijave.',
    },
    {
      icon: 'qr' as IconName,
      text: 'Besplatni magneti s QR kodom',
      desc: 'Jedan magnet za hladnjak po apartmanu, besplatno. QR kod možete i sami ispisati.',
    },
    {
      icon: 'star' as IconName,
      text: 'Više recenzija, bez pritiska',
      desc: 'Vodič nježno podsjeti goste da ostave recenziju na Bookingu, Airbnbu ili Googleu.',
    },
  ] as { icon: IconName; text: string; desc: string; chips?: string[] }[],
}

/* ---------- 2b. What's in the guide (the app's real section names) ---------- */

export const guideContents = {
  eyebrow: 'Što je u vodiču',
  title: 'Sve što gosta zanima, već je odgovoreno.',
  intro: 'Plaže, restorani, trgovine i korisni kontakti za Vaše mjesto već su ispunjeni. Vi dodate samo ono što je Vaše, poput Wi-Fi lozinke.',
  items: [
    { icon: 'wifi' as IconName, title: 'Wi-Fi', desc: 'Mreža i lozinka, kopiranje jednim dodirom.' },
    { icon: 'rules' as IconName, title: 'Kućni red', desc: 'Dolazak i odlazak, tišina, odvajanje otpada.' },
    { icon: 'beach' as IconName, title: 'Plaže', desc: 'Najbliže plaže, s udaljenošću i uputama.' },
    { icon: 'restaurant' as IconName, title: 'Restorani', desc: 'Restorani, konobe i kafići u blizini.' },
    { icon: 'bike' as IconName, title: 'Aktivnosti i najam', desc: 'Najam brodica, bicikala i skutera, izleti i aktivnosti.' },
    { icon: 'shop' as IconName, title: 'Trgovine', desc: 'Trgovine, pekara, ljekarna i bankomat.' },
    { icon: 'phone' as IconName, title: 'Korisni kontakti', desc: 'Vaš broj, hitne službe, liječnik, taksi.' },
    { icon: 'ferry' as IconName, title: 'Dolazak i prijevoz', desc: 'Trajekti, autobusi, zračna luka i parking.' },
  ] as { icon: IconName; title: string; desc: string }[],
}

/* ---------- 3. How it works (same three steps as the printed flyer) ---------- */

export const howItWorks = {
  eyebrow: 'Kako funkcionira',
  title: 'Izradite, pogledajte, pa tek onda platite.',
  ctaNote: 'Izrada i pregled su besplatni. Plaćate tek kad objavite: 69 € godišnje za sve Vaše apartmane.',
  steps: [
    {
      icon: 'wifi' as IconName,
      title: 'Izradite vodič besplatno',
      body: 'Upišete Wi-Fi lozinku i kućni red. Plaže, restorani, trgovine i korisni kontakti već su ispunjeni za Vas, promijenite samo ono što želite.',
    },
    {
      icon: 'check' as IconName,
      title: 'Objavite kad ste zadovoljni',
      body: 'Vodič odmah vidite na mobitelu, na 9 jezika. Kad ste zadovoljni, objavite ga i platite. Tada proradi QR kod, a magnete za hladnjak dostavljamo besplatno, jedan za svaki apartman, u BOX NOW paketomat.',
    },
    {
      icon: 'qr' as IconName,
      title: 'Gosti imaju sve na jednom mjestu',
      body: 'Skeniraju QR kod i vodič se otvori na njihovom jeziku, bez aplikacije i bez prijave. Vodič ih također podsjeti da Vam ostave recenziju.',
    },
  ] as { icon: IconName; title: string; body: string }[],
}

/* ---------- 4. Demo guest guide ("Apartmani Mila — Njivice") ----------
 *  Fictional, anonymised sample content. It should read like a REAL apartment
 *  guide. Edit freely — each entry becomes a card in the phone preview.
 */

export const demoGuide = {
  eyebrow: 'Primjer vodiča',
  sectionTitle: 'Ovako Vaši gosti vide vodič',
  sectionIntro: 'Ovo je primjer vodiča za „Apartmani Mila“ u Njivicama na Krku. Vaš je napravljen s Vašim podacima i preporukama, ovo je samo prikaz.',
  /** Short bullets shown beside the phone preview. */
  highlights: [
    'Dobrodošlica i kućni red',
    'Wi-Fi i check-in / check-out',
    'Plaže, restorani i trgovine',
    'Dolazak, prijevoz i hitni brojevi',
  ] as string[],
  /** Header inside the phone frame. */
  propertyName: 'Apartmani Mila',
  propertyPlace: 'Njivice, otok Krk',
  propertyTagline: 'Vaš dom uz Jadran u Njivicama, na otoku Krku.',
  /** Each section shown inside the demo guide. `icon` ∈ IconName. */
  sections: [
    {
      icon: 'sun' as IconName,
      title: 'Dobrodošli',
      body: 'Dobro došli u Apartmani Mila! Drago nam je što ste tu. Sve važne informacije za ugodan boravak nalaze se u ovom vodiču, slobodno ga otvorite kad god Vam zatreba.',
    },
    {
      icon: 'wifi' as IconName,
      title: 'Wi‑Fi',
      body: 'Mreža: ApartmaniMila · Lozinka: more2026. Signal pokriva cijeli apartman i terasu.',
    },
    {
      icon: 'key' as IconName,
      title: 'Check‑in / Check‑out',
      body: 'Dolazak od 15:00, odlazak do 10:00. Ključeve preuzimate u prizemlju, javite okvirno vrijeme dolaska da Vas dočekamo.',
    },
    {
      icon: 'rules' as IconName,
      title: 'Kućni red',
      body: 'Tišina od 22:00 do 8:00 · Molimo ne pušiti u zatvorenom · Otpad odvojite prema oznakama · Kućni ljubimci uz prethodni dogovor.',
    },
    {
      icon: 'parking' as IconName,
      title: 'Parking',
      body: 'Besplatno parkirno mjesto ispred kuće, označeno brojem 2. Za drugi automobil javite nam se.',
    },
    {
      icon: 'beach' as IconName,
      title: 'Plaže u blizini',
      body: 'Plaža Kijac: šljunčana plaža s plavom zastavom, plitki ulaz idealan za djecu, 10 min hoda. Plaža Jadran uz šetnicu: 5 min.',
    },
    {
      icon: 'restaurant' as IconName,
      title: 'Restorani i kafići',
      body: 'Restaurant Rivica: poznati riblji restoran na rivi. Konoba Njivice: domaća kuhinja i šurlice. Beach Bar Insula: koktel uz zalazak sunca.',
    },
    {
      icon: 'shop' as IconName,
      title: 'Trgovine, ljekarna i bankomat',
      body: 'Trgovina Krk u Njivicama: par minuta hoda. Veći Lidl u Omišlju (5 km). Ljekarna i bankomati u centru Njivica.',
    },
    {
      icon: 'compass' as IconName,
      title: 'Dolazak i prijevoz',
      body: 'Krčki most je besplatan, dolazite autom do vrata. Zračna luka Rijeka je na otoku kod Omišlja (cca 15 min). Otokom voze Arriva autobusi.',
    },
    {
      icon: 'alert' as IconName,
      title: 'Hitni brojevi',
      body: '112: jedinstveni broj za sve hitne službe. 192 policija · 193 vatrogasci · 194 hitna pomoć.',
    },
    {
      icon: 'star' as IconName,
      title: 'Recenzija nakon boravka',
      body: 'Ako Vam je kod nas bilo lijepo, bit ćemo zahvalni na nekoliko riječi. Ovdje stoji link na Booking, Airbnb ili Google, kako Vama odgovara.',
    },
  ],
  /** Button that opens the live guide (./app), shown only if demoUrl is set. */
  liveButton: 'Otvori živi demo vodiča',
}

/* ---------- Demo call-to-action band ---------- */

export const demoCta = {
  eyebrow: 'Uvjerite se sami',
  title: 'Pogledajte gotov vodič uživo.',
  body: 'Otvorite primjer gotovog vodiča i pogledajte kako izgleda na mobitelu gosta. Vaš vodič sadrži Vaše podatke i preporuke.',
  button: 'Isprobajte demo',
}

/* ---------- 5. Pricing ----------
 *  One flat offer: the same price no matter how many apartments the property
 *  has. Change `price` / `unit` here and the hero line below picks it up.
 */

export const pricing = {
  eyebrow: 'Cijena',
  title: 'Jedna cijena, bez skrivenih troškova.',
  intro: 'Ista godišnja cijena imate li jedan apartman ili deset.',
  offer: {
    label: 'Jedna cijena',
    /** Written the Croatian way: "69 €". */
    price: '69 €',
    unit: 'godišnje',
    forAll: 'za sve Vaše apartmane',
    included: [
      'Jedan vodič za sve Vaše apartmane',
      'Vodič na 9 jezika: hrvatski, engleski, njemački, talijanski, slovenski, poljski, češki, mađarski i slovački',
      'Nježan podsjetnik za recenziju',
      'Radi na svakom mobitelu, bez aplikacije',
      'QR kod koji možete sami ispisati',
      'Besplatan magnet za hladnjak s QR kodom za svaki apartman, dostava u BOX NOW paketomat',
    ] as string[],
  },
}



/* ---------- 7. Contact ---------- */

export const contact = {
  eyebrow: 'Vaša lokacija',
  title: 'Vaše mjesto još nije dostupno?',
  intro: 'Stalno dodajemo nova mjesta. Recite nam gdje su Vaši apartmani i javit ćemo Vam čim Vaša lokacija bude spremna.',
  /** Shown under the form, followed by the company email. */
  emailLead: 'Imate pitanje? Pišite nam na',
}

/* ---------- 8. Tiny inquiry form ---------- */

export const formCopy = {
  title: 'Javite nam',
  description: 'Vaše ime, e-mail i mjesto gdje su Vaši apartmani. Javit ćemo Vam e-mailom kad bude dostupno.',
  submit: 'Obavijestite me',
  submitting: 'Šaljem…',
  success: 'Hvala! Javit ćemo Vam se čim Vaša lokacija bude dostupna.',
  successMailto: 'Otvorit će se Vaša aplikacija za e-mail s pripremljenom porukom. Samo je pošaljite i javit ćemo Vam se kad Vaša lokacija bude dostupna.',
  error: 'Nešto je pošlo po zlu. Pokušajte ponovno za trenutak.',
  requiredHint: 'Polja označena s * su obavezna.',
  namePlaceholder: 'Vaše ime',
  emailPlaceholder: 'vas@email.com',
  locationPlaceholder: 'npr. Preko, otok Ugljan',
  messagePlaceholder: 'Još nešto što nam želite reći (nije obavezno)',
}

export const formLabels = {
  fullName: 'Ime',
  email: 'E-mail',
  location: 'Mjesto Vaših apartmana',
  message: 'Poruka',
}

/** The data captured by the (tiny) form. */
export interface InquiryData {
  fullName: string
  email: string
  location: string
  message: string
}

/* ---------- Email fallback (mailto) ---------- */

/** Subject of the email you receive from the form. Uses the brand name, so a rename carries over. */
export const emailSubject = `${brand.name} location request`

/** Build the pre-filled email body for the mailto fallback. */
export function buildEmailBody(data: InquiryData): string {
  return [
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
}

/* ---------- 9. Footer ---------- */

/** The company that owns the product. Shown in the footer and on the legal pages. */
export const company = {
  name: 'Nos Astra',
  /** Short name as registered (Obrtni registar). */
  shortName: 'Nos Astra, vl. Tamara Martinović',
  /** Full registered name of the obrt. */
  fullName: 'Nos Astra, obrt za računalno programiranje i savjetovanje, vl. Tamara Martinović',
  address: 'Cvjetni trg 3, Njivice',
  oib: '23795034700',
  /** Matični broj obrta (Obrtni registar). */
  registryNumber: '99335433',
  /** Public contact email, shown in the footer and on the legal pages. */
  email: 'hello@welcomebook.eu',
}

/** Links in the footer's bottom row. Pages live in src/legal. */
export const legalLinks = [
  { label: 'Politika privatnosti', href: '/privatnost' },
  { label: 'Uvjeti korištenja', href: '/uvjeti' },
]

export const footer = {
  /** Copyright year: the year the product launched (fixed, not the current year). */
  year: 2026,
  tagline: 'Digitalni vodiči za privatni smještaj.',
  copyright: 'Sva prava pridržana.',
}

/* ---------- Phone preview (mirrors the real guest app's home screen) ---------- */

export const phonePreview = {
  tiles: [
    { icon: 'wifi' as IconName, label: 'Wi-Fi' },
    { icon: 'rules' as IconName, label: 'Kućni red' },
    { icon: 'beach' as IconName, label: 'Plaže' },
    { icon: 'restaurant' as IconName, label: 'Restorani' },
    { icon: 'bike' as IconName, label: 'Aktivnosti i najam' },
    { icon: 'shop' as IconName, label: 'Trgovine' },
    { icon: 'phone' as IconName, label: 'Korisni kontakti' },
    { icon: 'ferry' as IconName, label: 'Dolazak i prijevoz' },
  ] as { icon: IconName; label: string }[],
  nav: [
    { icon: 'home' as IconName, label: 'Početna', active: true },
    { icon: 'info' as IconName, label: 'Info' },
    { icon: 'compass' as IconName, label: 'Istraži' },
    { icon: 'phone' as IconName, label: 'Kontakti' },
  ] as { icon: IconName; label: string; active?: boolean }[],
  quickAccess: 'Brzi pristup',
  welcomeBold: 'Dobrodošli! ',
  welcomeBody: 'Drago nam je što ste tu. Sve što Vam treba za opušten boravak u Njivicama nalazi se ovdje.',
}
