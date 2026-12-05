# AGENTS.md — Codex·Claude Code 공동 작업 안내

이 저장소는 **Codex(GPT)와 Claude Code가 함께** 작업합니다. Codex는 이 파일을, Claude Code는 `CLAUDE.md`를 먼저 읽습니다. 두 파일의 규칙은 같습니다.

## 먼저 읽을 것 (순서대로)
1. `CLAUDE.md` — 프로젝트 구조, 디자인 규칙, 칼럼 규칙, 빌드 확인. **이 저장소의 기본 규칙 전체가 여기에 있습니다.** Codex도 그대로 따릅니다.
2. `branding/README.md` — 브랜딩 공동 작업 방식(누가, 어디서, 어떻게 넘기는지).
3. `branding/brand-brief.md` — 아터스 브랜드 요약(정체성·청중·말투·비주얼·확정 안 된 것).

## Codex가 알아야 할 것
- `.claude/skills/*/SKILL.md`와 `.claude/agents/*.md`는 Claude Code용 절차서지만 평범한 마크다운입니다. 같은 일을 할 때는 Codex도 그 절차를 읽고 따릅니다(예: 칼럼 → `content-pipeline`, 사이트 이미지 → `site-image`, 화면 검토 → `site-review`).
- 문체: 아터스 이름으로 나가는 모든 글은 `content/style/voice.md`를 따릅니다. 이 파일은 직접 고치지 않습니다.
- 비주얼: `tools/studio/brand-visual.md`. `docs-original/DESIGN_SYSTEM.md`는 **옛 디자인(Cloud Blue)이라 쓰지 않습니다.**
- 수정 후 `npm run build`가 통과해야 합니다. `index.html`의 GTM 코드는 지우지 않습니다.

## 브랜드 성장 루프
- `branding/loop/make.md`·`review.md`가 자동 루프(`tools/brand-loop/run.mjs`, 사용자의 Mac에서 로그인된 Claude Code·Codex가 번갈아 실행)의 지침입니다. 사람이 시키지 않아도 `branding/strategy.md`의 목표를 따라 작업 하나씩 진행하고, 사용자 평가(`branding/reviews/`, PR 댓글)를 가장 먼저 반영합니다.
- 브랜드 철학은 `branding/brand-brief.md` 0장입니다. 모든 결과물은 공간·만남·시간 → 변화 중 무엇을 보여 주는지 말할 수 있어야 합니다.

## 인스타그램 게시
- 완전 자동(사용자 결정). 게시물은 `branding/social/outbox/<날짜>-<slug>/post.json`으로만 만들고, 게시는 루프(`tools/social/social.mjs`)가 검사 후 하루 1개. 에이전트가 API로 직접 올리지 않습니다. 규칙은 `branding/loop/make.md` 4-1.

## 스킬
- `.agents/skills`는 `.claude/skills`를 가리키는 링크입니다. Codex도 같은 스킬(칼럼·사이트 디자인·이미지·검토·문구)을 그대로 씁니다. 스킬을 고치거나 추가할 때는 `.claude/skills/`에서 합니다.

## 아터스 스튜디오 (`studio/`)
- 사용자의 Mac에서 `npm run dev` → http://localhost:5173/__studio 로 여는 운영·작업 도구입니다(이 컴퓨터에서만 열림). 클라우드 Codex·Claude는 화면을 열 수 없고, 코드만 읽고 고칠 수 있습니다.
- 작업실(페이지·칼럼 탭)의 모델 선택에서 **GPT (Codex)** 를 고르면 그 작업을 이 컴퓨터의 Codex CLI(`codex exec`)가 합니다. 미리 한 번 `npm install -g @openai/codex` → `codex login` 이 필요합니다. 매니저 탭은 Claude Code 전용입니다.
- Codex 작업은 샌드박스가 허용 폴더(페이지: `src/`·`public/images/gen/`, 칼럼: `content/column/`·`content/audits/`)에만 쓰게 막습니다. `studio/`·`tools/`·`package.json`·`.studio/config` 등은 쓸 수 없습니다. 셸 인터넷 접속은 꺼져 있어 Codex 작업에서는 이미지 생성(`gen-image.mjs`)을 못 합니다(그건 Claude 작업으로).
- `studio/`는 사이트 작업 중에는 고치지 않습니다. 스튜디오 자체를 고치는 작업은 `branding/HANDOFF.md`에 따로 올립니다.

## 절대 하지 않는 것
- **이 저장소는 공개입니다.** 원생·상담·수강료 같은 운영 데이터, 연동 키, Search Console 숫자, 내부 사업 수치(수강료·정원·매출 목표)를 커밋하지 않습니다. 그런 자료는 `.studio/`(gitignore)에만 둡니다.
- `server/data/`, `.studio/`, `content/data/`는 읽거나 옮기지 않습니다.
- `public/column/`, `public/sitemap.xml`, `public/rss.xml`은 직접 고치지 않습니다(스크립트가 만듭니다).
- 칼럼 발행(`status: published` + push)은 사용자가 명시적으로 요청했을 때만 합니다.
- 실존 인물 얼굴 생성, 가짜 합격 이미지, "합격 보장·최고·1위" 같은 표현은 쓰지 않습니다.

## 브랜치
- Codex: `codex/<주제>`, Claude Code: `claude/<주제>` 브랜치에서 작업하고 PR로 합칩니다. 상대가 만든 브랜치에 직접 푸시하지 않습니다.
- 같은 파일을 두 에이전트가 동시에 고치지 않도록 `branding/HANDOFF.md`의 작업판에 먼저 적습니다.

## 답하는 방식
사용자는 주로 휴대폰에서 봅니다. 한국어로 짧게, 무엇을 어느 파일에서 바꿨는지 씁니다.
