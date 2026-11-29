import { APP, DEFAULT_CURRENCY, SITE_ORIGIN, SOCIAL_LINKS } from '@/app/constants'
import { BLOG_ARTICLES, FAQS } from '@/app/constants/db'
import { PLAN_CODES, STARTER_PRICE } from '@/app/constants/plan'

const SCHEMA_CONTEXT = 'https://schema.org'
const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`
const APPLICATION_CATEGORY = 'BusinessApplication'
const OPERATING_SYSTEM = 'Web'

type BlogArticle = (typeof BLOG_ARTICLES)[number]

function absoluteUrl(path: string) {
    return `${SITE_ORIGIN}${path === '/' ? '' : path}`
}

// Format with local getters so "July 5, 2025" stays 2025-07-05 regardless of build-machine timezone.
function toIsoDate(date: string) {
    const d = new Date(date)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function buildOrganizationSchema() {
    return {
        '@context': SCHEMA_CONTEXT,
        '@type': 'Organization',
        '@id': ORGANIZATION_ID,
        name: APP.BRAND,
        url: SITE_ORIGIN,
        logo: absoluteUrl(APP.LOGO_PATH),
        sameAs: [SOCIAL_LINKS.FACEBOOK, SOCIAL_LINKS.YOUTUBE],
    }
}

export function buildWebsiteSchema() {
    return {
        '@context': SCHEMA_CONTEXT,
        '@type': 'WebSite',
        name: APP.BRAND,
        url: SITE_ORIGIN,
        description: APP.DESCRIPTION,
        publisher: { '@id': ORGANIZATION_ID },
    }
}

export function buildSoftwareApplicationSchema() {
    return {
        '@context': SCHEMA_CONTEXT,
        '@type': 'SoftwareApplication',
        name: APP.BRAND,
        url: SITE_ORIGIN,
        description: APP.DESCRIPTION,
        applicationCategory: APPLICATION_CATEGORY,
        operatingSystem: OPERATING_SYSTEM,
        publisher: { '@id': ORGANIZATION_ID },
        offers: [
            {
                '@type': 'Offer',
                name: PLAN_CODES.FREE,
                price: 0,
                priceCurrency: DEFAULT_CURRENCY,
            },
            {
                '@type': 'Offer',
                name: PLAN_CODES.STARTER,
                price: STARTER_PRICE.monthly,
                priceCurrency: DEFAULT_CURRENCY,
            },
        ],
    }
}

export function buildFaqSchema() {
    return {
        '@context': SCHEMA_CONTEXT,
        '@type': 'FAQPage',
        mainEntity: FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
    }
}

export function buildBlogPostingSchema(article: BlogArticle) {
    const url = absoluteUrl(`/blog/${article.slug}`)
    const published = toIsoDate(article.date)
    return {
        '@context': SCHEMA_CONTEXT,
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.excerpt,
        url,
        mainEntityOfPage: url,
        image: absoluteUrl(article.image),
        datePublished: published,
        dateModified: published,
        keywords: article.tags.join(', '),
        author: { '@type': 'Organization', name: article.author, url: SITE_ORIGIN },
        publisher: { '@id': ORGANIZATION_ID },
    }
}
