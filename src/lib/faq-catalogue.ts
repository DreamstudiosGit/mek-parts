import type { Faq } from './content/schema'
import { getCountries } from './content/load'

/**
 * The full buyer FAQ on /faq/, grouped by intent. Every answer uses only statements from docs/research-brief.md §1,
 * how the website and quote form actually work, or general, verifiable trade knowledge (Incoterms, part numbering).
 * Answers marked `assumed: true` are reasoned assumptions (no binding numbers or deadlines) that the owner still has to
 * confirm or edit — listed in docs/faq-annahmen.md.
 */
export type FaqLink = { href: string; label: string }
export type FaqItem = Faq & { link?: FaqLink; assumed?: true }
export type FaqGroup = { id: string; title: string; intro: string; items: FaqItem[] }

const G = {
  serial: { href: '/guides/find-cat-serial-number-prefix/', label: 'Guide: find the Cat serial number prefix' },
  numbers: { href: '/guides/how-to-read-cat-part-numbers/', label: 'Guide: how to read Cat part numbers' },
  genuine: { href: '/guides/genuine-vs-oem-vs-aftermarket-cat-parts/', label: 'Guide: genuine vs OEM vs aftermarket' },
  sourcing: { href: '/guides/how-independent-sourcing-works/', label: 'Guide: how independent sourcing works' },
  reman: { href: '/guides/new-reman-or-rebuilt-cat-engine/', label: 'Guide: new, reman or rebuilt Cat engine' },
  shipping: { href: '/guides/shipping-heavy-equipment-parts-internationally/', label: 'Guide: shipping parts internationally' },
  quote: { href: '/request-a-quote/', label: 'Request a quote' },
  regions: { href: '/regions/', label: 'All country pages' },
}

