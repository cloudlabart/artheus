/**
 * Coaches — ARTHEUS Design Kit v2 에디토리얼 리빌드
 * 풀스크린 히어로 · 에디토리얼 가로 스트립 레이아웃
 */
import { useState } from 'react';
import { motion } from 'motion/react';
import { useData, type Coach } from '../contexts/DataContext';
import { InstagramConsultButton } from '../components/InstagramConsultButton';

const SPECIALTY_LABEL: Record<string, string> = {
  ACTING: '연기',
  MUSICAL: '뮤지컬',
  MOVEMENT: '무브먼트',
  VOCAL: '보컬',
};

function CoachStrip({ coach, idx }: { coach: Coach; idx: number }) {
  const [imgError, setImgError] = useState(false);
  const career: string[] = (() => {
    const raw = coach.career;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string' && raw.trim()) return raw.split(/[\n/]/).map((s) => s.trim()).filter(Boolean);
    return [];
  })();
  const photoUrl = coach.photoUrl || '';
  const specialtyLabel = SPECIALTY_LABEL[coach.specialty ?? ''] || coach.specialty || '';

  return (
    <motion.article
      initial={{ y: 20 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.08, duration: 0.65 }}
      className="border-b border-[#7BBDD8]/10 last:border-b-0"
      aria-labelledby={`coach-${coach.id}-name`}
    >
      <div className="py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-[260px_1fr_1fr] gap-8 lg:gap-12 items-start">

        {/* 사진 + 기본 정보 */}
        <div className="flex lg:flex-col items-center lg:items-start gap-6 lg:gap-5">
          {/* 사진 */}
          <div className="w-20 h-24 sm:w-24 sm:h-28 lg:w-full lg:h-auto lg:aspect-[3/4] rounded-xl lg:rounded-2xl overflow-hidden shrink-0 border border-[#A9C5D9]/12 bg-[#1A3A58] flex items-center justify-center">
            {photoUrl && !imgError ? (
              <img
                src={photoUrl}
                alt={coach.nameKo ?? ''}
                className="w-full h-full object-cover object-[50%_15%]"
                onError={() => setImgError(true)}
              />
            ) : (
              <span className="text-3xl lg:text-5xl font-black text-[#F3F0EA]/30" aria-hidden="true">
                {(coach.nameKo ?? '')[0]}
              </span>
            )}
          </div>

          {/* 이름 (모바일용) */}
          <div className="lg:hidden">
            <span className="court-label block mb-1">{specialtyLabel} Coach</span>
            <h2 id={`coach-${coach.id}-name`} className="text-2xl font-black text-[#F3F0EA] tracking-[-0.02em]">
              {coach.nameKo}
            </h2>
            <p className="text-xs text-[#A9C5D9]/50 mt-1 tracking-wider uppercase">{coach.nameEn}</p>
          </div>
        </div>

        {/* 이름 + 약력 (데스크톱) */}
        <div>
          {/* 이름 — 데스크톱 전용 */}
          <div className="hidden lg:block">
            <span className="court-label block mb-2">{specialtyLabel} Coach</span>
            <h2 id={`coach-${coach.id}-name`} className="text-3xl sm:text-4xl font-black text-[#F3F0EA] tracking-[-0.025em] leading-tight">
              {coach.nameKo}
            </h2>
            <p className="text-xs text-[#A9C5D9]/45 mt-2 tracking-[0.15em] uppercase">{coach.nameEn}</p>
          </div>

          {/* 약력 리스트 */}
          {career.length > 0 && (
            <ul className={`space-y-2.5 ${''} lg:mt-8`}>
              {career.map((line) => (
                <li key={line} className="keep-ko flex items-start gap-3 text-[13px] sm:text-[14px] leading-[1.7] text-[#8CADC8]/60">
                  <span aria-hidden="true" className="mt-[9px] w-3 h-px bg-[#A9C5D9]/30 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 소개 텍스트 */}
        {coach.bio && (
          <div>
            <p className="keep-ko text-[14px] sm:text-[15px] leading-[1.9] text-[#8CADC8]/75">
              {coach.bio}
            </p>
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function CoachesPage() {
  const { coaches } = useData();
  const sorted = [...coaches].sort((a, b) => {
    const oa = typeof (a as any).displayOrder === 'number' ? (a as any).displayOrder : 99;
    const ob = typeof (b as any).displayOrder === 'number' ? (b as any).displayOrder : 99;
    return oa - ob;
  });

  return (
    <div className="min-h-screen text-[#F3F0EA]">

      {/* ═══ 1. 풀스크린 에디토리얼 히어로 ═══ */}
      <section className="relative min-h-[80svh] sm:min-h-[70svh] flex flex-col">
        {/* 배경 사진 */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/uploads/20261124-105259-ARTHEUS_sport_10-dtkt.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F33] via-[#0A1F33]/50 to-[#0A1F33]/15" />
        </div>

        {/* 코너 마크 */}
        <div className="absolute top-[88px] left-5 sm:left-8 w-6 h-6 border-t border-l border-[#7BBDD8]/20 pointer-events-none" />
        <div className="absolute top-[88px] right-5 sm:right-8 w-6 h-6 border-t border-r border-[#7BBDD8]/20 pointer-events-none" />

        {/* 텍스트 */}
        <div className="relative z-10 flex-1 flex items-end">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 w-full pb-14 sm:pb-20">
            <motion.p
              className="text-[10px] font-black tracking-[0.28em] text-[#A9C5D9]/50 uppercase mb-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              Coaches · Acting Studio
            </motion.p>
            <motion.h1
              className="text-[clamp(3rem,8vw,6.5rem)] font-black leading-[0.92] tracking-[-0.045em] text-[#F3F0EA]"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              코치진
            </motion.h1>
            <motion.p
              className="keep-ko mt-5 text-base sm:text-lg leading-[1.75] text-[#8CADC8]/65 max-w-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
            >
              현장 출신 전문 강사진이 각자의 영역에서 함께합니다.
            </motion.p>
          </div>
        </div>
      </section>


      {/* ═══ 2. 코치 에디토리얼 스트립 목록 ═══ */}
      <section className="border-t border-[#7BBDD8]/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          {sorted.length > 0 ? (
            sorted.map((coach, idx) => (
              <CoachStrip key={coach.id} coach={coach} idx={idx} />
            ))
          ) : (
            /* 빈 상태 */
            <div className="py-20 text-center">
              <p className="text-[#8CADC8]/50 text-sm">코치 정보를 불러오는 중입니다.</p>
            </div>
          )}
        </div>
      </section>


      {/* ═══ 3. CTA ═══ */}
      <section className="border-t border-[#7BBDD8]/10 py-20 sm:py-32 px-5 sm:px-8">
        <motion.div
          className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8"
          initial={{ y: 20 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div>
            <span className="court-label block mb-3">Get Started</span>
            <h2 className="keep-ko text-[clamp(1.4rem,3vw,2.2rem)] font-black leading-[1.2] tracking-[-0.03em] text-[#F3F0EA]">
              코치진과 직접 상담하세요.
            </h2>
            <p className="keep-ko mt-3 text-sm sm:text-base leading-[1.7] text-[#8CADC8]/55">
              인스타그램 DM으로 궁금한 점을 보내주세요.
            </p>
          </div>
          <InstagramConsultButton
            location="coaches_cta"
            label="상담 문의하기"
            tone="on-blue"
            className="shrink-0 px-9 py-3.5 !bg-[#C9D63E] !text-[#0A1F33] hover:!bg-[#D7EA42] font-black border-0"
          />
        </motion.div>
      </section>
    </div>
  );
}
