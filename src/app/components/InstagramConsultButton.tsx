import { ArrowRight } from 'lucide-react';
import { CONSULT_URL, CONSULT_DEST } from '../data/siteLinks';

/**
 * 상담 버튼 클릭 기록.
 * - 'outbound_click'(상담 채널 이동 클릭)만 기록하며 실제 문의·상담·등록 수로 집계하지 않습니다.
 * - 이벤트 이름은 GTM 설정을 깨지 않도록 그대로 두고, 어디로 갔는지는 destination(kakao_channel|instagram_dm)으로 구분합니다.
 * - gtag가 있으면 gtag만 호출해 dataLayer 이중 적재를 방지합니다.
 */
export function trackConsultClick(location: string) {
  try {
    const w = window as any;
    const payload = {
      click_location: location,
      action_type: 'outbound_click',
      destination: CONSULT_DEST,
    };
    if (typeof w.gtag === 'function') {
      w.gtag('event', 'instagram_consult_click', payload);
    } else if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: 'instagram_consult_click', ...payload });
    }
    window.dispatchEvent(new CustomEvent('artheus:consult-click', { detail: payload }));
  } catch {
    /* 분석 실패는 사용자 동작에 영향을 주지 않음 */
  }
}

/** 기본 상담 채널(카카오톡, 주소가 없으면 인스타그램)을 새 탭으로 여는 헬퍼 */
export function openInstagramConsult(location: string) {
  trackConsultClick(location);
  window.open(CONSULT_URL, '_blank', 'noopener,noreferrer');
}

type Props = {
  location: string;
  label?: string;
  tone?: 'on-blue' | 'on-light';
  showArrow?: boolean;
  className?: string;
};

export function InstagramConsultButton({
  location,
  label = '내 연기 상담하기',
  tone = 'on-blue',
  showArrow = true,
  className = '',
}: Props) {
  const base =
    'inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 rounded-full text-base font-semibold ' +
    'transition-colors duration-200 ';
  const palette =
    tone === 'on-blue'
      ? 'bg-[#F3F0EA] text-[#153956] hover:bg-white'
      : 'bg-[#153956] text-[#F3F0EA] hover:bg-[#2D5E88]';
  return (
    <a
      href={CONSULT_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackConsultClick(location)}
      className={`${base}${palette} ${className}`}
    >
      <span>{label}</span>
      {showArrow && <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </a>
  );
}