export function faqCatalogue(): FaqGroup[] {
  const countries = getCountries().length
  return [
    {
      id: 'identification',
      title: 'Finding and identifying Cat parts',
      intro: 'How to get the right genuine Cat part — with or without a part number.',
      items: [
        {
          q: 'Where can I buy genuine Caterpillar parts outside the dealer network?',
          a: 'MEK Parts is an independent supplier of genuine Cat parts, engines and components and is not part of the Cat dealer network. It sources the parts through an international sourcing network and quotes them at a discount to dealer list prices. Requests are made via the quote form, WhatsApp or e-mail.',
          link: G.sourcing,
        },
        {
          q: 'Can I order Cat parts without a part number?',
          a: 'Yes. Choose “Help identifying parts” in the quote form and send the machine or engine model with its serial number prefix or full PIN, a description of the part and, if possible, a photo. The quote then states the Cat part number being offered.',
          link: G.quote,
        },
        {
          q: 'Can Cat parts be identified from the machine serial number?',
          a: 'Yes. Caterpillar parts lists are organised by serial number prefix, so the prefix (the first characters of the PIN or engine serial number) narrows the correct part for that machine or engine. Send it with every request where possible.',
          link: G.serial,
        },
        {
          q: 'Can I send a photo of the defective part?',
          a: 'Yes. Photos of the part, its label or the machine product identification plate can be uploaded in the quote form (JPG, PNG, WebP or HEIC) or sent by WhatsApp. A part number or serial number prefix still gives the most reliable identification.',
        },
        {
          q: 'Where do I find the serial number of my Cat machine?',
          a: 'Cat machines carry a product identification plate with the PIN; engines have their own serial number plate on the engine block. The first characters form the serial number prefix used for parts identification.',
          link: G.serial,
        },
        {
          q: 'What information is needed for a parts request?',
          a: 'Ideally the Cat part numbers and quantities. Without part numbers: the machine or engine model, the serial number prefix or full PIN, a description or photo of the part, and the delivery country. Parts lists can be uploaded as Excel, CSV or PDF.',
          link: G.quote,
        },
        {
          q: 'What if my Cat part number no longer exists?',
          a: 'Caterpillar replaces part numbers over time, and an old number is usually superseded by a new one. Send the number you have, ideally with the serial number prefix; the quote states the part number actually being supplied.',
          link: G.numbers,
        },
        {
          q: 'Can parts be sourced for older Caterpillar machines?',
          a: 'Yes, requests for older and legacy Cat machines and engines are welcome. Availability of genuine parts for discontinued models differs from part to part, so it is confirmed per item in the quote.',
        },
        {
          q: 'Where can I get hard-to-find Caterpillar parts?',
          a: 'Send the request to MEK Parts with the part number or the machine details. Because MEK Parts sources through an international network rather than a single dealer territory, it can check sources beyond one local dealer; whether a part is available is stated in the quote.',
        },
      ],
    },
    {
      id: 'genuine',
      title: 'Genuine, Reman and alternatives',
      intro: 'What MEK Parts supplies — and what it does not.',
      items: [
        {
          q: 'Are the parts genuine Cat parts?',
          a: 'Yes. MEK Parts supplies genuine Cat parts, engines and components only. It does not offer will-fit or aftermarket replacements.',
        },
        {
          q: 'What is the difference between genuine, OEM and aftermarket Cat parts?',
          a: 'Genuine Cat parts are sold under the Cat brand and Cat part number. “OEM” is often used for parts made by a supplier that also produces for Caterpillar but sold under another name, and aftermarket parts are made by third parties to fit Cat machines. MEK Parts supplies genuine Cat parts only.',
          link: G.genuine,
        },
        {
          q: 'Are there cheaper alternatives to new genuine Cat parts?',
          a: 'Within genuine Cat parts there are two ways to save: sourcing below dealer list price, which is what MEK Parts does, and Cat Reman parts, which are remanufactured by Caterpillar. MEK Parts does not offer aftermarket copies as an alternative.',
          link: G.reman,
        },
        {
          q: 'Are remanufactured Caterpillar parts available?',
          a: 'Yes. Cat Reman engines and components are remanufactured by Caterpillar and sold under their own Cat part numbers. Mention in the request if Cat Reman is acceptable.',
          link: G.reman,
        },
        {
          q: 'When is a genuine Cat part the right choice?',
          a: 'Genuine Cat parts are made to the specification Caterpillar defines for the machine and are identified by the Cat part number for the serial number range. That matters most for engine, fuel system, hydraulic and drivetrain parts, where fit and tolerances decide service life.',
          link: G.genuine,
        },
        {
          q: 'How is compatibility of a part checked?',
          a: 'Through the Cat part number and the serial number prefix of the machine or engine: Caterpillar parts information assigns parts to serial number ranges. Sending the prefix or full PIN lets the correct, current part number be confirmed in the quote.',
          link: G.serial,
        },
        {
          q: 'Can different parts manufacturers be compared?',
          a: 'No. MEK Parts deals only in Caterpillar products and supplies genuine Cat parts, so it does not compare or offer parts from other manufacturers.',
        },
      ],
    },
    {
      id: 'price',
      title: 'Price, quotes and urgent requests',
      intro: 'How pricing works and what happens with urgent requests.',
      items: [
        {
          q: 'How can I save money on Caterpillar parts?',
          a: 'MEK Parts quotes genuine Cat parts at a discount to dealer list prices, sourced through an international network. Asking for whole parts lists at once and accepting Cat Reman where suitable can also help. Each quote can be compared with a local dealer quotation.',
        },
        {
          q: 'Why are prices given per request and not in a web shop?',
          a: 'Prices and availability of sourced parts change and depend on quantity, destination and shipping mode. MEK Parts therefore confirms price, availability, lead time, shipping mode and Incoterm in an individual quote.',
        },
        {
          q: 'Is a request free and without obligation?',
          a: 'Yes. A quote is free of charge and without obligation to buy. An order is placed only when the quote is confirmed, on the terms stated in the quote.',
        },
        {
          q: 'Can several parts be requested together?',
          a: 'Yes. Upload an Excel, CSV or PDF list in the quote form, paste the part numbers, or send the list by e-mail. Each line is quoted with its own price and availability.',
          link: G.quote,
        },
        {
          q: 'Are there volume discounts for larger orders?',
          a: 'Prices are calculated per quote. Quantities and complete parts lists are taken into account in the pricing, so it pays to request all required parts together.',
          assumed: true,
        },
        {
          q: 'Where can I get urgently needed Cat parts?',
          a: 'Send the request with the urgency “Machine down” in the quote form or by WhatsApp. The quote then states availability, lead time and the fastest available shipping mode for the destination.',
          link: G.quote,
        },
        {
          q: 'How fast can Caterpillar parts be delivered?',
          a: 'Lead time depends on where the part is sourced, the shipping mode and the destination, so it is stated in each quote rather than promised in advance.',
        },
        {
          q: 'Is express delivery possible?',
          a: 'Yes, for urgent requests express options such as air freight or courier can be quoted, depending on the part, its size and the destination. Mark the request as “Machine down” to get the fastest available option.',
          assumed: true,
        },
      ],
    },
    {
      id: 'international',
      title: 'International delivery',
      intro: 'Countries, Incoterms, customs and sanctions.',
      items: [
        {
          q: 'Who supplies Caterpillar parts internationally?',
          a: `MEK Parts, based in Madeira, Portugal, handles requests for genuine Cat parts from customers worldwide. The website has country pages for ${countries} countries with their industries and main ports and airports.`,
          link: G.regions,
        },
        {
          q: 'Can I import Cat parts from Europe?',
          a: 'Yes. MEK Parts is an EU company in Madeira, Portugal, and quotes delivery under the Incoterm agreed in each quote. Import duties and customs formalities in the destination country depend on that Incoterm and on local law.',
          link: G.shipping,
        },
        {
          q: 'Does MEK Parts deliver to Africa, Asia and South America?',
          a: 'Yes, requests from all regions are handled, subject to EU sanctions and export-control law. Shipping mode, Incoterm and lead time are confirmed in the quote.',
          link: G.regions,
        },
        {
          q: 'Which countries can MEK Parts not deliver to?',
          a: 'MEK Parts complies with EU sanctions and export-control law and does not supply countries or end users subject to EU export bans, such as Russia, Belarus, North Korea and Iran. If a destination or end use is restricted, MEK Parts says so instead of quoting.',
        },
        {
          q: 'How does international parts sourcing work?',
          a: 'Send the request, MEK Parts identifies the genuine Cat parts and sources them through its international network, a written quote states price, availability, lead time, shipping mode and Incoterm, and after confirmation the parts are shipped as stated in the quote.',
          link: G.sourcing,
        },
        {
          q: 'Who pays customs duties and import taxes?',
          a: 'That follows from the Incoterm in the quote. Under terms such as EXW, FCA or DAP the buyer handles import clearance and duties in the destination country; under DDP the seller does. The agreed term is named in the quote.',
          link: G.shipping,
        },
        {
          q: 'Can parts be delivered directly to a site or mine?',
          a: 'A delivery address can be named in the request. Whether delivery to that place is possible, and under which Incoterm, is confirmed in the quote.',
        },
        {
          q: 'Which payment methods are possible for international orders?',
          a: 'Payment is usually made by international bank transfer. The payment terms that apply to an order are stated in the quote.',
          assumed: true,
        },
        {
          q: 'In which languages can parts be requested?',
          a: 'Requests can be sent in English and German. Part numbers and photos are understood in any language, so a short request with the numbers is always enough.',
          assumed: true,
        },
        {
          q: 'Does MEK Global ship to the UAE?',
          a: 'According to MEK Global, the group runs regular weekly air-freight shipments from Europe to the UAE.',
        },
      ],
    },
    {
      id: 'business',
      title: 'Businesses and contact',
      intro: 'For mining companies, contractors, workshops and fleet operators.',
      items: [
        {
          q: 'Can mining companies source parts on a regular basis?',
          a: 'Yes. Mines, contractors and fleet operators can send recurring requests or complete parts lists for planned maintenance. For regular demand, a standing arrangement can be agreed individually.',
          assumed: true,
        },
        {
          q: 'Does MEK Parts supply equipment dealers and workshops?',
          a: 'Yes. Workshops, rental companies and equipment traders can request genuine Cat parts in the same way as end users, by part number or machine details.',
          assumed: true,
        },
        {
          q: 'Is a long-term cooperation for machine fleets possible?',
          a: 'Yes. For fleets with recurring parts demand, MEK Parts can agree on a fixed way of working, for example regular lists for planned services. The details are agreed individually.',
          assumed: true,
        },
        {
          q: 'Are there individual sourcing solutions for construction companies?',
          a: 'Yes. Construction companies can send parts lists per project or per machine, and quotes can be grouped so that deliveries match their maintenance planning.',
          assumed: true,
        },
        {
          q: 'Can large parts lists be handled?',
          a: 'Yes. Parts lists can be uploaded in the quote form (up to five files, for example Excel, CSV or PDF) or sent by e-mail, and each line is quoted individually.',
          link: G.quote,
        },
        {
          q: 'Can I request Caterpillar parts via WhatsApp?',
          a: 'Yes. Send part numbers, photos of the part or of the identification plate, and the delivery country by WhatsApp. Requests are also possible via the quote form or e-mail.',
        },
        {
          q: 'How does individual parts research work?',
          a: 'MEK Parts identifies the requested parts from the part numbers or machine details provided, sources genuine Cat parts through its international network and confirms everything in a written quote.',
          link: G.sourcing,
        },
        {
          q: 'What warranty applies to the parts?',
          a: 'MEK Parts supplies genuine Cat parts only. The warranty terms that apply to an order are stated in the quote and the order confirmation.',
          assumed: true,
        },
        {
          q: 'What happens if a delivered part does not fit?',
          a: 'Contact MEK Parts with the order details and photos of the part and its label; a solution is agreed case by case. Sending the serial number prefix with the request is the best way to avoid a wrong part.',
          assumed: true,
        },
        {
          q: 'Is MEK Parts an independent Caterpillar parts supplier?',
          a: 'Yes. MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. It is part of MEK Global LLC and is based in Madeira, Portugal.',
        },
      ],
    },
  ]
}
