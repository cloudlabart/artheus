# branding/ — 아터스 브랜딩 공동 작업실

Codex와 Claude Code가 아터스 브랜딩 세부 작업을 나눠 하고 서로 넘기는 곳입니다.

## 자동으로 돌아가는 방식 — 브랜드 성장 루프
1. `.github/workflows/brand-loop.yml`이 **월·목 오전 9:17** 에 돕니다(Actions 탭에서 바로 실행도 가능).
2. 주마다 번갈아 한쪽이 **만들고**(`loop/make.md`), 다른 쪽이 **검토합니다**(`loop/review.md`). `strategy.md` 스프린트의 다음 작업 하나를 끝내고 전략·작업판·보고서(`loop/last-run.md`)를 고칩니다.
3. 결과는 `brand-loop` 브랜치에 쌓이고 PR 하나("브랜드 성장 루프")로 보입니다. **사용자는 그 PR에 댓글로 평가**하고, 좋으면 병합합니다. 다음 루프는 평가부터 읽고 방향을 고칩니다.
4. 지킴이: 허용 경로(`branding/`, `content/column/`·`audits/`·`plan.md`, `src/`, `public/images/gen/`) 밖 변경은 올라가지 않고, 칼럼 발행·외부 게시는 하지 않으며, 빌드가 깨지면 사이트 변경을 뺍니다. 검토 판정이 BLOCK이면 보고서만 올립니다.
5. 필요한 GitHub Secret: `CLAUDE_CODE_OAUTH_TOKEN`(이미 칼럼 현행화에 쓰는 것) + `OPENAI_API_KEY`(Codex). 하나만 있으면 그쪽이 두 역할을 다 합니다.

## 폴더
| 파일·폴더 | 하는 일 |
|---|---|
| `brand-brief.md` | 브랜드 요약과 철학. 모든 작업의 출발점. 결정이 바뀌면 여기를 고칩니다. |
| `strategy.md` | 북극성·1년·분기 목표, 이번 달 스프린트, 실험·결정 기록. 에이전트가 관리 |
| `reviews/` | 사용자 평가(PR 댓글 모음 포함). 루프가 가장 먼저 읽음 |
| `loop/` | 루프 지침(`make.md`, `review.md`)과 최근 보고서(`last-run.md`) |
| `metrics.md` | 공개해도 되는 지표를 날짜별로 기록(루프가 만듦) |
| `sources.md` | 아터스 자료가 어디에 있는지(저장소 안 + Claude 계정 문서) 목록 |
| `HANDOFF.md` | 작업판. 누가 무엇을 하는 중인지, 다음에 누가 받는지 |
| `tasks/<YYYY-MM>-<주제>/` | 세부 작업 하나당 폴더 하나. `tasks/_template/`를 복사해서 시작 |

## 작업 하나를 하는 순서
1. `tasks/_template/`를 복사해 `tasks/2026-12-logo-system/`처럼 폴더를 만듭니다.
2. 폴더의 `README.md`에 목표·담당·산출물을 채우고, `HANDOFF.md` 작업판에 한 줄 추가합니다.
3. 담당 에이전트가 작업하고, 결과물은 그 폴더 안에 둡니다. 사이트에 반영할 때만 `src/`·`public/`을 고칩니다.
4. 끝나면 `README.md`의 "넘김" 칸에 한 일·남은 일·확인 못 한 것을 적고, 다른 에이전트가 검토합니다.
5. 사용자가 확정한 결정은 `brand-brief.md`에 옮기고, 작업판에서 "완료"로 바꿉니다.

## 나눠 맡기 (기본값, 작업마다 바꿔도 됨)
| 일 | 먼저 맡는 쪽 | 검토 |
|---|---|---|
| 기획·문구·리서치(칼럼, 카피, 캡션, 콘텐츠 계획) | Claude Code (`.claude/skills` 절차 사용) | Codex |
| 사이트 구현·리팩터링·스크립트·자동화 | Codex | Claude Code (`site-review`로 캡처 검토) |
| 이미지·영상 프롬프트, 디자인 시안 | 둘 중 비어 있는 쪽 | 다른 쪽 |

검토하는 쪽은 고치지 말고 `README.md`의 "검토" 칸에 의견을 남깁니다. 고칠지는 담당자가 정합니다.

## 도구와 한계 (2026-12-05 점검)
| 필요한 것 | 지금 상태 |
|---|---|
| Codex가 프로젝트 스킬 쓰기 | `.agents/skills` → `.claude/skills` 링크로 해결 |
| Codex가 스튜디오 작업실 쓰기 | 모델 선택에 **GPT (Codex)** 추가. 사용자의 Mac에 Codex CLI 설치·로그인 필요 |
| GPT 이미지 생성 | 이미 있음: 스튜디오 › 설정 › 이미지 생성에 OpenAI 키를 넣으면 `gen-image.mjs --provider openai` |
| Claude 계정 문서 | Codex는 열 수 없음 → `brand-brief.md`에 옮겨 둠. 원문이 더 필요하면 Claude Code에게 요약 요청 |
| 스튜디오 화면 | 사용자의 Mac에서만 열림(localhost). 클라우드 에이전트는 코드로만 작업 |
| 매니저(서브에이전트 분배) | Claude Code 전용. Codex는 페이지·칼럼 작업만 |
| 운영 데이터(CRM·상담·수강료) | `.studio/`에만 있음. 두 에이전트 모두 브랜딩 작업에 쓰지 않음 |

## 규칙
- 한 작업 폴더는 한 번에 한 에이전트만 고칩니다. 작업판에 "작업 중"인 폴더는 건드리지 않습니다.
- 사실·숫자는 출처를 적습니다. 확인 못 한 것은 `[확인 필요]`로 비워 둡니다. 지어내지 않습니다.
- 공개 저장소입니다. 수강료·정원·매출·원생 정보·내부 문서 원문은 이 폴더에 넣지 않습니다.
- 글은 `content/style/voice.md`, 비주얼은 `tools/studio/brand-visual.md`를 따릅니다.
