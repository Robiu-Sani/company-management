import { mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import mongoose from 'mongoose';

nextEnv.loadEnvConfig(process.cwd());
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error('MONGODB_URI must be set before seeding.');

const designs = [
  {
    slug: 'northstar-studio',
    name: 'Northstar Studio',
    category: 'Creative Agency',
    accent: '#4f46e5',
    soft: '#eef2ff',
    eyebrow: 'Independent creative studio',
    headline: 'Make your next big idea impossible to miss.',
    detail: 'Brand strategy, thoughtful design, and digital experiences built to move businesses forward.',
    tags: ['agency', 'portfolio', 'creative', 'responsive'],
    description: `# Northstar Studio\n\nA polished home for an independent creative agency. The opening section introduces the studio with a clear point of view, an inviting project inquiry, and space to feature recent work.\n\n## What is included\n\n- A responsive landing page with a focused introduction and prominent project inquiry\n- Project cards for case studies, with room to explain the goal, process, and result\n- Service descriptions, studio principles, and a short team introduction\n- Accessible navigation, clear typography, and a contact section for new clients\n\nUse the sections as a starting point and replace the sample copy and project details with your own.`
  },
  {
    slug: 'harvest-and-hearth',
    name: 'Harvest & Hearth',
    category: 'Food & Hospitality',
    accent: '#b45309',
    soft: '#ffedd5',
    eyebrow: 'A neighborhood kitchen',
    headline: 'Good food, gathered around one table.',
    detail: 'Seasonal ingredients, generous plates, and a warm welcome from lunch through supper.',
    tags: ['restaurant', 'food', 'hospitality', 'booking'],
    description: `# Harvest & Hearth\n\nA welcoming restaurant concept for a neighborhood kitchen, café, or farm-to-table dining room. The layout puts the food, atmosphere, and practical visit details in easy reach.\n\n## What is included\n\n- A warm introduction with a clear table reservation action\n- Sections for the seasonal menu, sourcing approach, and dining experience\n- Opening hours, location details, and contact information\n- Flexible space for food photography, events, and customer questions\n\nReplace the sample menu and venue information with the restaurant's current details before launch.`
  },
  {
    slug: 'atlas-advisory',
    name: 'Atlas Advisory',
    category: 'Professional Services',
    accent: '#0f766e',
    soft: '#ccfbf1',
    eyebrow: 'Clarity for what comes next',
    headline: 'Build a stronger business with a steadier plan.',
    detail: 'Practical guidance for teams navigating a new market, a major decision, or their next stage of growth.',
    tags: ['consulting', 'business', 'services', 'lead-generation'],
    description: `# Atlas Advisory\n\nA calm, credible website direction for a consultancy or professional services firm. It explains who the team serves, how the work is structured, and how a new client can begin a conversation.\n\n## What is included\n\n- A direct introduction and an appointment inquiry action\n- Advisory service summaries and a simple engagement process\n- Space for team credentials, insights, and frequently asked questions\n- Contact details arranged for desktop and mobile visitors\n\nAdapt the claims, credentials, and service descriptions to match the real organization.`
  },
  {
    slug: 'luma-wellness',
    name: 'Luma Wellness',
    category: 'Health & Wellness',
    accent: '#be185d',
    soft: '#fce7f3',
    eyebrow: 'Small steps, more spacious days',
    headline: 'Make room for a healthier kind of balance.',
    detail: 'Explore supportive classes, one-to-one sessions, and practical ways to care for your wellbeing.',
    tags: ['wellness', 'health', 'appointments', 'community'],
    description: `# Luma Wellness\n\nA gentle, approachable design for a wellness practice, movement studio, or community health service. The structure helps visitors understand the offerings and find the right next step without pressure.\n\n## What is included\n\n- An inviting introduction and a clear appointment inquiry\n- Class or service descriptions with room for schedules and pricing\n- Practitioner information, accessibility notes, and location details\n- A flexible section for helpful articles or community updates\n\nReview health-related language carefully and use accurate practitioner and service information.`
  },
  {
    slug: 'fieldnote-journal',
    name: 'Fieldnote Journal',
    category: 'Editorial & Publishing',
    accent: '#334155',
    soft: '#e2e8f0',
    eyebrow: 'Stories for curious minds',
    headline: 'A closer look at the places we call home.',
    detail: 'Independent reporting, useful guides, and fresh perspectives from writers in the field.',
    tags: ['editorial', 'magazine', 'blog', 'publishing'],
    description: `# Fieldnote Journal\n\nA clean editorial direction for a publication, newsletter, or independent journal. It gives long-form writing room to breathe and makes it simple to browse topics and recent stories.\n\n## What is included\n\n- A featured story area and a readable article list\n- Topic labels, author details, and space for issue highlights\n- Clear type hierarchy designed for longer reading sessions\n- A newsletter invitation and publication contact details\n\nReplace the sample editorial content with original work and confirm image permissions before publishing.`
  },
];

const projectDescriptions = [
  'A sample agency portfolio concept focused on helping a small creative team explain its services, show its process, and make project inquiries easy to find.',
  'A sample restaurant website direction that brings the menu, location, opening hours, and reservation details together in a welcoming layout.',
  'A sample consulting site concept that organizes advisory services, engagement steps, and team information for prospective business clients.',
  'A sample wellness studio direction with class information, appointment pathways, practitioner introductions, and clear visitor guidance.',
  'A sample editorial publication concept with featured stories, topic navigation, author notes, and a comfortable long-form reading layout.',
];

const additionalProjects = [
  { name: 'Cedar & Coast', slug: 'sample-cedar-and-coast', category: 'Travel & Hospitality', title: 'Cedar & Coast — a sample travel website direction', description: 'A sample guesthouse website concept with destination information, room details, seasonal activities, and a direct booking inquiry. Replace the sample copy with accurate property and availability details.', techs: ['Next.js', 'TypeScript', 'Responsive design'] },
  { name: 'Brightpath Learning', slug: 'sample-brightpath-learning', category: 'Education', title: 'Brightpath Learning — a sample education website direction', description: 'A sample learning platform concept that organizes courses, instructor introductions, learning outcomes, and enrollment information for students comparing their next course.', techs: ['Next.js', 'TypeScript', 'Responsive design'] },
  { name: 'Common Ground Market', slug: 'sample-common-ground-market', category: 'Retail & Community', title: 'Common Ground Market — a sample retail website direction', description: 'A sample neighborhood market website concept with local maker profiles, product categories, store hours, and clear directions for shoppers planning a visit.', techs: ['Next.js', 'TypeScript', 'Responsive design'] },
  { name: 'Morrow Architecture', slug: 'sample-morrow-architecture', category: 'Architecture & Design', title: 'Morrow Architecture — a sample studio website direction', description: 'A sample architecture portfolio concept for presenting selected projects, design values, practice information, and the first steps in discussing a commission.', techs: ['Next.js', 'TypeScript', 'Responsive design'] },
  { name: 'Goodwell Community Care', slug: 'sample-goodwell-community-care', category: 'Community Services', title: 'Goodwell Community Care — a sample service website direction', description: 'A sample community care website concept that explains available support, who can access each service, referral steps, and ways to speak with the team.', techs: ['Next.js', 'TypeScript', 'Responsive design'] },
];

const blogEntries = [
  {
    title: 'A practical checklist for planning a small business website',
    excerpt: 'A clear starting point for turning business goals into useful pages, content, and next steps.',
    category: 'Planning',
    tags: ['small business', 'planning', 'content'],
    content: `# Start with the job the website needs to do\n\nA useful website begins with a clear purpose. Before choosing colors or page layouts, write down what a visitor should understand and what action they should be able to take.\n\n## Map the essential pages\n\nMost small businesses benefit from a clear home page, a services or product page, an about page, and a direct way to get in touch. Add other pages when they answer a real customer question.\n\n## Gather content early\n\nCollect accurate business details, service descriptions, photographs you have permission to use, and answers to common questions. Drafting these materials early makes design decisions easier.\n\n## Make the next step obvious\n\nUse plain language for actions such as booking, requesting a quote, or asking a question. Then review the site on a phone and check that each important action is easy to reach.`,
  },
  {
    title: 'What makes a website feel trustworthy?',
    excerpt: 'Visitors look for clarity, consistency, and useful details before deciding to contact a business.',
    category: 'Design',
    tags: ['trust', 'design', 'accessibility'],
    content: `# Trust is built through useful details\n\nA polished appearance helps, but visitors also need to understand who is behind a website and what will happen if they get in touch. Clear information makes a stronger first impression than vague promises.\n\n## Keep the basics consistent\n\nUse the same business name, contact details, and visual language across the site. Explain services in specific terms and make pricing or next steps easy to find when possible.\n\n## Make the experience comfortable\n\nReadable text, accessible contrast, descriptive links, and a layout that works on mobile devices all help visitors feel confident.\n\n## Show real evidence\n\nUse accurate team information, genuine work examples, and customer feedback only when you have permission to share it.`,
  },
  {
    title: 'Choosing images that support your message',
    excerpt: 'A simple approach to selecting useful, accessible, and properly licensed website imagery.',
    category: 'Content',
    tags: ['imagery', 'content', 'accessibility'],
    content: `# Pick images for a reason\n\nImages should help explain a product, place, process, or point of view. A relevant image can make a page easier to understand; a decorative image that competes with the message can make it harder.\n\n## Use images you can publish\n\nConfirm that you own the image or have a license that covers your intended use. Keep a record of the source and any required attribution.\n\n## Write useful alternative text\n\nDescribe the important information conveyed by an image. If an image is only decoration, leave its alternative text empty so assistive technology can skip it.\n\n## Prepare images for the web\n\nChoose dimensions that suit the layout, compress large files, and preview the result on smaller screens.`,
  },
  {
    title: 'A better way to write calls to action',
    excerpt: 'Help visitors understand the next step with direct, specific button and link labels.',
    category: 'Content',
    tags: ['copywriting', 'conversion', 'usability'],
    content: `# Tell people what happens next\n\nA call to action works best when its wording describes the action. Labels such as “Request a consultation” or “View the menu” set a clear expectation.\n\n## Match the label to the destination\n\nA button should take visitors somewhere that fulfills its promise. Keep the destination focused and give the page a heading that confirms they are in the right place.\n\n## Keep one main action in focus\n\nA page can offer several options, but one clear primary action helps people decide what to do first. Use secondary links for related information.\n\n## Check the whole journey\n\nTest the action on a phone, make sure the form asks only for necessary details, and explain what happens after submission.`,
  },
  {
    title: 'Keeping a website useful after launch',
    excerpt: 'Small, regular updates can keep business information accurate and help a website grow with its audience.',
    category: 'Maintenance',
    tags: ['maintenance', 'content', 'business'],
    content: `# Launch is the beginning of the work\n\nA website stays useful when its information reflects the current business. Set a recurring reminder to review contact details, services, hours, and important links.\n\n## Learn from visitor questions\n\nQuestions from customers can reveal missing explanations or unclear wording. Add answers to the relevant pages so future visitors can find them sooner.\n\n## Review the experience\n\nCheck the site on current phones and desktop screens, review forms, and replace outdated examples or photographs.\n\n## Make changes with a purpose\n\nChoose updates that help visitors complete a task or understand the business. A small, well-considered improvement is more useful than frequent changes without a clear goal.`,
  },
];

const pricingEntries = [
  {
    name: 'Starter Website',
    slug: 'sample-starter-website',
    subtitle: 'A focused foundation for a new idea',
    description: 'A draft package for a compact website with essential pages, responsive styling, and a clear contact path. Review scope and pricing before publishing.',
    pricingType: 'builded',
    price: 18000,
    features: ['Up to five core pages', 'Responsive layout', 'Contact form setup', 'Basic search metadata', 'Launch handover'],
  },
  {
    name: 'Business Website',
    slug: 'sample-business-website',
    subtitle: 'Room to explain a growing business',
    description: 'A draft package for service businesses that need a broader set of pages, useful content structure, and a simple lead inquiry journey. Review scope and pricing before publishing.',
    pricingType: 'builded',
    price: 36000,
    features: ['Up to ten core pages', 'Content structure session', 'Responsive layout', 'Lead inquiry form', 'Basic analytics setup'],
  },
  {
    name: 'Online Store',
    slug: 'sample-online-store',
    subtitle: 'A considered start for product sales',
    description: 'A draft package for a small catalog, product information, and a straightforward shopping journey. Payment, shipping, and platform requirements must be confirmed before publishing.',
    pricingType: 'custom',
    price: 0,
    customQuote: true,
    features: ['Catalog planning', 'Product page design', 'Shopping flow setup', 'Mobile checkout review', 'Launch support'],
  },
  {
    name: 'Editorial Website',
    slug: 'sample-editorial-website',
    subtitle: 'A home for articles and publications',
    description: 'A draft package for a publication that needs readable article pages, topic browsing, and an editorial publishing workflow. Review scope and pricing before publishing.',
    pricingType: 'builded',
    price: 42000,
    features: ['Article page templates', 'Topic navigation', 'Author profiles', 'Newsletter pathway', 'Editor handover'],
  },
  {
    name: 'Custom Platform',
    slug: 'sample-custom-platform',
    subtitle: 'A tailored build for a distinct workflow',
    description: 'A draft engagement for projects with custom features, data flows, or integrations. Requirements, delivery stages, and final pricing are agreed after discovery.',
    pricingType: 'custom',
    price: 0,
    customQuote: true,
    features: ['Discovery and scope', 'Technical planning', 'Custom interface', 'Integration planning', 'Staged delivery'],
  },
];

const additionalPricingEntries = [
  { name: 'Portfolio Website', slug: 'sample-portfolio-website', subtitle: 'A considered home for your work', description: 'A draft package for a creative professional who needs a portfolio, biography, and clear inquiry path. Review scope and pricing before publishing.', pricingType: 'builded', price: 24000, features: ['Portfolio and project pages', 'Biography and services', 'Responsive layout', 'Inquiry form', 'Launch handover'] },
  { name: 'Care & Updates', slug: 'sample-care-and-updates', subtitle: 'Ongoing help for a healthy website', description: 'A draft monthly support option covering routine content updates, dependency review, and a regular check of the website experience. Confirm service limits before publishing.', pricingType: 'monthly', price: 4500, features: ['Monthly content changes', 'Routine dependency review', 'Uptime check', 'Monthly summary', 'Priority email support'] },
  { name: 'Growth Website', slug: 'sample-growth-website', subtitle: 'More room for a growing team', description: 'A draft package for a business adding new services, locations, or content. Confirm the page count, integrations, and final scope before publishing.', pricingType: 'builded', price: 52000, features: ['Up to fifteen core pages', 'Content migration planning', 'Lead capture pathways', 'Responsive layout', 'Team training'] },
  { name: 'Digital Product Discovery', slug: 'sample-digital-product-discovery', subtitle: 'A clear plan before the custom build', description: 'A draft discovery engagement to map product goals, user journeys, technical needs, and a staged delivery plan. Final scope and pricing are agreed after an initial conversation.', pricingType: 'custom', price: 0, customQuote: true, features: ['Stakeholder conversation', 'User journey mapping', 'Feature prioritization', 'Technical outline', 'Delivery roadmap'] },
];

const testimonialEntries = [
  { name: 'Sample: Amina Rahman', role: 'Owner', company: 'Sample Orchard', location: 'Dhaka, Bangladesh', project: 'Harvest & Hearth website', content: 'Sample draft for review: The new site makes our menu and location much easier to explain. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Daniel Foster', role: 'Founder', company: 'Sample Northstar Studio', location: 'Chattogram, Bangladesh', project: 'Northstar Studio website', content: 'Sample draft for review: The project pages give us a clearer way to introduce our work and invite new conversations. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Farah Islam', role: 'Practice Manager', company: 'Sample Luma Wellness', location: 'Sylhet, Bangladesh', project: 'Luma Wellness website', content: 'Sample draft for review: Visitors can now find our classes and appointment details without having to search through several pages. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Omar Chowdhury', role: 'Managing Partner', company: 'Sample Atlas Advisory', location: 'Dhaka, Bangladesh', project: 'Atlas Advisory website', content: 'Sample draft for review: The service descriptions help prospective clients understand how our team can support them. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Leila Ahmed', role: 'Editor', company: 'Sample Fieldnote Journal', location: 'Rajshahi, Bangladesh', project: 'Fieldnote Journal website', content: 'Sample draft for review: The editorial layout gives our stories more space and makes the topics easier to browse. Replace this text with approved feedback from a real customer before publishing.' },
];

const additionalTestimonials = [
  { name: 'Sample: Nadia Karim', role: 'Studio Director', company: 'Sample Cedar & Coast', location: 'Cox’s Bazar, Bangladesh', project: 'Cedar & Coast website', content: 'Sample draft for review: Guests can find the stay details and local travel information in one place. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Imran Hossain', role: 'Program Lead', company: 'Sample Brightpath Learning', location: 'Dhaka, Bangladesh', project: 'Brightpath Learning website', content: 'Sample draft for review: The course pages make it easier to compare learning paths and understand what each program covers. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Priya Sen', role: 'Market Coordinator', company: 'Sample Common Ground Market', location: 'Khulna, Bangladesh', project: 'Common Ground Market website', content: 'Sample draft for review: Shoppers can quickly check our maker directory, store hours, and location before visiting. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Reza Mahmud', role: 'Principal Architect', company: 'Sample Morrow Architecture', location: 'Dhaka, Bangladesh', project: 'Morrow Architecture portfolio', content: 'Sample draft for review: The portfolio gives each project the space to explain its context and design choices. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Sara Chowdhury', role: 'Community Director', company: 'Sample Goodwell Community Care', location: 'Sylhet, Bangladesh', project: 'Goodwell Community Care website', content: 'Sample draft for review: People can understand our support options and referral process more clearly. Replace this text with approved feedback from a real customer before publishing.' },
  { name: 'Sample: Tariq Alam', role: 'Independent Designer', company: 'Sample Fieldwork Creative', location: 'Rajshahi, Bangladesh', project: 'Portfolio website', content: 'Sample draft for review: The new portfolio structure helps visitors move from selected work to a project inquiry with less friction. Replace this text with approved feedback from a real customer before publishing.' },
];

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&apos;',
  })[character]);
}

