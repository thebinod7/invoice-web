import { MAX_FILE_SIZE_PRO } from '.'
import {
    INVOICE_EMAIL_LIMIT_PERIOD,
    STARTER_CLIENT_LIMIT,
    STARTER_EMAIL_LIMIT,
    STARTER_PRICE,
} from './plan'

export const CATEGORIES = ['All', 'Insights', 'Guide'];

export const BLOG_ARTICLES = [
  {
    id: 1,
    title: 'Free Invoice Generator Tool for Professional Invoices Generation',
    excerpt:
      'Use our free invoice generator tool to create professional invoices quickly and easily, without any cost.',
    author: 'Invomaker',
    date: 'July 3, 2025',
    category: 'Insights',
    readTime: '4 min read',
    image: '/images/logo.png',
    slug: 'free-invoice-generator-tool',
    tags: ['Invoice', 'Generator', 'Templates'],
  },
  {
    id: 2,
    title:
      'Top Mistakes to Avoid When Creating Invoices (and How a Free Generator Helps)',
    excerpt:
      'Many freelancers and small business owners make simple invoice mistakes that lead to late payments and unhappy clients. Learn the top invoicing mistakes to avoid and discover how a free invoice generator can help you create professional, error-free invoices quickly and easily.',
    author: 'Invomaker',
    date: 'July 5, 2025',
    category: 'Insights',
    readTime: '5 min read',
    image: '/images/logo.png',
    slug: 'mistakes-to-avoid-when-creating-invoice',
    tags: ['Freelancers', 'Free', 'Tool', 'Startup', 'Business'],
  },
  {
    id: 3,
    title:
      'How to Create a Professional Invoice in 5 Minutes (No Design Skills Needed)',
    excerpt:
      'Learn how to create a professional invoice in just 5 minutes with a free online invoice generator — no design skills needed! Get paid faster with easy, error-free invoices.',
    author: 'Invomaker',
    date: 'July 5, 2025',
    category: 'Guide',
    readTime: '5 min read',
    image: '/images/logo.png',
    slug: 'how-to-create-professional-invoice',
    tags: ['Business', 'Invoice', 'Online'],
  },
  {
    id: 4,
    title:
      'How to Create Invoice for International Clients (USA, CANADA and more). Brief PDF Guide',
    excerpt:
      'Learn how to create a professional PDF invoice for international clients (USA, Canada and more). Step-by-step guide + free invoice generator to get paid faster worldwide.',
    author: 'Invomaker',
    date: 'Sep 07, 2025',
    category: 'Guide',
    readTime: '7 min read',
    image: '/images/logo.png',
    slug: 'create-invoice-for-international-clients-pdf-guide',
    tags: ['International', 'Invoice', 'PDF'],
  },
  {
    id: 5,
    title:
      'How to Create an Invoice for Freelancers (Step-by-Step Guide + Free Templates)',
    excerpt:
      'Learn how to create an invoice for freelancers (step-by-step guide + free templates). Get paid faster with easy, error-free invoices.',
    author: 'Invomaker',
    date: 'Nov 23, 2025',
    category: 'Guide',
    readTime: '7 min read',
    image: '/images/logo.png',
    slug: 'how-to-create-invoice-for-freelancers',
    tags: ['Freelancers', 'Invoice', 'Templates'],
  },
];

export const FAQS = [
    {
        question: 'Is Invomaker free to use?',
        answer: `Yes. You can create, customize, and download professional invoices for free. The paid Starter plan ($${STARTER_PRICE.monthly} a month) adds client management, reminder emails, an ad-free experience, and up to ${STARTER_EMAIL_LIMIT} invoice emails per ${INVOICE_EMAIL_LIMIT_PERIOD}.`,
    },
    {
        question: 'Do I need to create an account to use Invomaker?',
        answer: 'No account is required to use our free invoice generator. You can start creating professional invoices immediately. Creating a free account gives you a dashboard with your invoice history, and you can upgrade to Starter to save clients.',
    },
    {
        question: 'What features are included in the free version?',
        answer: 'The free version includes full access to our invoice generator with customizable templates, tax calculations, multiple currency support, discount options, and the ability to download your invoices as PDF. You can create unlimited invoices without any watermarks.',
    },
    {
        question: 'What are the benefits of the Starter plan?',
        answer: `Starter includes everything in Free, plus up to ${STARTER_EMAIL_LIMIT} invoice emails per ${INVOICE_EMAIL_LIMIT_PERIOD}, up to ${STARTER_CLIENT_LIMIT} saved clients, personalized email messages, reminder emails, unlimited edits and downloads, logo uploads up to ${MAX_FILE_SIZE_PRO}MB, and no ads.`,
    },
    {
        question: 'What currencies are supported?',
        answer: 'We support all major currencies including USD, EUR, GBP, JPY, and many others from around the world. You can select your preferred currency from the dropdown when creating your invoice.',
    },
    {
        question: 'Does the invoice generator include tax calculation?',
        answer: 'Yes, our invoice generator includes automatic tax calculation functionality. You can easily add different tax rates to your invoices, and the system will automatically calculate the tax amounts and update totals in real-time.',
    },
]
