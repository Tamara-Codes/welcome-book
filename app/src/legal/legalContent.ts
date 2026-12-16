/* ============================================================================
 *  ⚖️  LEGAL PAGES — Politika privatnosti (/privatnost) i Uvjeti korištenja (/uvjeti)
 * ----------------------------------------------------------------------------
 *  ⚠️  NACRT. Plain-language drafts written to match how the site actually
 *  works today (no cookies, Vercel Web Analytics without cookies, Web3Forms
 *  form delivery, Vercel hosting). They are not legal advice: have them checked before launch.
 *
 *  Text in [UGLATIM ZAGRADAMA] still needs a decision. Company details come
 *  from `company` in ../landing/content.ts.
 *  When everything is filled in and checked, set LEGAL_DRAFT to false to hide
 *  the "nacrt" notice on both pages.
 * ========================================================================== */

import { brand, company, pricing } from '../landing/content'

export const LEGAL_DRAFT = true

export const LAST_UPDATED = '15. prosinca 2026.'

export interface LegalSection {
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

export interface LegalDoc {
  path: string
  title: string
  intro: string
  sections: LegalSection[]
}

const companyLine = `${company.fullName}, ${company.address}, OIB: ${company.oib}, matični broj obrta: ${company.registryNumber}, upisan u Obrtni registar`

export const privacy: LegalDoc = {
  path: '/privatnost',
  title: 'Politika privatnosti',
  intro: `Ovdje jednostavno objašnjavamo koje podatke prikupljamo kad posjetite stranicu ${brand.name} ili nam pošaljete obrazac, zašto ih prikupljamo i koja su Vaša prava.`,
  sections: [
    {
      title: 'Tko je odgovoran za Vaše podatke',
      paragraphs: [
        `Voditelj obrade je ${companyLine}.`,
        `Za sva pitanja o privatnosti pišite nam na ${company.email}.`,
      ],
    },
    {
      title: 'Koje podatke prikupljamo',
      bullets: [
        'Obrazac "Javite nam": ime, e-mail adresa, mjesto Vaših apartmana i poruka, ako je napišete.',
        'Statistika posjeta: anonimni, zbirni podaci kao što su posjećena stranica, s koje stranice ste došli, vrsta uređaja i preglednika, država te oznaka kampanje (npr. da ste došli preko QR koda s letka). Bilježimo i klikove na gumbe poput "Isprobajte demo" i "Izradite svoj vodič". Za to koristimo Vercel Web Analytics.',
        'Tehnički zapisi poslužitelja: naš pružatelj hostinga kratko bilježi IP adresu i vrijeme zahtjeva radi sigurnosti i rada stranice.',
      ],
    },
    {
      title: 'Zašto ih koristimo i na kojoj osnovi',
      bullets: [
        'Podatke iz obrasca koristimo samo da Vam se javimo kad Vaša lokacija postane dostupna i da odgovorimo na Vašu poruku. Osnova je Vaš zahtjev i Vaša privola (čl. 6. st. 1. t. a) i b) GDPR-a).',
        'Statistiku koristimo da vidimo koliko ljudi posjećuje stranicu i što ih zanima, kako bismo je poboljšali. Osnova je naš legitimni interes (čl. 6. st. 1. t. f) GDPR-a). Statistika ne sadrži Vaše ime ni e-mail i ne služi za praćenje pojedinaca.',
      ],
    },
    {
      title: 'Kolačići',
      paragraphs: [
        'Ova stranica ne koristi kolačiće za praćenje ni oglašavanje, pa Vas zato ne pitamo za privolu za kolačiće. Statistiku posjeta mjerimo alatom Vercel Web Analytics, koji ne sprema ništa na Vaš uređaj i ne prepoznaje Vas između posjeta: posjet se razlikuje samo po privremenoj, šifriranoj oznaci koja se briše svaki dan.',
        'Vodiči za goste pamte samo odabrani jezik u Vašem pregledniku (lokalna pohrana), kako bi se vodič idući put otvorio na istom jeziku. Taj podatak ne napušta Vaš uređaj.',
      ],
    },
    {
      title: 'Kome prosljeđujemo podatke',
      paragraphs: ['Podatke ne prodajemo i ne dijelimo za oglašavanje. Koristimo ove pružatelje usluga, koji ih obrađuju samo za nas:'],
      bullets: [
        'Vercel Inc. (hosting stranice, tehnički zapisi i statistika posjeta bez kolačića)',
        'Stripe (plaćanje karticom, kad kupite uslugu)',
        'Web3Forms (dostava poruke iz obrasca na naš e-mail)',
        'Google (naš e-mail sandučić u koji poruke stižu)',
      ],
    },
    {
      title: 'Prijenos izvan EU',
      paragraphs: [
        'Neki od navedenih pružatelja nalaze se u SAD-u. Prijenos je zaštićen standardnim ugovornim klauzulama Europske komisije ili okvirom EU-SAD za privatnost podataka.',
      ],
    },
    {
      title: 'Koliko dugo čuvamo podatke',
      bullets: [
        'Podatke iz obrasca čuvamo dok Vam se ne javimo o dostupnosti Vaše lokacije, a najdulje [24 mjeseca], osim ako postanete korisnik usluge. Možete zatražiti brisanje u bilo kojem trenutku.',
        'Statistika je anonimna i čuva se u zbirnom obliku.',
      ],
    },
    {
      title: 'Vaša prava',
      paragraphs: [
        `Imate pravo na pristup svojim podacima, ispravak, brisanje, ograničenje obrade, prigovor i prenosivost podataka, te pravo povući privolu u bilo kojem trenutku. Dovoljno je pisati nam na ${company.email}.`,
        'Ako smatrate da Vašim podacima ne postupamo ispravno, možete podnijeti prigovor Agenciji za zaštitu osobnih podataka (AZOP), www.azop.hr.',
      ],
    },
    {
      title: 'Izmjene',
      paragraphs: ['Ako promijenimo ovu politiku, novu verziju objavit ćemo na ovoj stranici s novim datumom.'],
    },
  ],
}

export const terms: LegalDoc = {
  path: '/uvjeti',
  title: 'Uvjeti korištenja',
  intro: `Ovi uvjeti vrijede za korištenje stranice i usluge ${brand.name}, digitalnog vodiča za goste privatnog smještaja.`,
  sections: [
    {
      title: 'Pružatelj usluge',
      paragraphs: [`Uslugu pruža ${companyLine}. E-mail: ${company.email}.`],
    },
    {
      title: 'Što je usluga',
      paragraphs: [
        `${brand.name} je digitalni vodič za Vaše goste. Gosti ga otvaraju skeniranjem QR koda ili preko linka, u pregledniku, bez aplikacije. Vodič sadrži informacije koje nam dostavite (npr. Wi-Fi, kućni red, kontakt) i lokalne preporuke (plaže, restorani, trgovine, prijevoz).`,
      ],
    },
    {
      title: 'Cijena i plaćanje',
      bullets: [
        `Cijena je ${pricing.offer.price} ${pricing.offer.unit}, ${pricing.offer.forAll}, bez obzira na broj apartmana.`,
        'Nismo u sustavu PDV-a, pa PDV nije obračunat (čl. 90. Zakona o PDV-u). Za svaku uplatu dobivate račun. [PROVJERITI TOČAN NAVOD NA RAČUNU S KNJIGOVOĐOM]',
        'Plaća se jednokratno, karticom, preko sigurne Stripe stranice za plaćanje pri kupnji. Podatke o kartici ne vidimo i ne spremamo. Uplatu na račun (virman) možemo dogovoriti e-mailom.',
        'Uz uslugu dobivate jedan besplatan magnet za hladnjak s QR kodom po apartmanu. QR kod možete i sami ispisati.',
      ],
    },
    {
      title: 'Trajanje i obnova',
      bullets: [
        'Vodič prvo izradite i pregledate besplatno. Dok ga ne objavite, vidite ga samo Vi i QR kod ne radi.',
        'Kad kliknete "Objavi" i platite, vodič postaje dostupan gostima. Usluga traje godinu dana od dana objave.',
        'Usluga se ne obnavlja automatski i ništa ne trebate otkazivati. Prije isteka poslat ćemo Vam podsjetnik e-mailom. Ako želite nastaviti, jednostavno je kupite ponovno za iduću godinu.',
        'Ako je ne kupite ponovno, vodič se nakon isteka isključuje.',
        'Budući da vodič prije plaćanja vidite u cijelosti, uplata se nakon objave ne vraća. [PROVJERITI: pravo na odustanak potrošača]',
      ],
    },
    {
      title: 'Vaš sadržaj',
      bullets: [
        'Odgovorni ste za točnost podataka koje nam dostavite za vodič (npr. lozinka Wi-Fi mreže, kućni red, kontakt).',
        'Zadržavate prava na svoj sadržaj. Dopuštate nam da ga prikažemo u Vašem vodiču i prevedemo na jezike vodiča.',
      ],
    },
    {
      title: 'Lokalne preporuke',
      paragraphs: [
        'Lokalne informacije (radno vrijeme, cijene, vozni red trajekta i slično) pripremamo pažljivo, ali se mogu promijeniti bez najave. Služe kao pomoć gostima i ne jamčimo njihovu potpunu točnost.',
      ],
    },
    {
      title: 'Dostupnost',
      paragraphs: [
        'Trudimo se da vodič bude dostupan cijelo vrijeme, ali ne možemo jamčiti rad bez prekida, npr. zbog održavanja ili problema kod pružatelja hostinga.',
      ],
    },
    {
      title: 'Odgovornost',
      paragraphs: [
        'U granicama koje dopušta zakon, ne odgovaramo za neizravnu štetu nastalu korištenjem vodiča. [OGRANIČENJE ODGOVORNOSTI: provjeriti s pravnikom]',
      ],
    },
    {
      title: 'Izmjene uvjeta',
      paragraphs: ['Uvjete možemo izmijeniti. O bitnim izmjenama obavijestit ćemo postojeće korisnike e-mailom.'],
    },
    {
      title: 'Mjerodavno pravo',
      paragraphs: ['Na ove uvjete primjenjuje se pravo Republike Hrvatske. [NADLEŽNI SUD]'],
    },
  ],
}

export const legalDocs = [privacy, terms]
