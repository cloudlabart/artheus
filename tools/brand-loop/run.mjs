#!/usr/bin/env node
/**
 * 아터스 브랜드 성장 루프 — 이 Mac에 로그인된 Claude Code(`claude`)와 Codex(`codex`)가 번갈아 만들고 검토한다.
 * API 키를 따로 쓰지 않고 각자의 로그인(구독)으로 돈다.
 *
 *   npm run brand-loop                       한 번 실행 (주마다 만드는 쪽이 바뀜)
 *   npm run brand-loop -- --maker codex      만드는 쪽 지정 (claude|codex)
 *   npm run brand-loop -- --no-push          GitHub에 올리지 않고 이 Mac에만
 *   npm run brand-loop -- --install          macOS: 월·목 09:17 자동 실행 등록 (--uninstall 로 해제)
 *
 * 작업은 별도 작업 폴더(.studio/brand-loop, git worktree, 브랜치 brand-loop)에서 해서 지금 작업 중인 파일을 건드리지 않는다.
 * 지침: branding/loop/make.md · review.md. 결과는 허용 경로만 커밋하고 나머지 변경은 버린다. 발행·외부 게시는 하지 않는다.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectChannels } from './channels.mjs';
import { processLessons } from '../lessons/run.mjs';
import { validatePost, renderPost, publishPost, socialLog } from '../social/social.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const BRANCH = 'brand-loop';
const WT = path.join(root, '.studio', 'brand-loop');
const LOGS = path.join(root, '.studio', 'brand-loop-logs');
const ALLOWED = ['branding', 'content/column', 'content/audits', 'content/plan.md', 'src', 'public/images/gen'];
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD (로컬 시간)

fs.mkdirSync(LOGS, { recursive: true });
const logFile = path.join(LOGS, `${today}.log`);
const log = (m) => { const line = `[${new Date().toLocaleTimeString('sv-SE')}] ${m}`; console.log(line); fs.appendFileSync(logFile, line + '\n'); };

// 훅·fsmonitor 끄고 실행 (작업 폴더의 git 설정을 에이전트가 바꿔도 실행되지 않게)
// 외부 diff·textconv·전역 속성 파일도 끔 (에이전트가 작업 폴더에 둔 .gitattributes 등이 명령을 실행하지 못하게)
const HARDEN = ['-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', '-c', 'diff.external=', '-c', 'core.attributesFile=/dev/null', '-c', 'core.sshCommand=ssh'];
const git = (a, cwd = WT) => spawnSync('git', [...HARDEN, ...(a[0] === 'diff' ? ['diff', '--no-ext-diff', '--no-textconv', ...a.slice(1)] : a)], { cwd, encoding: 'utf8' });
const must = (r, what) => { if (r.status !== 0) throw new Error(`${what} 실패: ${(r.stderr || r.stdout || '').trim().slice(-500)}`); return r.stdout.trim(); };
const has = (bin) => spawnSync(bin, ['--version'], { encoding: 'utf8' }).status === 0;

/* ── macOS 자동 실행 등록 ── */
const LABEL = 'kr.artheus.brand-loop';
const plist = path.join(os.homedir(), 'Library', 'LaunchAgents', `${LABEL}.plist`);
if (flag('--install') || flag('--uninstall')) {
  if (process.platform !== 'darwin') { console.error('자동 실행 등록은 macOS에서만 됩니다.'); process.exit(1); }
  spawnSync('launchctl', ['bootout', `gui/${process.getuid()}`, plist]);
  if (flag('--uninstall')) { fs.rmSync(plist, { force: true }); console.log('자동 실행을 해제했습니다.'); process.exit(0); }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const when = [1, 4].map((d) => `<dict><key>Weekday</key><integer>${d}</integer><key>Hour</key><integer>9</integer><key>Minute</key><integer>17</integer></dict>`).join('');
  fs.mkdirSync(path.dirname(plist), { recursive: true });
  fs.writeFileSync(plist, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${LABEL}</string>
<key>ProgramArguments</key><array><string>${esc(process.execPath)}</string><string>${esc(fileURLToPath(import.meta.url))}</string></array>
<key>WorkingDirectory</key><string>${esc(root)}</string>
<key>EnvironmentVariables</key><dict><key>PATH</key><string>${esc(process.env.PATH || '')}</string></dict>
<key>StartCalendarInterval</key><array>${when}</array>
<key>StandardOutPath</key><string>${esc(path.join(LOGS, 'launchd.log'))}</string>
<key>StandardErrorPath</key><string>${esc(path.join(LOGS, 'launchd.log'))}</string>
</dict></plist>
`);
  const r = spawnSync('launchctl', ['bootstrap', `gui/${process.getuid()}`, plist], { encoding: 'utf8' });
  console.log(r.status === 0 ? '등록했습니다: 월·목 오전 9:17 (Mac이 잠들어 있었으면 깨어난 뒤 실행). 해제: npm run brand-loop -- --uninstall' : `등록 실패: ${r.stderr}`);
  process.exit(r.status ?? 1);
}

/* ── 발행 전 칼럼 초안은 Mac에만 (2026-12-05 결정) ──
   초안은 커밋·push 하지 않고 이 Mac의 원래 저장소 content/column/<slug>/ 에 둔다(스튜디오 칼럼 탭에서 보임).
   다음 루프는 그 초안을 작업 폴더로 가져와 이어서 쓴다. 발행 여부 판단은 mdkit 과 같은 규칙 */
const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;
const colDir = (base) => path.join(base, 'content', 'column');
function statusOfText(t) {
  const fm = t && t.startsWith('---') ? t.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/) : null;
  const v = fm ? [...fm[1].matchAll(/^status:\s*(.*)$/gm)].map((x) => x[1].trim().replace(/^["']|["']$/g, '').toLowerCase()) : [];
  return v[v.length - 1] || '';
}
const statusOf = (file) => { try { return statusOfText(fs.readFileSync(file, 'utf8')); } catch { return ''; } };
const noLinks = (src) => !fs.lstatSync(src).isSymbolicLink();
function draftsIn() {
  if (!fs.existsSync(colDir(root))) return 0;
  let n = 0;
  for (const slug of fs.readdirSync(colDir(root)).filter((x) => SLUG.test(x))) {
    const src = path.join(colDir(root), slug);
    if (!fs.lstatSync(src).isDirectory() || statusOf(path.join(src, 'article.md')) === 'published') continue;
    fs.cpSync(src, path.join(colDir(WT), slug), { recursive: true, force: true, filter: noLinks }); n++;
  }
  return n;
}

/* ── 1. 작업 폴더 준비 ── */
function prepare() {
  git(['fetch', '-q', 'origin'], root);
  const remoteLoop = git(['rev-parse', '-q', '--verify', `refs/remotes/origin/${BRANCH}`], root).status === 0;
  if (!fs.existsSync(path.join(WT, '.git'))) {
    git(['worktree', 'prune'], root);
    const base = remoteLoop ? `origin/${BRANCH}` : git(['rev-parse', '-q', '--verify', 'refs/remotes/origin/main'], root).status === 0 ? 'origin/main' : 'main';
    must(git(['worktree', 'add', '-q', '-B', BRANCH, WT, base], root), '작업 폴더 만들기');
  }
  // 우리 전용 작업 폴더라 지난 실행의 남은 변경은 버림
  git(['reset', '-q', '--hard']); git(['clean', '-fdq']);
  must(git(['checkout', '-q', BRANCH]), '브랜치 전환');
  if (remoteLoop) git(['merge', '-q', '--ff-only', `origin/${BRANCH}`]);
  if (git(['merge', '-q', '--no-edit', 'origin/main']).status !== 0) { git(['merge', '--abort']); log('main과 충돌 — 이번에는 main을 합치지 않고 진행'); }
  const nm = path.join(WT, 'node_modules');
  if (!fs.existsSync(nm) && fs.existsSync(path.join(root, 'node_modules'))) fs.symlinkSync(path.join(root, 'node_modules'), nm, 'dir');
  const n = draftsIn(); if (n) log(`Mac의 칼럼 초안 ${n}개를 작업 폴더로 가져왔습니다.`);
  return must(git(['rev-parse', 'HEAD']), 'HEAD');
}

/* ── 2. 사용자 평가 모으기 (gh 가 있으면 PR 댓글, 주인·멤버·협업자만) ── */
function repoSlug() { const u = git(['remote', 'get-url', 'origin'], root).stdout.trim(); const m = u.match(/github\.com[:/]([^/]+\/[^/.]+)/); return m ? m[1] : ''; }
function openPr(slug) {
  if (!slug || !has('gh')) return '';
  const r = spawnSync('gh', ['api', `repos/${slug}/pulls?head=${slug.split('/')[0]}:${BRANCH}&state=open`, '--jq', '.[0].number // empty'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}
function collectReviews(slug, pr) {
  if (!pr) return;
  const r = spawnSync('gh', ['api', `repos/${slug}/issues/${pr}/comments?per_page=100`, '--jq',
    '.[] | select(.author_association=="OWNER" or .author_association=="MEMBER" or .author_association=="COLLABORATOR") | "## \\(.created_at[0:10]) — \\(.user.login)\\n\\n\\(.body)\\n"'], { encoding: 'utf8' });
  if (r.status !== 0) return log('PR 댓글을 읽지 못했습니다(gh 로그인 확인).');
  fs.mkdirSync(path.join(WT, 'branding', 'reviews'), { recursive: true });
  fs.writeFileSync(path.join(WT, 'branding', 'reviews', 'pr-comments.md'), `# PR 댓글 평가 (루프가 자동으로 모음, 최신이 아래)\n\n${r.stdout}`);
}

/* ── 3. 에이전트 실행 ── */
const editIn = (ps) => ps.flatMap((p) => { const g = /\.\w+$/.test(p) ? `./${p}` : `./${p}/**`; return [`Edit(${g})`, `Write(${g})`, `MultiEdit(${g})`]; });
const PY = 'python3';
// 읽기는 작업 폴더 안만(Read 규칙은 Glob·Grep 에도 적용), 웹은 검색만(WebFetch 없음 — 읽은 내용을 URL로 내보내는 길을 막음)
const CLAUDE_TOOLS = {
  // 빌드는 에이전트가 아니라 지킴이가 커밋된 것만으로 돌림
  make: ['Read(./**)', 'Glob', 'Grep', 'Skill', 'TodoWrite', 'WebSearch', 'Task', 'Agent', ...editIn(ALLOWED),
    `Bash(${PY} tools/geo-seo/scripts/seo_lint.py:*)`, `Bash(${PY} tools/geo-seo/scripts/build_site.py --preview:*)`, `Bash(${PY} tools/geo-seo/scripts/publish.py naver:*)`],
  review: ['Read(./**)', 'Glob', 'Grep', 'TodoWrite', ...editIn(ALLOWED)], // 변경 내역은 .loop-data/diff.txt 로 미리 만들어 줌(git 명령 없음)
};
// 키·로그인·운영 데이터가 있는 곳은 명시적으로 막음(허용 목록 밖 읽기는 어차피 거부되지만 한 번 더)
const CLAUDE_DENY = ['~/.ssh/**', '~/.codex/**', '~/.claude/**', '~/.aws/**', '~/.config/**', '~/Library/**', '~/.npmrc', '~/.gitconfig',
  '../config/**', '../backup/**', '../*.json', '../../server/data/**', '../../.env*'].map((p) => `Read(${p})`);
// 에이전트에 넘기는 환경 변수는 실행·로그인에 필요한 것만
const ENV_KEEP = ['PATH', 'HOME', 'USER', 'LOGNAME', 'SHELL', 'LANG', 'LC_ALL', 'TERM', 'TMPDIR'];
function runAgent(engine, role, other) {
  const name = engine === 'claude' ? 'Claude Code' : 'Codex';
  const prompt = `branding/loop/${role}.md 를 읽고 그대로 수행하세요. 당신의 이름: ${name}. ${role === 'make' ? '이번 검토자' : '만든 쪽'}: ${other === 'claude' ? 'Claude Code' : 'Codex'}. 오늘: ${today}.`;
  const a = engine === 'claude'
    ? ['-p', '--permission-mode', 'default', '--allowedTools', CLAUDE_TOOLS[role].join(','), '--disallowedTools', CLAUDE_DENY.join(','), '--max-turns', role === 'make' ? '150' : '60']
    // Codex 샌드박스는 읽기를 막지 못해서 네트워크·웹 검색을 모두 끔(읽은 것을 내보낼 길이 없게). 조사는 Claude 쪽이 맡음
    : ['exec', '-c', 'sandbox_mode="workspace-write"', '-c', 'sandbox_workspace_write.network_access=false', '-c', 'approval_policy="never"', '-c', 'web_search="disabled"', '--', '-'];
  const env = Object.fromEntries(ENV_KEEP.filter((k) => process.env[k]).map((k) => [k, process.env[k]]));
  log(`${role === 'make' ? '만들기' : '검토'} 시작: ${name}`);
  const r = spawnSync(engine, a, { cwd: WT, input: prompt, encoding: 'utf8', env, timeout: 60 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  fs.appendFileSync(logFile, `\n----- ${name} ${role} -----\n${r.stdout || ''}\n${r.stderr || ''}\n`);
  log(`${role === 'make' ? '만들기' : '검토'} 끝: ${name} (코드 ${r.status}${r.error ? `, ${r.error.message}` : ''})`);
  return r.status === 0;
}

const pending = []; const note0 = (m) => pending.push(m);
// 작업 폴더의 .git 이 원래 저장소를 가리키는지 (바꿔치기 방지)
function checkWorktree() {
  const want = `gitdir: ${path.join(root, '.git', 'worktrees', path.basename(WT))}`;
  const st = fs.lstatSync(path.join(WT, '.git'));
  if (!st.isFile() || fs.readFileSync(path.join(WT, '.git'), 'utf8').trim() !== want) throw new Error('작업 폴더의 .git 이 바뀌었습니다. 중단합니다(.studio/brand-loop 을 지우고 다시 실행).');
}
/* ── 4. 지킴이: 발행 금지 · 허용 경로만 커밋 · 나머지 버림 · 빌드 확인 ── */
function guard(maker, base) {
  checkWorktree();
  // 에이전트가 직접 커밋했어도 모두 작업 변경으로 되돌려 아래 검사를 받게 함
  if (must(git(['rev-parse', 'HEAD']), 'HEAD') !== base) { git(['reset', '-q', '--soft', base]); git(['reset', '-q']); note0('에이전트가 만든 커밋은 풀어서 다시 검사했습니다.'); }
  const lastRun = path.join(WT, 'branding', 'loop', 'last-run.md');
  fs.mkdirSync(path.dirname(lastRun), { recursive: true });
  if (!fs.existsSync(lastRun)) fs.writeFileSync(lastRun, `# 루프 ${today}\n\n(보고서가 없습니다 — 에이전트가 중간에 멈췄을 수 있습니다. 로그: .studio/brand-loop-logs/${today}.log)\n`);
  const note = (m) => { fs.appendFileSync(lastRun, `\n> 지킴이: ${m}\n`); log(`지킴이: ${m}`); };
  for (const m of pending.splice(0)) note(m);
  const blocked = /판정:\s*BLOCK/.test(fs.readFileSync(lastRun, 'utf8'));

  // 발행 여부는 칼럼 빌드와 같은 파서(tools/geo-seo/scripts/lib/mdkit.py, 원래 저장소의 것)로 판단
  const DRAFT_PY = `import sys; sys.path.insert(0, sys.argv[2]); import mdkit
st = lambda m: str(m.get('status', '')).strip().strip('"\\'').lower()
meta, body = mdkit.load_article(sys.argv[1]); bm, _ = mdkit.parse_frontmatter(sys.stdin.read())
if st(meta) == 'published' and st(bm) != 'published':
    meta['status'] = 'draft'; open(sys.argv[1], 'w', encoding='utf-8').write(mdkit.dump_frontmatter(meta) + body); print('reverted')`;
  for (const f of git(['ls-files', '-m', '-o', '--exclude-standard', '--', 'content/column']).stdout.split('\n').filter((x) => /\/article\.md$/.test(x))) {
    const abs = path.join(WT, f); if (!fs.existsSync(abs) || !fs.lstatSync(abs).isFile()) continue;
    const r = spawnSync('python3', ['-I', '-c', DRAFT_PY, abs, path.join(root, 'tools', 'geo-seo', 'scripts', 'lib')], { input: git(['show', `${base}:${f}`]).stdout || '', encoding: 'utf8' });
    if (r.status !== 0) { fs.rmSync(abs, { force: true }); note(`${f} 를 읽지 못해 이번 변경에서 뺐습니다.`); }
    else if (r.stdout.includes('reverted')) note(`${f} 를 draft 로 되돌림(발행은 사용자만).`);
  }
  // 초안 칼럼 폴더는 커밋하지 않고 Mac의 원래 저장소로 옮김 (이미 발행된 칼럼의 수정은 그대로 커밋 흐름)
  const colPaths = git(['status', '--porcelain', '-uall', '--', 'content/column']).stdout.split('\n').filter(Boolean).map((l) => l.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  // 칼럼 폴더(content/column/<slug>/…)가 아닌 변경은 초안 검사를 받을 수 없으니 버림
  const stray = colPaths.filter((f) => { const p = f.split('/'); return p.length < 4 || !SLUG.test(p[2]); });
  for (const f of stray) { git(['checkout', '-q', base, '--', f]); git(['clean', '-fdq', '--', f]); }
  if (stray.length) note(`칼럼 폴더 규칙(content/column/<소문자-slug>/)에 맞지 않는 변경은 버렸습니다: ${stray.slice(0, 5).join(', ')}`);
  const touched = new Set(colPaths.filter((f) => !stray.includes(f)).map((f) => f.split('/')[2]));
  for (const slug of touched) {
    const rel = `content/column/${slug}`;
    if (statusOfText(git(['show', `${base}:${rel}/article.md`]).stdout) === 'published') continue;
    const src = path.join(WT, rel), dst = path.join(root, rel);
    if (fs.existsSync(path.join(src, 'article.md')) && statusOf(path.join(src, 'article.md')) !== 'published') {
      if (fs.existsSync(dst)) fs.cpSync(dst, path.join(root, '.studio', 'column-draft-backup', today, slug), { recursive: true, force: true, filter: noLinks });
      fs.cpSync(src, dst, { recursive: true, force: true, filter: noLinks });
      note(`칼럼 초안 ${slug} 은 이 Mac의 ${rel}/ 에만 저장했습니다(발행 전 비공개, 스튜디오 칼럼 탭에서 보임).`);
    }
    git(['checkout', '-q', base, '--', rel]); git(['clean', '-fdq', '--', rel]);
  }
  const outside = git(['status', '--porcelain', '-uall']).stdout.split('\n').filter(Boolean).map((l) => l.slice(3).split(' -> ').pop())
    .filter((f) => !f.startsWith('.loop-data/') && !ALLOWED.some((p) => f === p || f.startsWith(p + '/')));
  if (outside.length) note(`허용 경로 밖 변경은 버렸습니다: ${outside.slice(0, 10).join(', ')}${outside.length > 10 ? ' …' : ''}`);
  if (blocked) note('검토 판정 BLOCK — 이번 루프는 보고서만 남깁니다.');

  const add = blocked ? ['branding/loop/last-run.md', 'branding/reviews'] : ALLOWED;
  for (const p of add) if (fs.existsSync(path.join(WT, p))) git(['add', '-A', '--', p]);
  // 일반 파일만 (심볼릭 링크 120000·하위 모듈 160000 은 빼기)
  const odd = git(['ls-files', '-s', '--', ...add]).stdout.split('\n').filter((l) => /^(120000|160000) /.test(l)).map((l) => l.split('\t')[1]);
  if (odd.length) { git(['rm', '-q', '--cached', '--', ...odd]); note(`링크·하위 모듈은 올리지 않습니다: ${odd.slice(0, 10).join(', ')}`); }
  // 키가 섞였으면 아무것도 올리지 않음: 알려진 키 모양 + 스튜디오 설정에 들어 있는 실제 값
  let cfgVals = [];
  try { const walk = (o) => Object.values(o || {}).flatMap((v) => (v && typeof v === 'object' ? walk(v) : [String(v)])); cfgVals = walk(JSON.parse(fs.readFileSync(path.join(root, '.studio', 'config', 'integrations.json'), 'utf8'))).filter((v) => v.length >= 16); } catch {}
  const staged = git(['diff', '--cached', '-U0']).stdout;
  const SECRET_RE = /(sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{10,}|EAA[A-Za-z0-9]{40,}|IG[A-Za-z0-9]{60,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)/;
  if (SECRET_RE.test(staged) || cfgVals.some((v) => staged.includes(v))) {
    git(['reset', '-q']); note('키처럼 보이는 값이 섞여 있어 이번 루프 변경을 하나도 올리지 않았습니다. 로그를 확인하세요.');
    git(['add', '--', 'branding/loop/last-run.md']);
    if (SECRET_RE.test(git(['diff', '--cached']).stdout) || cfgVals.some((v) => git(['diff', '--cached']).stdout.includes(v))) git(['reset', '-q']);
  }
  const committed = git(['diff', '--cached', '--quiet']).status !== 0;
  if (committed) must(git(['commit', '-q', '-m', `브랜드 루프 ${today} (만든 쪽: ${maker})`]), '커밋');
  git(['reset', '-q', '--hard']); git(['clean', '-fdxq', '-e', 'node_modules']); // 커밋하지 않은 변경·무시 파일까지 버림 → 빌드는 커밋된 것만으로

  if (committed && !blocked) {
    // vite build 는 src 를 변환만 하고 실행하지 않음. 설정 파일은 커밋 전 상태 그대로(허용 경로 밖이라). 환경 변수도 최소로
    const b = spawnSync('npm', ['run', 'build'], { cwd: WT, encoding: 'utf8', env: Object.fromEntries(ENV_KEEP.filter((k) => process.env[k]).map((k) => [k, process.env[k]])) });
    if (b.status !== 0) {
      const added = git(['diff', '--name-only', '--diff-filter=A', 'HEAD~1', 'HEAD', '--', 'src', 'public/images/gen']).stdout.split('\n').filter(Boolean);
      if (added.length) git(['rm', '-q', '--', ...added]);
      for (const p of ['src', 'public/images/gen']) git(['checkout', 'HEAD~1', '--', p]);
      note(`빌드 실패로 사이트 변경(src)을 뺐습니다. ${(b.stdout + b.stderr).trim().split('\n').slice(-3).join(' ')}`);
      git(['add', '-A', '--', 'src', 'public/images/gen', 'branding/loop/last-run.md']);
      must(git(['commit', '-q', '--amend', '--no-edit']), '커밋 고치기');
    }
  }
  return committed;
}

/* ── 실행 ── */
const lock = path.join(LOGS, 'running.lock');
try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }); }
catch { console.error(`이미 실행 중입니다(${lock}). 멈춘 실행이면 이 파일을 지우세요.`); process.exit(1); }
try {
  const hasClaude = has('claude'), hasCodex = has('codex');
  if (!hasClaude && !hasCodex) throw new Error('claude 와 codex 를 찾지 못했습니다. 둘 중 하나는 설치·로그인되어 있어야 합니다.');
  const week = Math.ceil(((new Date() - new Date(new Date().getFullYear(), 0, 1)) / 864e5 + 1) / 7);
  let maker = opt('--maker') || (week % 2 === 0 ? 'claude' : 'codex');
  if (maker === 'codex' && !hasCodex) maker = 'claude';
  if (maker === 'claude' && !hasClaude) maker = 'codex';
  let reviewer = maker === 'claude' ? 'codex' : 'claude';
  if ((reviewer === 'codex' && !hasCodex) || (reviewer === 'claude' && !hasClaude)) reviewer = maker;
  log(`시작 — 만드는 쪽: ${maker}, 검토: ${reviewer}`);

  const base = prepare();
  const slug = repoSlug(); const pr = openPr(slug);
  collectReviews(slug, pr);
  // 수업 녹음: 새 녹음이 있으면 먼저 받아쓰고 정리(.studio/lessons, 저장소 밖). 루프에는 요약·연기론만 읽기용으로 복사
  try { const l = processLessons([]); log(`수업 녹음: ${l.done}개 — ${l.note}`); } catch (e) { log(`수업 녹음 처리 실패: ${e.message}`); }
  for (const f of ['digest.md', 'actor-philosophy.md']) { const src = path.join(root, '.studio', 'lessons', f); if (fs.existsSync(src)) { fs.mkdirSync(path.join(WT, '.loop-data', 'lessons'), { recursive: true }); fs.copyFileSync(src, path.join(WT, '.loop-data', 'lessons', f)); } }
  try { await collectChannels(root, path.join(WT, '.loop-data'), LOGS); log('채널 현황을 읽었습니다(.loop-data/channels.md).'); } catch (e) { log(`채널 현황 읽기 실패: ${e.message}`); }
  runAgent(maker, 'make', reviewer);
  checkWorktree();
  git(['add', '-A', '-N', '--', '.']); // 새 파일도 diff 에 보이게(내용은 아직 올리지 않음)
  fs.mkdirSync(path.join(WT, '.loop-data'), { recursive: true });
  fs.writeFileSync(path.join(WT, '.loop-data', 'diff.txt'), `# 이번 루프 변경 (git status)\n${git(['status', '--short']).stdout}\n# 내용 (git diff)\n${git(['diff', base, '--', '.', ':!.loop-data']).stdout}`);
  git(['reset', '-q']);
  runAgent(reviewer, 'review', maker);
  checkWorktree();
  const committed = guard(maker, base);

  // 인스타그램 자동 게시 준비: 아직 안 올린 첫 게시물의 카드를 그려 커밋에 더함 (하루 1개)
  const social = socialLog(root);
  let toPost = null;
  if (!flag('--no-social') && !social.postedToday(today)) {
    const outbox = path.join(WT, 'branding', 'social', 'outbox');
    for (const name of fs.existsSync(outbox) ? fs.readdirSync(outbox).sort() : []) {
      const dir = path.join(outbox, name); const pj = path.join(dir, 'post.json');
      if (!/^[\w.-]+$/.test(name) || social.posted(name) || !fs.existsSync(pj) || !fs.lstatSync(pj).isFile()) continue;
      let post; try { post = JSON.parse(fs.readFileSync(pj, 'utf8')); } catch { log(`게시물 ${name}: post.json 을 읽지 못함`); continue; }
      let secretValues = []; // 스튜디오 설정의 실제 키 값과도 대조
      try { const walk = (o) => Object.values(o || {}).flatMap((v) => (v && typeof v === 'object' ? walk(v) : [String(v)])); secretValues = walk(JSON.parse(fs.readFileSync(path.join(root, '.studio', 'config', 'integrations.json'), 'utf8'))).filter((v) => v.length >= 16); } catch {}
      const errs = validatePost(post, secretValues);
      if (errs.length) { log(`게시물 ${name} 건너뜀: ${errs.join(' / ')}`); social.save({ key: name, day: today, ok: false, error: errs.join(' / ') }); continue; }
      try {
        const files = await renderPost(dir, post);
        for (const f of files) git(['add', '--', path.relative(WT, f)]);
        if (git(['diff', '--cached', '--quiet']).status !== 0) must(git(['commit', '-q', '-m', `인스타 카드 ${name}`]), '카드 커밋');
        toPost = { name, post, files: files.map((f) => path.relative(WT, f).split(path.sep).join('/')) }; break;
      } catch (e) { log(`게시물 ${name} 카드 그리기 실패: ${e.message}`); }
    }
  }
  const pushed = committed || !!toPost;

  if (pushed && !flag('--no-push')) {
    checkWorktree();
    const p = git(['push', '-q', 'origin', `HEAD:refs/heads/${BRANCH}`]);
    log(p.status === 0 ? `올렸습니다: ${BRANCH}` : `올리기 실패(이 Mac의 git 로그인 확인): ${p.stderr.trim()}`);
    if (p.status === 0 && toPost && slug) {
      // 커밋에 고정된 공개 주소 → 인스타그램이 이미지를 가져감
      const sha = must(git(['rev-parse', 'HEAD']), 'HEAD');
      const urls = toPost.files.map((f) => `https://raw.githubusercontent.com/${slug}/${sha}/${f}`);
      try {
        const res = await publishPost({ root, imageUrls: urls, caption: toPost.post.caption, adminBundle: path.join(LOGS, 'admin.bundle.mjs') });
        social.save({ key: toPost.name, day: today, ok: true, id: res.id, permalink: res.permalink, at: new Date().toISOString() });
        log(`인스타그램에 올렸습니다: ${toPost.name} ${res.permalink}`);
      } catch (e) { social.save({ key: toPost.name, day: today, ok: false, error: e.message }); log(`인스타그램 게시 실패: ${toPost.name} — ${e.message}`); }
    }
    if (p.status === 0 && !pr && slug && has('gh')) {
      const c = spawnSync('gh', ['api', `repos/${slug}/pulls`, '-f', 'title=브랜드 성장 루프 (자동)', '-f', `head=${BRANCH}`, '-f', 'base=main',
        '-f', 'body=Claude Code와 Codex가 이 Mac에서 branding/strategy.md 를 따라 쌓는 작업입니다. 최신 보고: branding/loop/last-run.md\n평가는 이 PR에 댓글로 남겨 주세요(다음 루프가 읽습니다). 병합하면 사이트·저장소에 반영됩니다.'], { encoding: 'utf8' });
      log(c.status === 0 ? 'PR을 만들었습니다.' : `PR 만들기 실패: ${c.stderr.trim()}`);
    }
  } else log(pushed ? '올리지 않음(--no-push).' : '올릴 변경 없음.');
  log(`끝 — 보고서: .studio/brand-loop/branding/loop/last-run.md`);
} catch (e) { log(`오류: ${e.message}`); process.exitCode = 1; }
finally { fs.rmSync(lock, { force: true }); }
