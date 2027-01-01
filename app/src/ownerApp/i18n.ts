import { PRICE_EUR } from '../product'

/** Owner app UI text. Croatian first (most owners), English for everyone else. */
export type OwnerLang = 'hr' | 'en'

/** Croatian by default, like the landing page. `?lang=en` switches to English (remembered). */
export const ownerLang: OwnerLang = (() => {
  const q = new URLSearchParams(window.location.search).get('lang')
  if (q === 'en' || q === 'hr') localStorage.setItem('ownerLang', q)
  return localStorage.getItem('ownerLang') === 'en' ? 'en' : 'hr'
})()

const strings = {
  signInTitle: { hr: 'Prijava', en: 'Sign in' },
  signUpTitle: { hr: 'Napravite svoj vodič', en: 'Create your guide' },
  signUpLead: {
    hr: 'Napravite račun, složite vodič i pogledajte ga prije plaćanja.',
    en: 'Create an account, build your guide and preview it before you pay.',
  },
  name: { hr: 'Ime i prezime', en: 'Your name' },
  email: { hr: 'E-mail', en: 'Email' },
  password: { hr: 'Lozinka (najmanje 8 znakova)', en: 'Password (at least 8 characters)' },
  newPassword: { hr: 'Nova lozinka', en: 'New password' },
  signIn: { hr: 'Prijavi se', en: 'Sign in' },
  signUp: { hr: 'Napravi račun', en: 'Create account' },
  google: { hr: 'Nastavi s Googleom', en: 'Continue with Google' },
  or: { hr: 'ili', en: 'or' },
  haveAccount: { hr: 'Već imate račun? Prijavite se', en: 'Already have an account? Sign in' },
  noAccount: { hr: 'Nemate račun? Registrirajte se', en: 'No account yet? Sign up' },
  forgot: { hr: 'Zaboravljena lozinka?', en: 'Forgot password?' },
  forgotTitle: { hr: 'Nova lozinka', en: 'Reset password' },
  sendLink: { hr: 'Pošalji poveznicu', en: 'Send reset link' },
  linkSent: {
    hr: 'Ako račun postoji, poslali smo poveznicu za novu lozinku na vaš e-mail.',
    en: 'If an account exists, we have emailed you a reset link.',
  },
  savePassword: { hr: 'Spremi lozinku', en: 'Save password' },
  passwordSaved: { hr: 'Lozinka je spremljena. Prijavite se.', en: 'Password saved. Please sign in.' },
  back: { hr: 'Natrag', en: 'Back' },
  signOut: { hr: 'Odjava', en: 'Sign out' },
  saveAccount: { hr: 'Spremi vodič', en: 'Save guide' },
  claimTitle: { hr: 'Spremite svoj vodič', en: 'Save your guide' },
  claimLead: {
    hr: 'Ostavite ime, e-mail i lozinku da vodič ne izgubite i da ga možete objaviti. Sve što ste napravili ostaje.',
    en: 'Leave your name, email and password so you don’t lose your guide and can publish it. Everything you made stays.',
  },
  tempBanner: {
    hr: 'Vodič još nije spremljen na Vaš račun. Napravite račun kad želite, sve ostaje.',
    en: 'This guide isn’t saved to an account yet. Create one whenever you like; everything stays.',
  },
  claimToPublish: { hr: 'Za objavu najprije spremite vodič (e-mail i lozinka).', en: 'To publish, first save the guide (email and password).' },
  starting: { hr: 'Pripremamo vodič…', en: 'Getting your guide ready…' },
  genericError: { hr: 'Nešto nije u redu. Pokušajte ponovno.', en: 'Something went wrong. Please try again.' },
  badLogin: { hr: 'Pogrešan e-mail ili lozinka.', en: 'Wrong email or password.' },
  emailTaken: { hr: 'Račun s tim e-mailom već postoji.', en: 'An account with this email already exists.' },

  myGuides: { hr: 'Moji vodiči', en: 'My guides' },
  noGuides: { hr: 'Još nemate vodič. Napravite prvi!', en: 'You have no guide yet. Create your first one!' },
  newGuide: { hr: 'Novi vodič', en: 'New guide' },
  edit: { hr: 'Uredi', en: 'Edit' },
  statusDraft: { hr: 'Skica, nije javno', en: 'Draft, not public' },
  statusLive: { hr: 'Objavljeno', en: 'Live' },
  statusPaused: { hr: 'Pauzirano', en: 'Paused' },

  newGuideTitle: { hr: 'Započnimo', en: 'Let’s start' },
  stepStart: { hr: 'Mjesto i adresa', en: 'Town and address' },
  propName: { hr: 'Naziv smještaja', en: 'Property name' },
  propNamePh: { hr: 'npr. Apartmani Ana', en: 'e.g. Apartments Ana' },
  town: { hr: 'Mjesto', en: 'Town' },
  townPick: { hr: 'Odaberite mjesto', en: 'Choose a town' },
  townHelp: {
    hr: 'Za sada su dostupna ova mjesta. Restorane, plaže i izlete za njih već smo pripremili.',
    en: 'These towns are available for now. Restaurants, beaches and trips are already prepared for them.',
  },
  address: { hr: 'Adresa vodiča', en: 'Guide address' },
  slugTaken: { hr: 'Ta adresa je zauzeta.', en: 'That address is taken.' },
  slugInvalid: {
    hr: 'Samo mala slova, brojke i crtice (3–40 znakova).',
    en: 'Lowercase letters, numbers and dashes only (3–40 characters).',
  },
  slugChecking: { hr: 'Provjeravam…', en: 'Checking…' },
  slugOk: { hr: 'Adresa je slobodna.', en: 'Address is available.' },
  create: { hr: 'Dalje →', en: 'Next →' },
  loading: { hr: 'Učitavanje…', en: 'Loading…' },

  // Payment / status
  payTitle: { hr: 'Objavite vodič', en: 'Publish your guide' },
  payLead: {
    hr: 'Kad ste zadovoljni pregledom, platite godinu dana i vodič je odmah javno dostupan. Jednokratno plaćanje, bez automatske obnove. QR kod možete odmah ispisati, a besplatno vam šaljemo i QR magnet za svaki apartman.',
    en: 'When you are happy with the preview, pay for one year and your guide goes live straight away. One payment, nothing renews automatically. Print the QR code right away, and we also send you a free QR fridge magnet for each apartment.',
  },
  payButton: { hr: `Objavi: ${PRICE_EUR} € za godinu dana`, en: `Publish: €${PRICE_EUR} for one year` },
  paySoon: {
    hr: 'Online plaćanje uskoro. Do tada nam se javite na hello@welcomebook.eu i objavit ćemo vodič za Vas.',
    en: 'Online payment is coming soon. Until then, email hello@welcomebook.eu and we will publish the guide for you.',
  },
  payFirstSave: { hr: 'Najprije spremite promjene.', en: 'Save your changes first.' },
  payProcessing: { hr: 'Plaćanje primljeno. Objavljujemo vaš vodič…', en: 'Payment received. Publishing your guide…' },
  payDelayed: {
    hr: 'Plaćanje je primljeno, ali objava traje dulje nego inače. Ne trebate ponovno platiti. Ako vodič ne bude objavljen do sutra, javite nam se na hello@welcomebook.eu.',
    en: 'We received your payment, but publishing is taking longer than usual. You don’t need to pay again. If your guide is not live by tomorrow, email hello@welcomebook.eu.',
  },
  liveTitle: { hr: 'Vaš vodič je objavljen', en: 'Your guide is live' },
  liveUntil: { hr: 'Plaćeno do', en: 'Paid until' },
  noAutoRenew: {
    hr: 'Nema automatske naplate. Prije isteka šaljemo vam podsjetnik e-poštom.',
    en: 'Nothing renews automatically. We email you a reminder before it ends.',
  },
  extendButton: { hr: `Plati još godinu dana (${PRICE_EUR} €)`, en: `Pay for another year (€${PRICE_EUR})` },
  extendLead: {
    hr: 'Nova godina dodaje se na postojeći datum, ništa ne gubite.',
    en: 'The new year is added on top of the current date, so you lose nothing.',
  },
  pausedTitle: { hr: 'Vodič je pauziran', en: 'Your guide is paused' },
  pausedLead: {
    hr: 'Plaćena godina je istekla pa gosti trenutno ne vide vodič. Platite iduću godinu i vodič se odmah vraća.',
    en: 'The paid year has ended, so guests can’t see the guide. Pay for the next year and it comes straight back.',
  },
  renewButton: { hr: `Plati iduću godinu (${PRICE_EUR} €)`, en: `Pay for the next year (€${PRICE_EUR})` },
  openGuide: { hr: 'Otvori vodič', en: 'Open guide' },

  // QR & printed card
  qrLead: {
    hr: 'Vodič je spreman. Ispišite QR karticu i stavite je u apartman, gosti je skeniraju mobitelom.',
    en: 'Your guide is ready. Print the QR card and put it in the apartment; guests scan it with their phone.',
  },
  qrPdfA4: { hr: 'PDF za ispis (A4, 4 kartice)', en: 'Print PDF (A4, 4 cards)' },
  qrPdfA6: { hr: 'PDF kartica (A6)', en: 'PDF card (A6)' },
  cardTitle: { hr: 'Besplatni QR magneti za hladnjak', en: 'Free QR fridge magnets' },
  cardLead: {
    hr: 'Uz plaćenu godinu besplatno šaljemo magnet s QR kodom za svaki apartman. Stiže poštom ili u Box Now paketomat za nekoliko dana.',
    en: 'Your paid year includes a free fridge magnet with the QR code for each apartment. It arrives by post or at a Box Now locker within a few days.',
  },
  cardQuantity: { hr: 'Broj apartmana', en: 'Number of apartments' },
  cardDelivery: { hr: 'Adresa ili Box Now paketomat', en: 'Address or Box Now locker' },
  cardRequest: { hr: 'Naruči besplatne magnete', en: 'Order free magnets' },
  cardRequested: { hr: 'Magneti su naručeni. Javit ćemo kad su poslani.', en: 'Magnets ordered. We will let you know when they are posted.' },
  cardOrdered: { hr: 'Magneti su u izradi.', en: 'Your magnets are being made.' },
  cardSent: { hr: 'Magneti su poslani.', en: 'Your magnets have been posted.' },

  // Editor
  stepWelcome: { hr: 'Dobrodošlica', en: 'Welcome' },
  stepHost: { hr: 'Domaćin', en: 'Host' },
  stepStay: { hr: 'Smještaj', en: 'Your place' },
  stepSections: { hr: 'Preporuke', en: 'Recommendations' },
  stepPublish: { hr: 'Pregled i objava', en: 'Preview & publish' },
  stepOf: { hr: 'Korak', en: 'Step' },
  next: { hr: 'Dalje', en: 'Next' },
  backStep: { hr: 'Natrag', en: 'Back' },
  welcomeLead: { hr: 'Ovo gosti vide prvo kad otvore vodič.', en: 'This is the first thing guests see when they open the guide.' },
  hostLead: { hr: 'Kome se gosti javljaju kad nešto trebaju?', en: 'Who do guests contact when they need something?' },
  hostNumber: { hr: 'Broj mobitela (WhatsApp)', en: 'Mobile number (WhatsApp)' },
  hostNumberHelp: {
    hr: 'Npr. 091 123 4567, a strani broj s pozivnim (+43…). Gosti Vas mogu nazvati ili Vam pisati na WhatsApp.',
    en: 'E.g. 091 123 4567, or a foreign number with its country code (+43…). Guests can call you or message you on WhatsApp.',
  },
  phoneInvalid: { hr: 'Ovaj broj ne izgleda ispravno. Provjerite ga, npr. 091 123 4567.', en: 'This number doesn’t look right. Please check it, e.g. 091 123 4567.' },
  phoneRequired: { hr: 'Upišite broj na koji Vas gosti mogu dobiti.', en: 'Enter a number guests can reach you on.' },
  stayLead: { hr: 'Wi-Fi, dolazak i odlazak te kućni red.', en: 'Wi-Fi, check-in and check-out, and house rules.' },
  sectionsLead: {
    hr: 'Ovo su preporuke za Vaše mjesto. Isključite što ne želite pokazati gostima.',
    en: 'These are the recommendations for your town. Switch off anything you don’t want guests to see.',
  },
  publishLead: { hr: 'Pogledajte vodič točno kako će ga vidjeti gosti, pa ga objavite.', en: 'See the guide exactly as guests will, then publish it.' },
  openPreview: { hr: 'Otvori pregled vodiča', en: 'Open guide preview' },
  ferryNote: { hr: 'Vozni red trajekta dodajemo automatski za Vaše mjesto.', en: 'The ferry timetable is added automatically for your town.' },
  onMap: { hr: 'Na karti', en: 'On the map' },
  included: { hr: 'Uključeno', en: 'Included' },
  excluded: { hr: 'Isključeno', en: 'Off' },
  tabBasics: { hr: 'Osnovno', en: 'Basics' },
  tabInfo: { hr: 'Wi-Fi i pravila', en: 'Wi-Fi & rules' },
  tabSections: { hr: 'Sekcije', en: 'Sections' },
  save: { hr: 'Spremi', en: 'Save' },
  saving: { hr: 'Spremam i prevodim…', en: 'Saving and translating…' },
  saved: { hr: 'Spremljeno', en: 'Saved' },
  unsaved: { hr: 'Imate nespremljene promjene', en: 'You have unsaved changes' },
  translationPending: {
    hr: 'Spremljeno, ali prijevod nije uspio. Pokušajte spremiti ponovno za minutu.',
    en: 'Saved, but translation failed. Please save again in a minute.',
  },
  preview: { hr: 'Pregled', en: 'Preview' },
  previewHelp: { hr: 'Otvara vaš vodič onako kako će ga gosti vidjeti.', en: 'Opens your guide the way guests will see it.' },
  writeIn: { hr: 'Pišem na jeziku', en: 'I write in' },
  translationsHelp: {
    hr: 'Pišite na svom jeziku. Kod spremanja automatski prevodimo na svih 9 jezika.',
    en: 'Write in your language. When you save, we translate into all 9 languages.',
  },
  otherLangs: { hr: 'Prijevodi', en: 'Translations' },
  otherLangsHelp: {
    hr: 'Možete ispraviti bilo koji prijevod. Ako promijenite tekst na svom jeziku, prijevodi se rade ponovno.',
    en: 'You can correct any translation. If you change the text in your language, translations are redone.',
  },
  notTranslatedYet: { hr: 'Bit će prevedeno kod spremanja', en: 'Will be translated when you save' },
  propNameShort: { hr: 'Naziv', en: 'Name' },
  tagline: { hr: 'Pozdravna poruka', en: 'Welcome line' },
  hostSection: { hr: 'Domaćin', en: 'Host' },
  hostName: { hr: 'Ime domaćina', en: 'Host name' },
  hostPhone: { hr: 'Telefon', en: 'Phone' },
  hostWhatsapp: { hr: 'WhatsApp (samo brojke, s pozivnim, npr. 385911234567)', en: 'WhatsApp (digits only with country code, e.g. 385911234567)' },
  hostEmail: { hr: 'E-mail', en: 'Email' },
  wifiNetwork: { hr: 'Wi-Fi mreža', en: 'Wi-Fi network' },
  wifiPassword: { hr: 'Wi-Fi lozinka', en: 'Wi-Fi password' },
  checkIn: { hr: 'Prijava (od)', en: 'Check-in (from)' },
  checkOut: { hr: 'Odjava (do)', en: 'Check-out (by)' },
  parking: { hr: 'Parking', en: 'Parking' },
  trash: { hr: 'Otpad', en: 'Rubbish' },
  ac: { hr: 'Klima', en: 'Air conditioning' },
  quietHours: { hr: 'Noćni mir', en: 'Quiet hours' },
  houseRules: { hr: 'Kućni red', en: 'House rules' },
  addRule: { hr: '+ Dodaj pravilo', en: '+ Add rule' },
  remove: { hr: 'Ukloni', en: 'Remove' },
  optionalHide: { hr: 'Ostavite prazno da se ne prikazuje.', en: 'Leave empty to hide it.' },
  sectionsHelp: {
    hr: 'Odaberite što gosti vide. Isključite cijelu sekciju ili pojedina mjesta.',
    en: 'Choose what guests see. Switch off a whole section or single places.',
  },
  secRestaurants: { hr: 'Restorani', en: 'Restaurants' },
  secBeaches: { hr: 'Plaže', en: 'Beaches' },
  secActivities: { hr: 'Aktivnosti i izleti', en: 'Activities & trips' },
  secShops: { hr: 'Trgovine', en: 'Shops' },
  secFerry: { hr: 'Dolazak i prijevoz', en: 'Arrival & transport' },
  secContacts: { hr: 'Korisni kontakti', en: 'Useful contacts' },
  showSection: { hr: 'Prikaži', en: 'Show' },
  places: { hr: 'mjesta', en: 'places' },
  notFound: { hr: 'Vodič nije pronađen.', en: 'Guide not found.' },
  backToGuides: { hr: '← Moji vodiči', en: '← My guides' },
} satisfies Record<string, Record<OwnerLang, string>>

export type StringKey = keyof typeof strings

export function t(key: StringKey): string {
  return strings[key][ownerLang]
}
