#!/usr/bin/env node
/**
 * 수업 녹음 → 녹취 → 수업 정리 · 아터스 연기론 원고 (이 Mac에서만, 저장소에 올리지 않음)
 *
 *   npm run lessons                          새 녹음이 있으면 처리 (브랜드 루프도 돌 때마다 먼저 부름)
 *   npm run lessons -- --inbox "<폴더>"       녹음을 넣을 폴더 지정(한 번만, 기억함). 예: iCloud Drive 의 "아터스 수업녹음"
 *
 * 녹음 넣는 곳: 기본 .studio/lessons/inbox/ (m4a·mp3·wav·aac·mp4)
 * 받아쓰기: 이 Mac에 설치된 것 중 첫 번째 — mlx_whisper(애플 실리콘 권장: pip install mlx-whisper) · whisper(pip install openai-whisper)
 * 정리: 로그인된 Claude Code(없으면 Codex)가 branding/loop/lesson.md 지침대로. 인터넷 도구 없음.
 * 결과: .studio/lessons/transcripts/ · notes/ · actor-philosophy.md · digest.md — 수강생 목소리가 들어 있어 전부 .studio 안에만.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR = path.join(root, '.studio', 'lessons');
// 설정·기록은 에이전트가 쓸 수 있는 lessons/ 밖에 둠 (녹음 폴더 경로·처리 기록을 에이전트가 바꾸지 못하게)
const CFG = path.join(root, '.studio', 'lessons-config.json');
const AUDIO = /\.(m4a|mp3|wav|aac|mp4|mov|caf)$/i;
const has = (bin, a = ['--help']) => spawnSync(bin, a, { encoding: 'utf8' }).status === 0;
const ENV = Object.fromEntries(['PATH', 'HOME', 'USER', 'LOGNAME', 'SHELL', 'LANG', 'TMPDIR'].filter((k) => process.env[k]).map((k) => [k, process.env[k]]));

function transcribe(file, outDir) {
  const base = path.basename(file).replace(/\.[^.]+$/, '');
  const out = path.join(outDir, `${base}.txt`);
  if (has('mlx_whisper')) spawnSync('mlx_whisper', [file, '--language', 'ko', '--output-format', 'txt', '--output-dir', outDir, '--model', 'mlx-community/whisper-large-v3-turbo'], { stdio: 'inherit' });
  else if (has('whisper')) spawnSync('whisper', [file, '--language', 'Korean', '--model', 'turbo', '--output_format', 'txt', '--output_dir', outDir], { stdio: 'inherit' });
  else throw new Error('받아쓰기 도구가 없습니다. 터미널에서 한 번: pip install mlx-whisper  (인텔 Mac이면 pip install openai-whisper)');
  if (!fs.existsSync(out)) throw new Error(`받아쓰기 결과가 없습니다: ${path.basename(file)}`);
  return out;
}

function organize(transcripts) {
  const prompt = `${fs.readFileSync(path.join(root, 'branding', 'loop', 'lesson.md'), 'utf8')}\n\n이번에 새로 받아 쓴 녹취: ${transcripts.map((t) => path.relative(DIR, t)).join(', ')}\n문체 기준 파일: ${path.join(root, 'content', 'style', 'voice.md')}`;
  const voice = path.join(root, 'content', 'style', 'voice.md');
  if (has('claude', ['--version'])) {
    const edit = ['./notes/**', './actor-philosophy.md', './digest.md'].flatMap((p) => [`Edit(${p})`, `Write(${p})`]);
    return spawnSync('claude', ['-p', '--permission-mode', 'default', '--add-dir', path.dirname(voice), '--allowedTools', ['Read(./**)', `Read(${voice})`, 'Glob', 'Grep', 'TodoWrite', ...edit].join(','), '--max-turns', '80'],
      { cwd: DIR, input: prompt, encoding: 'utf8', env: ENV, timeout: 60 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  }
  if (has('codex', ['--version'])) {
    return spawnSync('codex', ['exec', '-c', 'sandbox_mode="workspace-write"', '-c', 'sandbox_workspace_write.network_access=false', '-c', 'approval_policy="never"', '-c', 'web_search="disabled"', '--skip-git-repo-check', '--', '-'],
      { cwd: DIR, input: prompt, encoding: 'utf8', env: ENV, timeout: 60 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  }
  throw new Error('정리할 에이전트(claude 또는 codex)를 찾지 못했습니다.');
}

export function processLessons(argv = []) {
  for (const d of ['inbox', 'transcripts', 'notes']) fs.mkdirSync(path.join(DIR, d), { recursive: true });
  let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch {}
  const i = argv.indexOf('--inbox');
  if (i >= 0 && argv[i + 1]) { cfg.inbox = path.resolve(argv[i + 1]); fs.writeFileSync(CFG, JSON.stringify(cfg, null, 2)); }
  const inbox = cfg.inbox || path.join(DIR, 'inbox');
  if (!fs.existsSync(inbox)) return { done: 0, note: `녹음 폴더가 없습니다: ${inbox}` };
  const seen = cfg.processed || {};
  const todo = fs.readdirSync(inbox).filter((f) => AUDIO.test(f)).map((f) => path.join(inbox, f))
    .filter((f) => { const st = fs.statSync(f); return seen[path.basename(f)] !== `${st.size}:${st.mtimeMs}`; });
  if (!todo.length) return { done: 0, note: '새 녹음 없음' };
  const made = [];
  for (const f of todo) {
    console.log(`받아쓰기: ${path.basename(f)}`);
    made.push(transcribe(f, path.join(DIR, 'transcripts')));
    const st = fs.statSync(f); seen[path.basename(f)] = `${st.size}:${st.mtimeMs}`;
  }
  cfg.processed = seen; fs.writeFileSync(CFG, JSON.stringify(cfg, null, 2)); // 받아쓰기는 끝났으니 정리가 실패해도 다시 받아쓰지 않음
  const r = organize(made);
  fs.appendFileSync(path.join(root, '.studio', 'lessons.log'), `\n----- ${new Date().toISOString()} -----\n${r.stdout || ''}\n${r.stderr || ''}\n`);
  return { done: made.length, note: r.status === 0 ? (r.stdout || '').trim().split('\n').slice(-3).join(' / ') : `정리 실패(코드 ${r.status}) — .studio/lessons.log` };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { const r = processLessons(process.argv.slice(2)); console.log(`수업 녹음 ${r.done}개 처리 — ${r.note}`); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