function makePreview(design) {
  const name = escapeXml(design.name);
  const eyebrow = escapeXml(design.eyebrow);
  const headline = escapeXml(design.headline);
  const detail = escapeXml(design.detail);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" role="img" aria-label="${name} website design preview">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${design.soft}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
  <rect width="1280" height="800" fill="#e2e8f0"/><rect x="40" y="32" width="1200" height="736" rx="24" fill="url(#bg)"/>
  <rect x="40" y="32" width="1200" height="58" rx="24" fill="#ffffff"/><circle cx="72" cy="61" r="7" fill="#f87171"/><circle cx="96" cy="61" r="7" fill="#fbbf24"/><circle cx="120" cy="61" r="7" fill="#34d399"/>
  <rect x="170" y="51" width="180" height="18" rx="9" fill="${design.accent}" opacity=".9"/><rect x="840" y="54" width="70" height="12" rx="6" fill="#64748b" opacity=".32"/><rect x="936" y="54" width="70" height="12" rx="6" fill="#64748b" opacity=".32"/><rect x="1032" y="48" width="150" height="26" rx="13" fill="${design.accent}"/>
  <text x="108" y="178" fill="${design.accent}" font-family="Arial,sans-serif" font-size="19" font-weight="700" letter-spacing="3">${eyebrow.toUpperCase()}</text>
  <text x="108" y="270" fill="#0f172a" font-family="Arial,sans-serif" font-size="56" font-weight="700">${headline.slice(0, 38)}</text>
  <text x="108" y="340" fill="#0f172a" font-family="Arial,sans-serif" font-size="56" font-weight="700">${headline.slice(38, 76)}</text>
  <text x="108" y="404" fill="#475569" font-family="Arial,sans-serif" font-size="21">${detail.slice(0, 72)}</text>
  <text x="108" y="435" fill="#475569" font-family="Arial,sans-serif" font-size="21">${detail.slice(72, 140)}</text>
  <rect x="108" y="482" width="190" height="52" rx="14" fill="${design.accent}"/><text x="137" y="515" fill="#ffffff" font-family="Arial,sans-serif" font-size="16" font-weight="700">Explore the story</text>
  <rect x="108" y="598" width="1064" height="104" rx="20" fill="#ffffff" opacity=".82"/><rect x="140" y="628" width="220" height="16" rx="8" fill="${design.accent}" opacity=".85"/><rect x="140" y="659" width="440" height="10" rx="5" fill="#64748b" opacity=".3"/><rect x="636" y="628" width="220" height="16" rx="8" fill="#64748b" opacity=".24"/><rect x="636" y="659" width="460" height="10" rx="5" fill="#64748b" opacity=".3"/>
  <rect x="876" y="132" width="276" height="386" rx="24" fill="${design.accent}" opacity=".12"/><circle cx="1014" cy="285" r="91" fill="${design.accent}" opacity=".22"/><circle cx="1014" cy="285" r="58" fill="${design.accent}" opacity=".38"/><rect x="927" y="414" width="174" height="13" rx="6" fill="${design.accent}" opacity=".56"/><rect x="950" y="442" width="128" height="9" rx="4" fill="${design.accent}" opacity=".28"/>
</svg>`;
}

function publicPricingDescription(description) {
  return description
    .replace(/^A draft package for /, 'Sample package for ')
    .replace(/^A draft monthly support option /, 'Sample monthly support option ')
    .replace(/^A draft engagement for /, 'Sample custom engagement for ')
    .replace(/^A draft discovery engagement /, 'Sample discovery engagement ')
    .replace(/ Review scope and pricing before publishing\./g, '')
    .replace(
      / Payment, shipping, and platform requirements must be confirmed before publishing\./g,
      ' Confirm payment, shipping, and platform requirements before work begins.',
    )
    .replace(
      / Confirm service limits before publishing\./g,
      ' Agree on service limits before the engagement.',
    )
    .replace(
      / Confirm the page count, integrations, and final scope before publishing\./g,
      ' Agree on page count, integrations, and final scope before work begins.',
    );
}

function testimonialPreview(content) {
  return content.replace(
    /^Sample draft for review: (.+) Replace this text with approved feedback from a real customer before publishing\.$/,
    'Sample preview: $1 This is illustrative copy, not an actual customer statement.',
  );
}

const allTestimonials = [...testimonialEntries, ...additionalTestimonials];
const contentDir = new URL('../public/sample-content/', import.meta.url);
await mkdir(contentDir, { recursive: true });
for (const design of designs) {
  await writeFile(new URL(`${design.slug}.svg`, contentDir), makePreview(design));
}
for (const [index, entry] of allTestimonials.entries()) {
  const initials = entry.name.replace('Sample: ', '').split(' ').map((part) => part[0]).join('');
  const colors = ['#4f46e5', '#b45309', '#0f766e', '#be185d', '#334155'];
  const avatar = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="${colors[index]}"/><text x="80" y="98" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="52" font-weight="700">${escapeXml(initials)}</text></svg>`;
  await writeFile(new URL(`sample-client-${index + 1}.svg`, contentDir), avatar);
}

