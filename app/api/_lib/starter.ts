/**
 * The first draft of a new owner's guide: enough to render a sensible preview
 * straight away. Same shape as a bundled property file (see
 * src/data/properties/sonia.ts for the placeholder conventions). Every guest-
 * facing text is filled in all 9 languages so nothing shows in the wrong one.
 */

const L = (en: string, hr: string, de: string, it: string, sl: string, pl: string, cs: string, hu: string, sk: string) => ({
  en, hr, de, it, sl, pl, cs, hu, sk,
})

const TBC = L(
  'To be confirmed with the host.',
  'Provjerite s domaćinom.',
  'Bitte beim Gastgeber erfragen.',
  'Da confermare con l’host.',
  'Preverite pri gostitelju.',
  'Do potwierdzenia u gospodarza.',
  'Ověřte u hostitele.',
  'Kérjük, egyeztessen a szállásadóval.',
  'Overte si u hostiteľa.',
)

export function starterProperty(input: { name: string; island: string; hostName: string; hostEmail: string }) {
  return {
    island: input.island,
    property: {
      name: input.name,
      tagline: L(
        'Welcome! Everything you need for your stay, in one place.',
        'Dobro došli! Sve što vam treba za boravak, na jednom mjestu.',
        'Willkommen! Alles für Ihren Aufenthalt an einem Ort.',
        'Benvenuti! Tutto ciò che serve per il soggiorno, in un unico posto.',
        'Dobrodošli! Vse, kar potrebujete za bivanje, na enem mestu.',
        'Witamy! Wszystko, czego potrzebujesz na pobyt, w jednym miejscu.',
        'Vítejte! Vše pro váš pobyt na jednom místě.',
        'Üdvözöljük! Minden, ami a tartózkodáshoz kell, egy helyen.',
        'Vitajte! Všetko pre váš pobyt na jednom mieste.',
      ),
    },
    host: { name: input.hostName, phone: '', whatsapp: '', email: input.hostEmail },
    apartmentInfo: {
      wifi: { network: '', password: '' },
      checkIn: '15:00',
      checkOut: '10:00',
      trash: TBC,
      ac: TBC,
      houseRules: [],
    },
    apartments: [
      {
        id: 'a1',
        name: 'Apartman 1',
        capacity: 4,
        bedrooms: 1,
        amenities: ['wifi', 'ac', 'kitchen'],
        description: L('', '', '', '', '', '', '', '', ''),
        prices: [],
        cleaningFee: 0,
        gradient: 'from-sea-400 to-sea-600',
      },
    ],
  }
}
