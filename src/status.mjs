// Public status pages of the services the apps depend on. No login, read only.
export const PAGES = {
  GitHub: 'https://www.githubstatus.com/api/v2/summary.json',
  Cloudflare: 'https://www.cloudflarestatus.com/api/v2/summary.json'
};

// Cloudflare always has some regional notice, so only these parts are reported for it.
const CLOUDFLARE_PARTS = /workers|pages|d1|r2|durable objects|dns|cdn|dashboard|api|build/i;

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function serviceStatus(get = getJson) {
  const services = {};
  for (const [name, url] of Object.entries(PAGES)) {
    try {
      const data = await get(url);
      let broken = (data.components || []).filter((c) => c.status !== 'operational');
      if (name === 'Cloudflare') broken = broken.filter((c) => CLOUDFLARE_PARTS.test(c.name));
      services[name] = {
        level: data.status.indicator,
        summary: data.status.description,
        parts: broken.slice(0, 15).map((c) => `${c.name}: ${c.status}`),
        incidents: (data.incidents || []).slice(0, 5).map((i) => `${i.name} (${i.impact}, ${i.status})`)
      };
    } catch (err) {
      // Unreadable is not the same as healthy.
      services[name] = { level: 'unknown', summary: `status page unreadable: ${err.message}`, parts: [], incidents: [] };
    }
  }
  return { checkedAt: new Date().toISOString(), services };
}
