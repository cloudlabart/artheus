/**
 * 인스타그램 완전 자동 게시 (2026-12-05 사용자 결정) — 브랜드 루프가 부름
 *
 * 1) 루프의 에이전트가 branding/social/outbox/<YYYY-MM-DD>-<slug>/post.json 을 만든다
 *      { "caption": "...", "cards": [ { "combo": "D", "series": "Self Talk", "no": "05", "head": "나는 무엇을 할 때\n온전해지나", "sub": "..." },
 *                                      { "combo": "B", "art": "Chekhov", "credit": "AN ORIGINAL COLUMN" } ] }
 * 2) renderPost: 카드(1080×1350)를 표현 체계 수치대로 그려 같은 폴더에 card-1.png … 로 저장 (조합 B·D만 — 실제 사진이 생기기 전까지)
 * 3) 루프가 brand-loop 브랜치에 커밋·push → raw.githubusercontent.com 의 커밋 고정 주소가 이미지 주소가 됨
 * 4) publishPost: 검사(금지어·키·글자 수·하루 1개) → Instagram API 로 게시 → .studio/social-log.json 에 기록
 * 토큰은 스튜디오 › 설정 › 인스타그램(.studio/config/integrations.json). 게시 권한(instagram_content_publish
 * 또는 instagram_business_content_publish)이 있어야 함.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const W = 1080, H = 1350;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])).replace(/\n/g, '<br>');

// 표현 체계(report.md 4장) 수치를 1080×1350 에 맞춘 카드. 사진 없는 조합만
export function cardHtml(c) {
  const css = `
  @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css');
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');
  *{box-sizing:border-box;margin:0} body{width:${W}px;height:${H}px;overflow:hidden;word-break:keep-all;font-family:'Pretendard Variable',Pretendard,'Apple SD Gothic Neo',sans-serif}
  .c{position:relative;width:${W}px;height:${H}px}
  .series{position:absolute;top:56px;left:64px;font:400 60px/1 'Instrument Serif',Georgia,serif}
  .mark{position:absolute;top:78px;right:64px;font:700 22px/1 sans-serif;letter-spacing:.26em}
  .d{background:#F3F0EA;color:#132B3F} .d .series,.d .mark{color:#153956}
  .d .rule{position:absolute;left:64px;right:64px;top:160px;height:1px;background:rgba(21,57,86,.18)}
  .d .label{position:absolute;left:64px;top:220px;font:700 20px/1 sans-serif;letter-spacing:.24em;color:#35526B}
  .d .head{position:absolute;left:64px;right:64px;top:300px;font:800 104px/1.16 'Pretendard Variable',sans-serif;letter-spacing:-.04em}
  .d .sub{position:absolute;left:64px;right:64px;bottom:96px;font:500 34px/1.5 'Pretendard Variable',sans-serif;color:#35526B}
  .b{background:#153956;color:#F3F0EA}
  .b .art{position:absolute;left:0;right:0;top:420px;text-align:center;font:italic 300px/1 'Instrument Serif',Georgia,serif;letter-spacing:-.04em}
  .b .sub{position:absolute;left:80px;right:80px;top:800px;text-align:center;text-wrap:balance;font:500 40px/1.45 'Pretendard Variable',sans-serif}
  .b .credit{position:absolute;left:0;right:0;bottom:72px;text-align:center;font:600 20px/1 sans-serif;letter-spacing:.32em;color:#A9C5D9}`;
  const body = c.combo === 'B'
    ? `<div class="c b"><div class="art">${esc(c.art)}</div>${c.sub ? `<p class="sub">${esc(c.sub)}</p>` : ''}<p class="credit">${esc(c.credit || 'AN ORIGINAL COLUMN')} BY ARTHEUS</p></div>`
    : `<div class="c d"><div class="series">${esc(c.series)}</div><div class="mark">ARTHEUS</div><div class="rule"></div>${c.no ? `<p class="label">NO. ${esc(c.no)}</p>` : ''}<p class="head">${esc(c.head)}</p>${c.sub ? `<p class="sub">${esc(c.sub)}</p>` : ''}</div>`;
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
}

/* ── 검사: 게시 전 마지막 문 ── */
const BANNED = /(합격\s*보장|무조건|100\s*%|최고의|최고\s*학원|1위|유일한|단기간에|할인|이벤트\s*마감|저장해\s*두|DM\s*(으로|주세요))/;
const SECRET = /(sk-[A-Za-z0-9_-]{20,}|EAA[A-Za-z0-9]{40,}|IG[A-Za-z0-9]{60,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN)/;
// 카드 칸별 최대 글자 수 — 한 장에 한 문장(표현 체계). 길면 다른 내용이 섞였을 가능성
const MAX = { head: 40, sub: 80, art: 16, series: 24, no: 6, credit: 40 };
// 링크는 아터스 사이트만 (다른 주소로 내용을 내보내는 길을 막음)
const LINK = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|io|ai|me|xyz|kr|co|org|link|ly)\b)/i;
const OWN = /(https?:\/\/)?(www\.)?c-art\.co\.kr(\/[\w\-./]*)?/gi;
export function validatePost(post, secretValues = []) {
  const errs = [];
  const hasSecret = (t) => SECRET.test(t) || secretValues.some((v) => v && t.includes(v));
  if (!post || typeof post.caption !== 'string' || !post.caption.trim()) errs.push('캡션이 없습니다');
  else {
    if (post.caption.length > 2200) errs.push('캡션이 2,200자를 넘습니다');
    if ((post.caption.match(/#\S+/g) || []).length > 5) errs.push('해시태그는 5개까지');
    if (BANNED.test(post.caption)) errs.push(`금지 표현: ${post.caption.match(BANNED)[0]}`);
    if (hasSecret(post.caption)) errs.push('키처럼 보이는 값');
    if (LINK.test(post.caption.replace(OWN, ''))) errs.push('아터스 사이트 밖 링크');
  }
  if (!Array.isArray(post?.cards) || post.cards.length < 1 || post.cards.length > 10) errs.push('카드는 1–10장');
  for (const c of Array.isArray(post?.cards) ? post.cards : []) {
    if (!c || typeof c !== 'object') { errs.push('카드 형식'); continue; }
    if (!['B', 'D'].includes(c.combo)) errs.push(`조합 ${c.combo}: 사진이 필요한 조합은 아직 자동 게시하지 않습니다(B·D만)`);
    for (const [k, v] of Object.entries(c)) {
      if (k === 'combo') continue;
      if (!(k in MAX)) { errs.push(`카드에 모르는 칸: ${k}`); continue; }
      const t = String(v ?? '');
      if (t.length > MAX[k]) errs.push(`카드 ${k}가 ${MAX[k]}자를 넘습니다`);
      if (BANNED.test(t)) errs.push(`카드 금지 표현: ${t.match(BANNED)[0]}`);
      if (hasSecret(t)) errs.push('카드에 키처럼 보이는 값');
      if (LINK.test(t)) errs.push('카드에 링크');
    }
  }
  return errs;
}

export async function renderPost(dir, post) {
  let chromium;
  try { ({ chromium } = await import('playwright-core')); } catch { ({ chromium } = await import('playwright')); }
  let browser;
  for (const opt of [{ channel: 'chrome' }, {}, { executablePath: '/opt/pw-browsers/chromium' }]) { try { browser = await chromium.launch({ headless: true, ...opt }); break; } catch {} }
  if (!browser) throw new Error('카드를 그릴 브라우저가 없습니다(Google Chrome 설치 필요).');
  const files = [];
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, javaScriptEnabled: false });
    for (const [i, c] of post.cards.entries()) {
      await page.setContent(cardHtml(c), { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
      const f = path.join(dir, `card-${i + 1}.png`);
      await page.screenshot({ path: f, clip: { x: 0, y: 0, width: W, height: H } });
      files.push(f);
    }
  } finally { await browser.close(); }
  return files;
}

/* ── Instagram API ── */
async function api(url, method = 'GET') {
  const r = await fetch(url, { method }); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error?.message || `HTTP ${r.status}`);
  return j;
}
export async function publishPost({ root, imageUrls, caption, adminBundle }) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, '.studio', 'config', 'integrations.json'), 'utf8'));
  const tok = String(cfg.instagram?.accessToken || '').trim().replace(/^["']|["']$/g, '');
  if (!tok) throw new Error('스튜디오 › 설정 › 인스타그램에 토큰이 없습니다.');
  const { instagramSummary } = await import(pathToFileURL(adminBundle).href + `?t=${Date.now()}`);
  const who = await instagramSummary(cfg); // 토큰 종류와 계정 ID를 스튜디오와 같은 방법으로 확인
  const base = who.kind === 'instagram-login' ? 'https://graph.instagram.com/v21.0' : 'https://graph.facebook.com/v21.0';
  const uid = who.resolvedId; const T = `access_token=${encodeURIComponent(tok)}`;
  const q = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const wait = async (id) => { for (let i = 0; i < 30; i++) { const s = await api(`${base}/${id}?fields=status_code&${T}`); if (s.status_code === 'FINISHED') return; if (s.status_code === 'ERROR') throw new Error('인스타그램이 이미지를 처리하지 못했습니다'); await new Promise((r) => setTimeout(r, 4000)); } throw new Error('인스타그램 처리 시간이 너무 깁니다'); };
  let creation;
  if (imageUrls.length === 1) creation = (await api(`${base}/${uid}/media?${q({ image_url: imageUrls[0], caption })}&${T}`, 'POST')).id;
  else {
    const kids = [];
    for (const u of imageUrls) { const k = (await api(`${base}/${uid}/media?${q({ image_url: u, is_carousel_item: 'true' })}&${T}`, 'POST')).id; await wait(k); kids.push(k); }
    creation = (await api(`${base}/${uid}/media?${q({ media_type: 'CAROUSEL', children: kids.join(','), caption })}&${T}`, 'POST')).id;
  }
  await wait(creation);
  const done = await api(`${base}/${uid}/media_publish?${q({ creation_id: creation })}&${T}`, 'POST');
  const link = await api(`${base}/${done.id}?fields=permalink&${T}`).catch(() => ({}));
  return { id: done.id, permalink: link.permalink || '' };
}

/* ── 하루 1개 · 게시 기록 (.studio, 저장소 밖) ── */
export function socialLog(root) {
  const f = path.join(root, '.studio', 'social-log.json');
  let log = []; try { log = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  return { log, save: (e) => { log.push(e); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(log, null, 2)); },
    postedToday: (day) => log.some((e) => e.ok && e.day === day), posted: (key) => log.some((e) => e.ok && e.key === key) };
}

// 이 파일을 바로 실행하면 카드 시안만 그려 봄: node tools/social/social.mjs <post.json 이 있는 폴더>
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = path.resolve(process.argv[2] || '.');
  const post = JSON.parse(fs.readFileSync(path.join(dir, 'post.json'), 'utf8'));
  const errs = validatePost(post); if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log((await renderPost(dir, post)).join('\n'));
}
