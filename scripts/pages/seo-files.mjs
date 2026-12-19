// Crawl and discovery files written into public/ on every page build:
//   sitemap.xml  — every indexable page, with its share image and (on the home page) the five videos
//   robots.txt   — open to search and AI crawlers, pointing at the sitemap
//   llms.txt     — a plain-language map of the site for AI assistants and answer engines
//   llms-full.txt— the same, with every service, price and FAQ answer spelled out
//   .og.json     — the list of share cards scripts/render-og.mjs draws
import fs from 'node:fs';
import { company, services, pricing, products, demos, partners, faq, videos, locations, process as steps } from '../../src/data/site.mjs';
import { BUILD_DATE, ogImage, ogSlug } from './seo.mjs';

const URL = company.url;
const x = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s = '') => String(s).replace(/<[^>]+>/g, '');

export function writeSeoFiles(pages) {
  const indexable = pages.filter((p) => !p.noindex);

  /* sitemap.xml */
  const urls = indexable.map((p) => {
    const vids = p.route === '/' ? Object.values(videos).map((v) => `
    <video:video>
      <video:thumbnail_loc>${URL}${v.poster}</video:thumbnail_loc>
      <video:title>${x(v.title)} — Snyder Staffing</video:title>
      <video:description>${x(`An 8-second motion loop from Snyder Staffing: ${v.title.toLowerCase()}.`)}</video:description>
      <video:content_loc>${URL}${v.src}</video:content_loc>
      <video:duration>8</video:duration>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>`).join('') : '';
    return `  <url>
    <loc>${URL}${p.route}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <changefreq>${p.route === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${p.priority || '0.6'}</priority>
    <image:image><image:loc>${URL}${ogImage(p.route)}</image:loc><image:title>${x(plain(p.title))}</image:title></image:image>${vids}
  </url>`;
  });
  fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls.join('\n')}
</urlset>
`);

  /* robots.txt */
  const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'Meta-ExternalAgent'];
  fs.writeFileSync('public/robots.txt', `# ${company.name} — ${URL}
User-agent: *
Allow: /
Disallow: /404.html

# Search and AI answer engines are welcome to read and cite this site.
${aiBots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${URL}/sitemap.xml
`);

  /* llms.txt (https://llmstxt.org) */
  const svcLine = (s) => `- [${s.name}](${URL}/services/${s.slug}/): ${s.short}`;
  const priceLine = (p) => `- ${p.name}: ${p.prefix ? `${p.prefix.toLowerCase()} ` : ''}${p.price} ${p.period} — ${p.blurb}`;
  const head = `# ${company.name}

> ${company.name} is a staffing agency and technology company operating in the United States, United Kingdom, India, the UAE, Canada, Australia and New Zealand. It provides staffing, payroll, background checks, co-recruitment, resume and interview support, and builds AI agents, CRM systems, SaaS platforms, MVPs and websites — as one connected service. Tagline: "From Talent to Technology."

- Website: ${URL}
- Email: ${company.email} (all enquiries and pricing; replies within one business day)
- Phone and WhatsApp: ${company.phones.map((p) => `${p.display} (${p.region})`).join(', ')}
- Address: ${company.address.street}, ${company.address.city}, ${company.address.region} ${company.address.postal}, USA
- LinkedIn: ${company.linkedin}
- Careers and open jobs: ${URL}/careers/
- Hours: Monday–Friday, 9:00 AM – 6:00 PM Eastern
- Locations: ${locations.map((l) => l.country).join(', ')}
- Job seekers: open roles via the micro1 partnership at ${partners.find((p) => p.jobsUrl).jobsUrl}
`;
  const pricingBlock = `## Pricing

${pricing.map(priceLine).join('\n')}
- Staffing, payroll, background checks and custom builds are quoted per engagement by email.
- Full pricing: ${URL}/pricing/
`;
  fs.writeFileSync('public/llms.txt', `${head}
## Services

${services.map(svcLine).join('\n')}

${pricingBlock}
## Products

${products.map((p) => `- [${p.name}](${p.url}): ${p.text}`).join('\n')}

## Live demos

${demos.map((d) => `- [${d.name}](${URL}/demos/${d.slug}/): ${d.text}`).join('\n')}

## Partnerships

${partners.map((p) => `- [${p.name} × Snyder Staffing](${URL}/partners/${p.slug}/): ${p.kicker}`).join('\n')}

## Company

- [About](${URL}/about/)
- [Process](${URL}/process/): ${steps.map((s) => s.title).join(' → ')}
- [Work](${URL}/work/)
- [Contact](${URL}/contact/)

## Optional

- [Full details for AI assistants](${URL}/llms-full.txt)
- [Sitemap](${URL}/sitemap.xml)
`);

  fs.writeFileSync('public/llms-full.txt', `${head}
${services.map((s) => {
    const plan = pricing.find((p) => p.service === s.slug);
    return `## ${s.name}

URL: ${URL}/services/${s.slug}/
${s.short}

What it includes:
${s.deliverables.map((d) => `- ${d}`).join('\n')}

Outcomes:
${s.outcomes.map((o) => `- ${o}`).join('\n')}
${plan ? `\nPrice: ${plan.prefix ? `${plan.prefix.toLowerCase()} ` : ''}${plan.price} ${plan.period}\n` : '\nPrice: quoted per engagement — email ' + company.email + '\n'}`;
  }).join('\n')}
${pricingBlock}
## Frequently asked questions

${faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`);

  /* share-card manifest for scripts/render-og.mjs */
  fs.writeFileSync('.og.json', JSON.stringify(pages.map((p) => ({ slug: ogSlug(p.route), route: p.route, kicker: p.kicker, title: plain(p.title), description: p.description })), null, 2));
}
