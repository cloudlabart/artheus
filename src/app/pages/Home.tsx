/**
 * Home — ARTHEUS Design Kit v2 기반 에디토리얼 리빌드
 * 풀스크린 히어로 · 비대칭 갤러리 · 라임 단독 액센트
 */
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { go } from '../nav';
import { InstagramConsultButton } from '../components/InstagramConsultButton';

const NAV_CARDS = [
  { num: '01', label: 'Vision',   desc: '비전과 방향',    key: 'vision'   },
  { num: '02', label: 'Program',  desc: '입시 · 성인 · 전문', key: 'programs' },
  { num: '03', label: 'Coaches',  desc: '코치진 소개',    key: 'coaches'  },
  { num: '04', label: 'LAB',      desc: '연구와 워크숍',  key: 'lab'      },
  { num: '05', label: 'Contact',  desc: '상담 · 문의',    key: 'contact'  },
] as const;

const PHILOSOPHY = [
  { num: '01', title: '호흡은 모든 표현의 근원이다',     desc: '감정과 기술의 균형, 효율적인 훈련 방법으로 배우의 본질을 끌어냅니다.' },
  { num: '02', title: '분석은 훈련을 더 명확하게 만든다', desc: '체계적 분석을 통해 각자의 강점과 약점을 파악하고 맞춤형 성장을 지원합니다.' },
  { num: '03', title: '반복은 배우를 드러낸다',          desc: '의미 있는 반복을 통해 기술을 체화하고, 자연스러운 표현력을 만듭니다.' },
  { num: '04', title: '혼자가 아닌, 함께의 예술',        desc: '동료 배우, 코치와 함께하는 피드백과 협업으로 더 깊은 성장을 만들어갑니다.' },
] as const;

/* 갤러리 — 피처 1장 + 서브 3장 */
const GALLERY_FEATURED = {
  src: '/uploads/20261128-104830-T09_02-n2kv.png',
  alt: '아터스 — 테니스 코트 위 훈련 순간들',
  label: 'THE COURT',
};
const GALLERY_SUB = [
  { src: '/uploads/20261128-104852-T30_01-xij6.png', alt: '아터스 — 화이트 라켓, 연습의 준비', label: 'PREPARE' },
  { src: '/uploads/20261128-104849-T29_01-j44o.png', alt: '아터스 — 라임 볼과 운동화, 훈련의 시작', label: 'BEGIN' },
  { src: '/uploads/20261128-104845-T25_01-ao6f.png', alt: '아터스 — 라켓을 쥔 손, 반응의 순간', label: 'REACT' },
];

