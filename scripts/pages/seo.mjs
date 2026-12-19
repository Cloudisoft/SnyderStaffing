// Search, social and answer-engine metadata: <head> tags, Open Graph / Twitter cards and
// schema.org JSON-LD. Everything is generated from src/data/site.mjs so it never drifts from the page.
import { company, services, faq, pricing, products, videos, locations } from '../../src/data/site.mjs';

const URL = company.url;
const abs = (p) => (p.startsWith('http') ? p : `${URL}${p}`);
const escAttr = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const BUILD_DATE = new Date().toISOString().slice(0, 10);

/** The share image for a route: one 1200×630 card per page, rendered by scripts/render-og.mjs. */
export const ogSlug = (route) => (route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home');
export const ogImage = (route) => `/og/${ogSlug(route)}.jpg`;

const ORG_ID = `${URL}/#organization`;
const SITE_ID = `${URL}/#website`;

export const organization = () => ({
  '@type': ['Organization', 'EmploymentAgency'],
  '@id': ORG_ID,
  name: company.name,
  url: `${URL}/`,
  logo: { '@type': 'ImageObject', url: abs('/brand/icon-512.png'), width: 512, height: 512 },
  image: abs('/brand/snyder-logo-1080p.png'),
  slogan: 'From Talent to Technology',
  description: 'Snyder Staffing is a staffing agency and technology company. It provides staffing, payroll, background checks, co-recruitment and interview support, and builds AI agents, CRM systems, SaaS platforms, MVPs and websites.',
  email: company.email,
  telephone: company.phoneHref.replace('tel:', ''),
  areaServed: locations.map((l) => ({ '@type': 'Country', name: l.country })),
  knowsAbout: services.map((s) => s.name),
  address: { '@type': 'PostalAddress', streetAddress: company.address.street, addressLocality: company.address.city, addressRegion: company.address.region, postalCode: company.address.postal, addressCountry: company.address.country },
  contactPoint: company.phones.map((p, i) => ({
    '@type': 'ContactPoint', contactType: i === 0 ? 'sales' : 'customer support', email: company.email, telephone: p.tel,
    areaServed: i === 0 ? locations.filter((l) => l.code !== 'in').map((l) => l.code.toUpperCase()) : ['IN'], availableLanguage: ['English'],
    contactOption: [], description: `Calls and WhatsApp (${p.region})`,
    hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' },
  })).map(({ contactOption, ...c }) => c),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' }],
  priceRange: '$69 – $1,999+',
  hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Snyder Staffing services',
    itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: abs(`/services/${s.slug}/`) } })),
  },
  ...(company.linkedin && !/^https:\/\/(www\.)?linkedin\.com\/?$/.test(company.linkedin) ? { sameAs: [company.linkedin] } : {}),
});

export const website = () => ({
  '@type': 'WebSite', '@id': SITE_ID, url: `${URL}/`, name: company.name, inLanguage: 'en-US', publisher: { '@id': ORG_ID },
  description: 'Staffing, payroll and background checks alongside AI agents, CRM, SaaS, MVPs and websites — from one team.',
});

export const breadcrumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

export const faqPage = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const priceNumber = (p) => Number(p.price.replace(/[^0-9.]/g, ''));
export const offerFor = (p, url) => ({
  '@type': 'Offer', url: abs(url), priceCurrency: 'USD', price: priceNumber(p), availability: 'https://schema.org/InStock', seller: { '@id': ORG_ID },
  ...(p.period === 'per year' ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: priceNumber(p), priceCurrency: 'USD', unitCode: 'ANN', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'ANN' } } } : {}),
  ...(p.prefix === 'From' ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: priceNumber(p), priceCurrency: 'USD' } } : {}),
});

export const serviceSchema = (s, plan) => ({
  '@type': 'Service', '@id': `${URL}/services/${s.slug}/#service`, name: s.name, serviceType: s.name, description: s.short,
  url: abs(`/services/${s.slug}/`), provider: { '@id': ORG_ID }, areaServed: locations.map((l) => ({ '@type': 'Country', name: l.country })),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: `${s.name} deliverables`, itemListElement: s.deliverables.map((d) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: d } })) },
  ...(plan ? { offers: offerFor(plan, `/services/${s.slug}/`) } : {}),
});

export const pricingSchema = () => pricing.map((p) => ({
  '@type': 'Product', '@id': `${URL}/pricing/#${p.slug}`, name: p.slug === 'crm' ? 'SnyderCRM' : `${p.name} by Snyder Staffing`,
  description: p.blurb, brand: { '@type': 'Brand', name: company.name }, image: abs(ogImage('/pricing/')),
  offers: offerFor(p, '/pricing/'),
}));

export const productSchemas = () => products.map((p) => ({
  '@type': 'SoftwareApplication', name: p.name, applicationCategory: 'BusinessApplication', operatingSystem: 'Web',
  description: p.text, url: p.url, image: abs(p.image), publisher: { '@id': ORG_ID },
  ...(p.slug === 'snydercrm' ? { offers: offerFor(pricing.find((x) => x.slug === 'crm'), '/pricing/') } : {}),
}));

export const videoSchemas = (keys = Object.keys(videos)) => keys.map((k) => ({
  '@type': 'VideoObject', name: `${videos[k].title} — Snyder Staffing`,
  description: `An 8-second motion loop from Snyder Staffing: ${videos[k].title.toLowerCase()}.`,
  thumbnailUrl: abs(videos[k].poster), contentUrl: abs(videos[k].src), uploadDate: '2026-12-19', duration: 'PT8S',
  publisher: { '@id': ORG_ID },
}));

export const webPage = ({ route, title, description, type = 'WebPage' }) => ({
  '@type': type, '@id': `${abs(route)}#webpage`, url: abs(route), name: title, description,
  isPartOf: { '@id': SITE_ID }, about: { '@id': ORG_ID }, inLanguage: 'en-US',
  primaryImageOfPage: { '@type': 'ImageObject', url: abs(ogImage(route)), width: 1200, height: 630 },
  dateModified: BUILD_DATE,
});

/** Every <head> tag for search and sharing. */
export function seoHead({ route, fullTitle, description, image, imageAlt, ogType = 'website', noindex = false, graph = [] }) {
  const url = abs(route);
  const img = abs(image || ogImage(route));
  const ld = { '@context': 'https://schema.org', '@graph': [organization(), website(), ...graph] };
  return `<title>${escAttr(fullTitle)}</title>
<meta name="description" content="${escAttr(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
${noindex ? '' : `<link rel="canonical" href="${url}">\n`}<meta name="author" content="${company.name}">
<meta name="application-name" content="${company.name}">
<meta property="og:site_name" content="${company.name}">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${escAttr(fullTitle)}">
<meta property="og:description" content="${escAttr(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:secure_url" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escAttr(imageAlt || fullTitle)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escAttr(fullTitle)}">
<meta name="twitter:description" content="${escAttr(description)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${escAttr(imageAlt || fullTitle)}">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<link rel="alternate" type="text/plain" title="LLM summary" href="/llms.txt">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}
