import { randomBytes } from 'node:crypto';

export function createStore() {
  const links = new Map();
  return {
    create(url, origin) {
      let code;
      do {
        code = randomBytes(6).toString('base64url');
      } while (links.has(code));
      const link = {
        code,
        url,
        shortUrl: `${origin}/s/${code}`,
        createdAt: new Date().toISOString(),
        clicks: 0
      };
      links.set(code, link);
      return link;
    },
    get(code) {
      return links.get(code);
    }
  };
}