export function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });

  /* 코트 라인 애니메이션 */
  const borderInset   = useTransform(scrollYProgress, [0, 0.2, 0.6, 1], [5, 3, 1.5, 0]);
  const borderOpacity = useTransform(scrollYProgress, [0, 0.15], [0.9, 0.5]);
  const netY          = useTransform(scrollYProgress, [0, 0.25, 0.6, 1], ['50%', '38%', '22%', '12%']);
  const netOpacity    = useTransform(scrollYProgress, [0, 0.4, 0.8], [0.35, 0.25, 0.1]);
  const centerX       = useTransform(scrollYProgress, [0, 0.35, 0.8], ['50%', '35%', '18%']);
  const centerOpacity = useTransform(scrollYProgress, [0, 0.6], [0.3, 0.1]);
  const diagOpacity   = useTransform(scrollYProgress, [0, 0.18, 0.4], [0.1, 0.06, 0]);

  return (
    <div ref={containerRef} className="court-page relative text-[#F3F0EA]">

      {/* ═══ 코트 라인 시스템 ═══ */}
      <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
        <motion.div
          className="absolute border border-[#7BBDD8]/20"
          style={{
            top:    useTransform(borderInset, v => `${v}%`),
            left:   useTransform(borderInset, v => `${v}%`),
            right:  useTransform(borderInset, v => `${v}%`),
            bottom: useTransform(borderInset, v => `${v}%`),
            opacity: borderOpacity,
          }}
        />
        <motion.div className="absolute left-0 right-0 h-px bg-[#7BBDD8]" style={{ top: netY, opacity: netOpacity }} />
        <motion.div className="absolute top-0 bottom-0 w-px bg-[#7BBDD8]" style={{ left: centerX, opacity: centerOpacity }} />
        <div className="absolute top-[4.5%] left-[4.5%] sm:top-[5%] sm:left-[5%]   w-8 h-8 sm:w-14 sm:h-14 border-t-[1.5px] border-l-[1.5px] border-[#7BBDD8]/20" />
        <div className="absolute top-[4.5%] right-[4.5%] sm:top-[5%] sm:right-[5%]  w-8 h-8 sm:w-14 sm:h-14 border-t-[1.5px] border-r-[1.5px] border-[#7BBDD8]/20" />
        <div className="absolute bottom-[4.5%] left-[4.5%] sm:bottom-[5%] sm:left-[5%]  w-8 h-8 sm:w-14 sm:h-14 border-b-[1.5px] border-l-[1.5px] border-[#7BBDD8]/20" />
        <div className="absolute bottom-[4.5%] right-[4.5%] sm:bottom-[5%] sm:right-[5%] w-8 h-8 sm:w-14 sm:h-14 border-b-[1.5px] border-r-[1.5px] border-[#7BBDD8]/20" />
        <motion.div className="absolute inset-0" style={{ opacity: diagOpacity }}>
          <div className="absolute top-0 left-0 w-[141%] h-px bg-[#7BBDD8]/25 origin-top-left rotate-[26.57deg]" />
          <div className="absolute bottom-0 left-0 w-[141%] h-px bg-[#7BBDD8]/25 origin-bottom-left -rotate-[26.57deg]" />
        </motion.div>
      </div>


      {/* ═══ 섹션 1 — 풀스크린 에디토리얼 히어로 ═══ */}
      <section aria-labelledby="hero-heading" className="relative z-10 min-h-[100svh] flex flex-col">

        {/* 풀 블리드 배경 사진 */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/uploads/20261128-104842-T26_01-75ef.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          {/* 모바일: 아래→위 그라데이션 */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F33] via-[#0A1F33]/65 to-[#0A1F33]/25 lg:hidden" />
          {/* 데스크톱: 오른쪽→왼쪽 (텍스트 패널) + 위 아래 */}
          <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#0A1F33] via-[#0A1F33]/70 to-transparent" />
          <div className="absolute inset-0 hidden lg:block bg-gradient-to-b from-[#0A1F33]/50 via-transparent to-[#0A1F33]" />
        </div>

        {/* 히어로 텍스트 — 왼쪽 하단 에디토리얼 배치 */}
        <div className="relative z-10 flex-1 flex items-end">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 w-full pb-10 sm:pb-14">

            <motion.p
              className="text-[10px] font-black tracking-[0.28em] text-[#A9C5D9]/50 uppercase mb-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.9 }}
            >
              Acting Studio · Seoul · Mangwon
            </motion.p>

            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="block text-[clamp(3.8rem,11vw,8.5rem)] font-black leading-[0.88] tracking-[-0.05em] text-[#F3F0EA]">
                artheus
              </span>
            </motion.h1>

            <div className="mt-6 sm:mt-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 lg:gap-16">
              <div>
                <motion.h2
                  className="keep-ko text-[clamp(1.25rem,2.8vw,2.1rem)] font-black leading-[1.25] tracking-[-0.025em] text-[#F3F0EA]/90"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.9 }}
                >
                  몸으로 배우고,<br />장면으로 말하다.
                </motion.h2>
                <motion.p
                  className="keep-ko mt-3 text-sm sm:text-base leading-[1.75] text-[#8CADC8]/65 max-w-xs"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                >
                  연기, 움직임, 목소리, 나의 표현을 발견하는 곳
                </motion.p>
              </div>

              <motion.div
                className="flex flex-wrap items-center gap-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0, duration: 0.7 }}
              >
                {/* 라임 — 단독 포인트 */}
                <InstagramConsultButton
                  location="home_hero_cta"
                  label="상담하기"
                  tone="on-blue"
                  className="px-7 py-3 !bg-[#C9D63E] !text-[#0A1F33] hover:!bg-[#D7EA42] font-black border-0"
                />
                <button
                  type="button"
                  onClick={() => go('programs')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-[#F3F0EA]/20 text-[#F3F0EA]/75 text-sm font-semibold hover:bg-[#F3F0EA]/8 transition-colors"
                >
                  프로그램 보기
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            </div>
          </div>
        </div>

        {/* 하단 네비 카드 */}
        <motion.nav
          aria-label="주요 메뉴"
          className="relative z-10 border-t border-[#7BBDD8]/12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.7 }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {NAV_CARDS.map((card, idx) => (
              <button
                key={card.key}
                onClick={() => go(card.key as Parameters<typeof go>[0])}
                className={`court-nav-card group text-left${idx === NAV_CARDS.length - 1 ? ' col-span-2 sm:col-span-1' : ''}`}
              >
                <span className="text-[11px] font-bold tracking-[0.15em] text-[#A9C5D9]/35 group-hover:text-[#A9C5D9]/65 transition-colors">
                  {card.num}
                </span>
                <span className="block mt-2 text-base sm:text-lg font-black text-[#F3F0EA] group-hover:text-[#A9C5D9] transition-colors tracking-tight">
                  {card.label}
                </span>
                <span className="keep-ko block mt-0.5 text-[11px] text-[#8CADC8]/45 group-hover:text-[#8CADC8]/75 transition-colors">
                  {card.desc}
                </span>
              </button>
            ))}
          </div>
        </motion.nav>
      </section>


      {/* ═══ 섹션 2 — 비전 ═══ */}
      <section className="relative z-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-24 sm:py-36">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-20 items-center">

            <motion.div
              initial={{ y: 32 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="court-label block mb-4">Vision</span>
              <h2 className="keep-ko text-[clamp(1.6rem,4vw,3rem)] font-black leading-[1.18] tracking-[-0.03em] text-[#F3F0EA]">
                내가 이해한 장면을<br />내 연기로 만들어가도록.
              </h2>
              <p className="keep-ko mt-6 text-base sm:text-[17px] leading-[1.85] text-[#8CADC8]/75">
                장면을 읽는 기준, 연습을 고치는 방법,<br />나에게 맞는 표현을 찾아갑니다.
              </p>
              <button
                type="button"
                onClick={() => go('vision')}
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#A9C5D9]/70 hover:text-[#F3F0EA] transition-colors"
              >
                자세히 보기 <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </motion.div>

            <motion.div
              className="relative overflow-hidden rounded-2xl"
              initial={{ scale: 0.96 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src="/uploads/20261128-104822-T06_03-6h8j.png"
                alt="아터스 — 블루 코트 위 라임볼, 반응을 기다리는 순간"
                className="w-full aspect-[4/3] object-cover object-left-bottom"
                draggable={false}
              />
              {/* 오른쪽 하단 에디토리얼 태그 */}
              <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#0A1F33]/70 backdrop-blur-sm rounded-full">
                <span className="text-[9px] font-black tracking-[0.2em] text-[#A9C5D9]/70 uppercase">True Presence.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      {/* ═══ 섹션 3 — 에디토리얼 구분선 ═══ */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-[#7BBDD8]/12" />
          <div className="w-2 h-2 rounded-full bg-[#C9D63E]" aria-hidden="true" />
          <span className="text-[9px] font-black tracking-[0.3em] text-[#A9C5D9]/30 uppercase">Artheus Acting Studio</span>
          <div className="flex-1 h-px bg-[#7BBDD8]/12" />
        </div>
      </div>


      {/* ═══ 섹션 4 — 철학 그리드 ═══ */}
      <section className="relative z-10 py-20 sm:py-28 px-5 sm:px-8">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {PHILOSOPHY.map((item, i) => (
              <motion.div
                key={item.num}
                initial={{ y: 24 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.65 }}
                className="court-grid-cell"
              >
                <span className="text-[11px] font-bold tracking-[0.15em] text-[#A9C5D9]/35">{item.num}</span>
                <h3 className="keep-ko mt-3 text-xl sm:text-2xl font-black text-[#F3F0EA] leading-snug tracking-tight">{item.title}</h3>
                <p className="keep-ko mt-3 text-sm leading-[1.75] text-[#8CADC8]/65">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ═══ 섹션 5 — 에디토리얼 갤러리 ═══ */}
      <section className="relative z-10 py-10 sm:py-16 px-5 sm:px-8">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-baseline justify-between mb-5 sm:mb-6">
            <span className="court-label">Studio</span>
            <span className="text-[11px] font-bold tracking-[0.15em] text-[#A9C5D9]/30 uppercase">2024 — Seoul</span>
          </div>

          {/* 데스크톱: 피처 1장 + 서브 3장 비대칭 */}
          <div className="hidden lg:grid lg:grid-cols-[2fr_1fr] lg:grid-rows-[1fr_1fr_1fr] gap-3 h-[640px]">

            {/* 피처 — 왼쪽, 풀 하이트 */}
            <motion.div
              className="group row-span-3 relative rounded-2xl overflow-hidden bg-[#0F2D47]"
              initial={{ x: -20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img
                src={GALLERY_FEATURED.src}
                alt={GALLERY_FEATURED.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F33]/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5">
                <span className="text-[10px] font-black tracking-[0.25em] text-[#A9C5D9]/60 uppercase">{GALLERY_FEATURED.label}</span>
              </div>
            </motion.div>

            {/* 서브 3장 — 오른쪽 스택 */}
            {GALLERY_SUB.map((img, i) => (
              <motion.div
                key={i}
                className="group relative rounded-2xl overflow-hidden bg-[#0F2D47]"
                initial={{ x: 20 }}
                whileInView={{ x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.7 }}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F33]/60 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <span className="text-[9px] font-black tracking-[0.22em] text-[#A9C5D9]/55 uppercase">{img.label}</span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* 모바일: 2×2 그리드 */}
          <div className="grid grid-cols-2 gap-3 lg:hidden">
            {[GALLERY_FEATURED, ...GALLERY_SUB].map((img, i) => (
              <motion.div
                key={i}
                className="group relative rounded-2xl overflow-hidden bg-[#0F2D47]"
                initial={{ y: 16 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.6 }}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full aspect-[3/4] object-cover"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F33]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <span className="text-[9px] font-black tracking-[0.22em] text-[#A9C5D9]/55 uppercase">{img.label}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ═══ 섹션 6 — 숫자 ═══ */}
      <section className="relative z-10 border-t border-[#7BBDD8]/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {[
              { num: '2024', label: '설립' },
              { num: '30+',  label: '누적 합격자' },
              { num: '5명',  label: '코치진' },
              { num: '8명',  label: '소수정예 반 운영' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ y: 16 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.55 }}
                className={`text-center py-12 sm:py-16 ${i > 0 ? 'border-l border-[#7BBDD8]/10' : ''}`}
              >
                <dd className="text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[-0.04em] text-[#F3F0EA] leading-none">
                  {stat.num}
                </dd>
                <dt className="keep-ko block mt-3 text-[11px] font-semibold text-[#A9C5D9]/45 tracking-wide">
                  {stat.label}
                </dt>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>


      {/* ═══ 섹션 7 — CTA ═══ */}
      <section className="relative z-10 border-t border-[#7BBDD8]/10 py-24 sm:py-36 px-5 sm:px-8 overflow-hidden">
        {/* 배경: T24_01 슈즈 이미지 (어두운 오버레이) */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/uploads/20261128-104839-T24_01-7ay7.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center opacity-15"
          />
        </div>

        <motion.div
          className="relative z-10 max-w-[720px] mx-auto text-center"
          initial={{ y: 24 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85 }}
        >
          {/* 코트 모서리 장식 */}
          <div className="absolute -top-6 -left-6 sm:-top-10 sm:-left-10 w-5 h-5 sm:w-8 sm:h-8 border-t-[1.5px] border-l-[1.5px] border-[#7BBDD8]/20" />
          <div className="absolute -top-6 -right-6 sm:-top-10 sm:-right-10 w-5 h-5 sm:w-8 sm:h-8 border-t-[1.5px] border-r-[1.5px] border-[#7BBDD8]/20" />
          <div className="absolute -bottom-6 -left-6 sm:-bottom-10 sm:-left-10 w-5 h-5 sm:w-8 sm:h-8 border-b-[1.5px] border-l-[1.5px] border-[#7BBDD8]/20" />
          <div className="absolute -bottom-6 -right-6 sm:-bottom-10 sm:-right-10 w-5 h-5 sm:w-8 sm:h-8 border-b-[1.5px] border-r-[1.5px] border-[#7BBDD8]/20" />

          <span className="court-label">Contact</span>
          <h2 className="keep-ko mt-4 text-[clamp(1.6rem,4vw,2.8rem)] font-black leading-[1.2] tracking-[-0.03em] text-[#F3F0EA]">
            지금 연습에서 막히는<br />부분을 알려주세요.
          </h2>
          <div className="w-8 h-px bg-[#7BBDD8]/20 mx-auto my-6" />
          <p className="keep-ko text-sm sm:text-base leading-[1.75] text-[#8CADC8]/60">
            서울시 마포구 망원동 · 홍대 스튜디오
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <InstagramConsultButton
              location="home_cta"
              label="상담하기"
              tone="on-blue"
              className="px-9 py-3.5 !bg-[#C9D63E] !text-[#0A1F33] hover:!bg-[#D7EA42] border-0 font-black text-base"
            />
            <button
              type="button"
              onClick={() => go('contact')}
              className="px-9 py-3.5 rounded-full border border-[#F3F0EA]/15 text-[#A9C5D9]/70 hover:bg-[#F3F0EA]/5 transition-colors text-sm font-semibold"
            >
              문의하기
            </button>
          </div>
        </motion.div>
      </section>

      <div className="h-12 relative z-10" />
    </div>
  );
}
