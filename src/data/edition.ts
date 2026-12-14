export const pages = [
  { slug: '', en: 'Home', zh: '首页' },
  { slug: 'research', en: 'Research', zh: '研究' },
  { slug: 'projects', en: 'Projects', zh: '项目' },
  { slug: 'writing', en: 'Writing', zh: '写作' },
  { slug: 'about', en: 'About', zh: '关于' },
  { slug: 'now', en: 'Now', zh: '近况' },
];
export const movements = [
  {
    id: 'mountains',
    en: 'Celestial Drift',
    zh: '天行',
    alt: 'A red sail crosses a lake below ink mountains.',
    altZh: '水墨群山下，一叶红帆正渡过湖面。',
  },
  {
    id: 'tides',
    en: 'Countercurrents',
    zh: '潮汐',
    alt: 'Engraved waves rise above a distant boat.',
    altZh: '浪花翻涌，远处有一艘船。',
  },
  {
    id: 'garden',
    en: 'Plum Blossom',
    zh: '梅影',
    alt: 'White plum blossoms frame a lakeside pavilion.',
    altZh: '白梅掩映着湖边的亭子。',
  },
];
export function edition(url: URL) {
  const zh = /^\/zh(\/|$)/.test(url.pathname);
  const path = url.pathname.replace(/^\/zh\b/, '').replace(/\/?$/, '/');
  const t = (english: string, chinese: string) => (zh ? chinese : english);
  const link = (slug = '') => (zh ? '/zh/' : '/') + (slug ? slug + '/' : '');
  const other =
    path.startsWith('/writing/') && path !== '/writing/' ? '/zh/writing/' : zh ? path : '/zh' + path;
  return { zh, path, t, link, other };
}