await mongoose.connect(mongoUri, {
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
});
try {
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB connection did not provide a database.');
  const admin = await db.collection('users').findOne({ role: 'admin' }, { projection: { _id: 1 } });
  if (!admin) throw new Error('Create an admin account before seeding catalog samples.');

  const now = new Date();
  const templates = designs.map((design, index) => ({
    projectName: design.name,
    image: { url: `/sample-content/${design.slug}.svg`, publicId: `sample-content/${design.slug}` },
    description: design.description,
    category: design.category,
    tags: [...design.tags, `catalog-sample-${design.slug}`],
    isActive: true,
    createdBy: admin._id,
    createdAt: new Date(now.getTime() - (designs.length - index) * 60_000),
    updatedAt: now,
  }));
  const projects = [
    ...designs.map((design, index) => ({
    name: design.name,
    slug: `sample-${design.slug}`,
    images: [`/sample-content/${design.slug}.svg`],
    shortTitle: `${design.category} website concept`,
    title: `${design.name} — a sample website direction`,
    description: projectDescriptions[index],
    techs: ['Next.js', 'TypeScript', 'Responsive design'],
    category: design.category,
    client: 'Sample catalog entry',
    featured: index === 0,
    status: 'published',
    order: index + 1,
    createdAt: now,
    updatedAt: now,
    })),
    ...additionalProjects.map((entry, index) => ({
      ...entry,
      shortTitle: `${entry.category} website concept`,
      images: [`/sample-content/${designs[index].slug}.svg`],
      techs: entry.techs,
      client: 'Sample catalog entry',
      featured: false,
      status: 'published',
      order: designs.length + index + 1,
      createdAt: now,
      updatedAt: now,
    })),
  ];
  const blogs = blogEntries.map((entry, index) => ({
    ...entry,
    slug: `sample-${['small-business-website-checklist', 'trustworthy-website', 'website-images', 'calls-to-action', 'website-after-launch'][index]}`,
    featuredImage: `/sample-content/${designs[index].slug}.svg`,
    author: 'WEBCRAFTR Editorial Team',
    authorImage: '',
    createdBy: admin._id,
    status: 'published',
    isFeatured: false,
    seo: { metaTitle: '', metaDescription: '', keywords: entry.tags },
    views: 0,
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
  }));
  const pricing = [...pricingEntries, ...additionalPricingEntries].map((entry, index) => ({
    ...entry,
    name: `Sample: ${entry.name}`,
    description: publicPricingDescription(entry.description),
    currency: 'BDT',
    yearlyDiscount: 0,
    minUsers: 1,
    maxUsers: null,
    tiers: [],
    customQuote: entry.customQuote || false,
    buttonText: 'Request a conversation',
    buttonLink: '/request',
    highlighted: false,
    popular: false,
    status: 'published',
    order: index + 1,
    createdAt: now,
    updatedAt: now,
  }));
  const testimonials = allTestimonials.map((entry, index) => ({
    ...entry,
    content: testimonialPreview(entry.content),
    slug: `sample-client-feedback-${index + 1}`,
    avatar: `/sample-content/sample-client-${index + 1}.svg`,
    projectLink: '',
    companyWebsite: '',
    rating: 5,
    featured: false,
    verified: false,
    status: 'published',
    order: index + 1,
    createdAt: now,
    updatedAt: now,
  }));

  const collections = [
    ['templates', templates, (entry) => ({ tags: entry.tags.find((tag) => tag.startsWith('catalog-sample-')) })],
    ['projects', projects, (entry) => ({ slug: entry.slug })],
    ['blogs', blogs, (entry) => ({ slug: entry.slug })],
    ['pricings', pricing, (entry) => ({ slug: entry.slug })],
    ['testimonials', testimonials, (entry) => ({ slug: entry.slug })],
  ];
  // Remove a duplicate Harvest sample created by an earlier name-based seed key.
  await db.collection('templates').deleteOne({
    projectName: 'Harvest & Hearth',
    tags: 'catalog-sample-harvest-hearth',
  });
  const results = [];
  for (const [collectionName, entries, getFilter] of collections) {
    const collection = db.collection(collectionName);
    const operations = entries.map((entry) => ({
      updateOne: {
        filter: getFilter(entry),
        update: { $setOnInsert: entry },
        upsert: true,
      },
    }));
    const result = await collection.bulkWrite(operations, { ordered: true });
    results.push(`${collectionName}: ${result.upsertedCount} inserted, ${operations.length - result.upsertedCount} already present`);
  }
  await db.collection('projects').updateMany(
    { slug: { $in: projects.map((entry) => entry.slug) } },
    { $set: { status: 'published' } },
  );
  await db.collection('pricings').bulkWrite(
    pricing.map((entry) => ({
      updateOne: {
        filter: { slug: entry.slug },
        update: {
          $set: {
            name: entry.name,
            description: entry.description,
            status: 'published',
          },
        },
      },
    })),
  );
  await db.collection('testimonials').bulkWrite(
    testimonials.map((entry) => ({
      updateOne: {
        filter: { slug: entry.slug },
        update: {
          $set: { content: entry.content, status: 'published' },
        },
      },
    })),
  );
  await db.collection('blogs').bulkWrite(
    blogs.map((entry) => ({
      updateOne: {
        filter: { slug: entry.slug },
        update: {
          $set: { status: 'published', publishedAt: entry.publishedAt },
        },
      },
    })),
  );
  for (const result of results) console.log(result);
  console.log('Sample templates, projects, pricing, blogs, and testimonials are public.');
} finally {
  await mongoose.disconnect();
}
