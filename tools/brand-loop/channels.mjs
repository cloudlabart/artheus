/**
 * 브랜드 루프가 돌기 전에 채널 현황을 읽어 온다 — 스튜디오 설정(.studio/config/integrations.json)에 넣어 둔 연동을 그대로 씀.
 *   인스타그램·유튜브: 스튜디오와 같은 코드(studio/admin.ts 의 instagramSummary·youtubeSummary)로 읽기
 *   네이버 플레이스·카카오톡 채널: 공개 API가 없어 주소·안내만
 * 결과는 작업 폴더의 .loop-data/channels.md (커밋되지 않음, 루프가 끝나면 지워짐). 키는 에이전트에게 넘기지 않는다.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function collectChannels(root, outDir, cacheDir) {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(root, '.studio', 'config', 'integrations.json'), 'utf8')); } catch {}
  // 스튜디오 코드 재사용: admin.ts 를 한 파일로 묶어 불러옴
  const bundle = path.join(cacheDir, 'admin.bundle.mjs');
  const b = spawnSync(path.join(root, 'node_modules', 'esbuild', 'bin', 'esbuild'),
    [path.join(root, 'studio', 'admin.ts'), '--bundle', '--platform=node', '--format=esm', '--packages=external', `--outfile=${bundle}`, '--log-level=error'], { encoding: 'utf8' });
  const lines = [`# 채널 현황 (${new Date().toLocaleString('sv-SE')} 기준, 루프가 자동으로 읽음)`, '',
    '> 판단 근거로만 쓰고, 숫자를 저장소 파일에 옮겨 적지 마세요(공개 저장소). "늘었다/줄었다/어떤 형식이 잘 됐다" 같은 말로만 기록합니다.', ''];
  const mod = b.status === 0 ? await import(pathToFileURL(bundle).href + `?t=${Date.now()}`).catch(() => null) : null;
  const clip = (s, n = 80) => String(s || '').replace(/\s+/g, ' ').slice(0, n);

  lines.push('## 인스타그램');
  if (!cfg.instagram?.accessToken) lines.push('연결 안 됨 — 스튜디오 › 설정 › 인스타그램에 토큰을 넣으면 다음 루프부터 읽습니다.');
  else if (!mod) lines.push('읽기 도구를 준비하지 못했습니다(npm ci 확인).');
  else {
    try {
      const r = await mod.instagramSummary(cfg); const p = r.profile || {};
      lines.push(`@${p.username} · 팔로워 ${p.followers_count ?? '-'} · 게시물 ${p.media_count ?? '-'}`, '', '| 날짜 | 형식 | 좋아요 | 댓글 | 캡션 앞부분 |', '|---|---|---|---|---|');
      for (const m of r.media || []) lines.push(`| ${String(m.timestamp || '').slice(0, 10)} | ${m.media_type} | ${m.like_count ?? '-'} | ${m.comments_count ?? '-'} | ${clip(m.caption).replace(/\|/g, '/')} |`);
    } catch (e) { lines.push(`읽기 실패: ${e.message}`); }
  }
  lines.push('', '## 유튜브');
  if (!(cfg.youtube?.apiKey && cfg.youtube?.channel)) lines.push('연결 안 됨 — 스튜디오 › 설정 › 유튜브.');
  else if (mod) {
    try {
      const r = await mod.youtubeSummary(cfg); const c = r.channel || {};
      lines.push(`${c.title} · 구독자 ${c.subscribers} · 영상 ${c.videos}`, '', '| 날짜 | 제목 | 조회 | 좋아요 |', '|---|---|---|---|');
      for (const v of r.videos || []) lines.push(`| ${String(v.date).slice(0, 10)} | ${clip(v.title, 60).replace(/\|/g, '/')} | ${v.views} | ${v.likes} |`);
    } catch (e) { lines.push(`읽기 실패: ${e.message}`); }
  }
  lines.push('', '## 네이버 플레이스',
    cfg.naver?.placeUrl ? `주소: ${cfg.naver.placeUrl}` : '주소 미등록 — 스튜디오 › 설정 › 네이버.',
    '공개 API가 없어 자동으로 읽거나 고칠 수 없습니다. 소개·소식 문구는 붙여넣기용으로 만들고(`branding/tasks/`), 적용은 사용자가 합니다. 예약 데이터는 개인정보라 루프에 넘기지 않습니다.',
    '', '## 카카오톡 채널',
    cfg.solapi?.pfId ? '채널 연결됨(알림톡용).' : '알림톡 연동 없음.',
    '채널 프로필·소식·통계는 공개 API가 없습니다. 알림톡은 고객에게 가는 메시지라 루프는 보내지 않습니다. 문구는 붙여넣기용으로 만들고 적용은 사용자가 합니다.', '');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'channels.md'), lines.join('\n'));
  return lines.length;
}
