export const SITE = {
  name: 'Category Theory for Agent Design',
  author: 'Ross Beatty',
  url: 'https://cromorph.com',
  description:
    'A research direction: using category theory (co-design, traced and compact closed categories, polynomial functors, operads) to make agent harnesses composable and checkable. Every claim is labelled Established, Claim, Open or Analogy.',
  /**
   * Phase 2 forum. Set PUBLIC_FORUM_OPEN=true on Railway (it is read at build time
   * for static pages and at request time for forum pages). While false, no
   * "Discuss this" button is rendered and the forum is visible to the admin only.
   */
  forumOpen: typeof process !== 'undefined' && process.env.PUBLIC_FORUM_OPEN === 'true',
};

export const NAV = [
  ['/map', 'Map'],
  ['/research', 'Research'],
  ['/learn', 'Learn'],
  ['/library', 'Library'],
  ['/discuss', 'Discuss'],
  ['/about', 'About'],
] as const;
