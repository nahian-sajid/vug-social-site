/** Posts from the original givevugs.com blog. The text lives in src/blog/<slug>.html. */
export const POSTS = [
  {
    slug: 'we-asked-100-social-media-users-why-they-felt-lonely',
    title: 'We Asked 100 Social Media Users Why They Felt Lonely',
    summary: 'Isolation, busy lives, embarrassment and the feeling that nobody cares: what our participants told us.',
    tone: 'lilac',
  },
  {
    slug: 'we-asked-100-social-media-users-if-they-felt-lonely',
    title: 'We Asked 100 Social Media Users If They Felt Lonely',
    summary: '6 in 10 frequent social media users told us they feel lonely some or all of the time.',
    tone: 'pink',
  },
  {
    slug: 'we-asked-100-social-media-users-where-they-spend-their-time',
    title: 'We Asked 100 Social Media Users Where They Spend Their Time',
    summary: 'Watching videos now beats chatting with friends. What does that mean for connection?',
    tone: 'mint',
  },
] as const;

export const AUTHOR = { name: 'Vincent Chao', href: 'https://ca.linkedin.com/in/vincent-chao-88199a228' };
export const DATE = { iso: '2022-05-19', label: 'May 19, 2022' };
