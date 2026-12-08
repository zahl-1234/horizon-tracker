// Horizon Tracker – News für den Feed
// Offizielle Meldungen von Playground Games über die Steam-Schnittstelle ISteamNews/GetNewsForApp (App 2483190).
// Nur „Community Announcements“ (offizielle Posts), keine Pressemeldungen. Steam erlaubt keinen Abruf aus dem
// Browser, deshalb holt das Update-Skript (später der GitHub-Job) die Meldungen.

export const STEAM_NEWS = 'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=2483190&count=40&maxlength=0&format=json';

// Steam-Text (BBCode/HTML) → kurzer Klartext: erster Absatz, höchstens ~260 Zeichen
function summary(contents) {
  const text = String(contents || '')
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, ' ')
    .replace(/\[previewyoutube[^\]]*\][\s\S]*?\[\/previewyoutube\]/gi, ' ')
    .replace(/\[\/?(?:p|h\d|b|i|u|list|\*|olist|quote|code|table|tr|td|th|hr|strike|spoiler|noparse)[^\]]*\]/gi, ' ')
    .replace(/\[url=[^\]]*\]([\s\S]*?)\[\/url\]/gi, '$1')
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{STEAM_CLAN_IMAGE\}\S*/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 260) return text;
  const cut = text.slice(0, 260);
  const dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return (dot > 120 ? cut.slice(0, dot + 1) : cut.replace(/\s+\S*$/, '') + ' …').trim();
}

export async function loadSteamNews(getJson) {
  const j = await getJson(STEAM_NEWS);
  const items = j?.appnews?.newsitems || [];
  return items
    .filter((n) => n.feedname === 'steam_community_announcements' || n.feedlabel === 'Community Announcements')
    .slice(0, 20)
    .map((n) => ({
      id: `steam-${n.gid}`,
      date: n.date * 1000,
      title: String(n.title || '').trim(),
      text: summary(n.contents),
      url: `https://store.steampowered.com/news/app/2483190/view/${n.gid}`,
    }));
}
