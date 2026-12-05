/**
 * useSiteContent — 사이트 문구(히어로·비전·연락처)
 * 기존 사이트 관리자에서 저장했던 값을 src/content/site.json 으로 옮겨 왔습니다(서버 연결 없음).
 * AdminPanel의 SiteContentSection에서 저장한 값을 프론트엔드에 반영합니다.
 *
 * 저장 키 구조: KV `site_content:main` → {
 *   hero_title, hero_sub, hero_keywords,
 *   vision_text,
 *   contact_email, contact_phone, contact_address
 * }
 */
import content from '../../content/site.json';

// 관리자가 입력하지 않았을 때 사용하는 기본값
export const SITE_DEFAULTS = {
  // 홈 히어로
  hero_title:      '끊임없이 호흡하는',
  hero_sub:        '배우와 코치, 모두가 성장하는 깊이 있는 공간',
  hero_keywords:   '몰입하는, 본질적인, 실전같은, 진실한',

  // 비전 페이지
  vision_headline: '본질을 다루는\n액팅 스튜디오',
  vision_text:     '우리는 단순히 연기를 가르치는 것이 아니라, 배우 개개인의 본질과 진실성을 발견하고 키워나가는 것을 목표로 합니다.',
  vision_value1_title: '배우 윤리',
  vision_value1_desc:  '연기는 다른 사람의 삶을 빌려 오는 일입니다. 그래서 인물을 함부로 판단하지 않고, 함께하는 배우의 몸과 마음을 안전하게 지키고, 약속한 시간과 연습을 지킵니다. 무대 위의 자유는 이 약속 위에서 나옵니다.',
  vision_value2_title: '인물로서 호흡하기',
  vision_value2_desc:  '대사를 외우는 데서 멈추지 않습니다. 인물이 원하는 것과 그것을 가로막는 것을 읽고, 그 사람의 숨으로 장면을 삽니다. 말하기 전에 듣고, 듣기 전에 상대를 봅니다.',
  vision_value3_title: '나로부터 출발하는 연기',
  vision_value3_desc:  '남의 연기를 따라 하지 않습니다. 내 경험과 말투와 몸이 장면에서 어떻게 쓰이는지 알고, 진정성 있는 연기와 그것을 받치는 테크닉을 함께 채워 자기만의 연기를 찾습니다.',
  vision_value4_title: '만남',
  vision_value4_desc:  '연기는 혼자 완성되지 않습니다. 코치와 배우, 배우와 배우, 배우와 인물이 마주할 때 연기가 생깁니다. 다른 사람이 되어 보는 만남은 그 사람을 이해하고 안아 주는 마음으로 이어집니다.',
  vision_story:    '2018년, 우리는 "진짜 연기"란 무엇인가라는 질문에서 시작했습니다.\n수많은 연기 학원과 워크숍이 존재하지만, 정작 배우 개개인의 본질을 다루고 체계적으로 성장시키는 곳은 드물었습니다.\n우리는 단기적인 입시 합격이나 오디션 통과가 아닌, 평생 배우로 살아갈 수 있는 진정한 힘을 키우는 것에 집중하기로 했습니다.',
  vision_timeline:     JSON.stringify([
    { year: '2018', event: 'LAB 설립', detail: 'ARTHEUS 시작, 코치 4명, 학생 12명으로 시작' },
    { year: '2022', event: 'Lab.',     detail: '첫 번째 개인 맞춤 연기 진단 시스템 런칭' },
    { year: '2024', event: '기업 교육 확장', detail: '기업 액팅 워크숍 및 리더십 프로그램 제공 시작' },
    { year: '2026', event: '통합 LAB 플랫폼', detail: '온라인-오프라인 통합 플랫폼 구축, AI 피드백 시스템 도입' },
  ]),

  // 연락처
  contact_email:   'support@c-art.co.kr',
  contact_phone:   '0507-1371-3854',
  contact_address: '서울특별시 마포구 와우산로23길 7-30 2층',
};

export type SiteContent = typeof SITE_DEFAULTS;

const merged = { ...SITE_DEFAULTS, ...Object.fromEntries(Object.entries(content.site).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])) } as SiteContent;

export function useSiteContent() {
  return { content: merged, loading: false };
}
