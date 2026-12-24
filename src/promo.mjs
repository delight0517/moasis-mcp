// Channel posts from the app catalog with plain templates: no AI calls, no tokens.
// Only public apps with a one-line pitch and a link are included. Nothing is posted or sent.
export const CHANNELS = ['threads', 'everytime', 'daangn', 'friend'];

const TEMPLATES = {
  threads: (a, free) => `${a.pitch}\n\n${a.name} 만들고 있어요.${free} 써 보고 불편한 점 한 줄만 남겨 주세요.\n${a.link}`,
  everytime: (a, free) => `[직접 만든 앱] ${a.name}\n\n${a.pitch}.${free} 처음 만든 버전이라 의견이 필요해요.\n${a.link}`,
  daangn: (a, free) => `직접 만든 ${a.name} 써 보실 분\n\n${a.pitch}.${free} 써 보시고 알려 주시면 고칠게요.\n${a.link}`,
  friend: (a, free) => `내가 만든 ${a.name} 한 번만 써 봐 줄래?${free}\n${a.pitch}. 어디서 막히는지 알려 주면 돼.\n${a.link}`,
};

export function promoDrafts(catalog) {
  const apps = (catalog?.apps || [])
    .filter((a) => a.visibility === 'public' && a.promo?.pitch && /^https:\/\//.test(a.promo?.link || ''))
    .sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100));
  return apps.flatMap((app) => {
    const a = { name: app.promo.name || app.name, pitch: app.promo.pitch.trim(), link: app.promo.link };
    const free = app.promo.free ? ' 무료로 쓸 수 있어요.' : '';
    return CHANNELS.map((channel) => ({
      id: `${app.id}:${channel}`, appId: app.id, app: a.name, channel, status: '승인 대기',
      checked: app.promo.checked || '확인 안 됨',
      text: TEMPLATES[channel](a, channel === 'friend' && free ? ' 무료야.' : free),
    }));
  });
}
