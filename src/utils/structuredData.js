import { cafe, seo } from '../data/cafeData.js'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** cafe.openingHours as Schema.org specifications. Only 'Daily' is mapped. */
function openingHours() {
  return cafe.openingHours.map(({ days, opens, closes }) => {
    if (days !== 'Daily') {
      throw new Error(
        `structured data: opening hours "${days}" are not mapped — update utils/structuredData.js`,
      )
    }
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS, opens, closes }
  })
}

// The cafe's own photographs, as shown in The Cafe section (sections/ThePlace).
const PHOTOS = [
  '/images/cafe/place/open-air.webp',
  '/images/cafe/place/take-your-time.webp',
  '/images/cafe/place/night-web.webp',
  '/images/cafe/place/good-food.webp',
]

/**
 * The cafe as Schema.org structured data (JSON-LD), for the homepage only —
 * the page that shows the address, hours and phone. Every value comes from
 * data/cafeData.js or the site's own pages and photographs; nothing is added
 * that the cafe has not confirmed (no coordinates, ratings, reviews, prices
 * or social profiles). `servesCuisine` repeats the approved homepage
 * description ("South Indian favourites").
 *
 * `url` is added once seo.siteUrl (the production domain) is set; until
 * then it is left out rather than pointing anywhere provisional. The same
 * goes for a WebSite entry, which needs that URL to mean anything.
 *
 * Written into the built index.html by vite.config.js (pageHeads).
 */
export function cafeStructuredData() {
  const { location, phone } = cafe
  const business = {
    '@type': 'CafeOrCoffeeShop',
    name: location.placeName,
    address: {
      '@type': 'PostalAddress',
      streetAddress: [location.addressLine1, location.addressLine2].filter(Boolean).join(', '),
      addressLocality: location.city,
      addressRegion: location.region,
      postalCode: location.postalCode,
      addressCountry: location.countryCode,
    },
    telephone: phone.href.replace(/^tel:/, ''),
    openingHoursSpecification: openingHours(),
  }

  if (!seo.siteUrl) return { '@context': 'https://schema.org', ...business }

  const site = new URL('/', seo.siteUrl).href
  const absolute = (path) => new URL(path, seo.siteUrl).href
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...business,
        '@id': `${site}#cafe`,
        alternateName: cafe.name, // the wordmark on the site: "Garden Cafe"
        url: site,
        logo: absolute('/favicon-512.png'),
        image: PHOTOS.map(absolute),
        hasMenu: absolute(cafe.links.fullMenu),
        servesCuisine: 'South Indian',
      },
      { '@type': 'WebSite', '@id': `${site}#website`, name: seo.siteName, url: site },
    ],
  }
}
