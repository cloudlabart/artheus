// 공식 채널
export const INSTAGRAM_URL = 'https://www.instagram.com/artheus_act/';
export const INSTAGRAM_HANDLE = '@artheus_act';

// 기본 상담 채널: 카카오톡 채널 (2026-12-05 결정). 채널 주소(https://pf.kakao.com/_xxxx)를 넣으면
// 모든 상담 버튼·퀵메뉴·푸터가 카카오톡으로 갑니다. 비우면 인스타그램 DM으로 돌아갑니다.
export const KAKAO_CHANNEL_URL = 'https://pf.kakao.com/_xhxbNxeX';
export const CONSULT_URL = KAKAO_CHANNEL_URL || INSTAGRAM_URL;
export const CONSULT_DEST = KAKAO_CHANNEL_URL ? 'kakao_channel' : 'instagram_dm';
