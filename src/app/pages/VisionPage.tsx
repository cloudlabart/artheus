/**
 * Vision — ARTHEUS Design Kit v2 에디토리얼 리빌드
 * 풀스크린 히어로 · 스탯 바 · 스토리 2단 · 가치 그리드
 */
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';
import { InstagramConsultButton } from '../components/InstagramConsultButton';
import { go } from '../nav';

export function VisionPage() {
  const { content } = useSiteContent();

  const timeline = (() => {
    try { const v = (content as any).vision_timeline; if (Array.isArray(v)) return v; return JSON.parse(v); } catch { return []; }
  })();

  const stats = [
    { num: content.vision_stat1_num, label: content.vision_stat1_label },
    { num: content.vision_stat2_num, label: content.vision_stat2_label },
    { num: content.vision_stat3_num, label: content.vision_stat3_label },
    { num: content.vision_stat4_num, label: content.vision_stat4_label },
  ];

  const values = [
    { title: content.vision_value1_title, desc: content.vision_value1_desc },
    { title: content.vision_value2_title, desc: content.vision_value2_desc },
    { title: content.vision_value3_title, desc: content.vision_value3_desc },
    { title: content.vision_value4_title, desc: content.vision_value4_desc },
  ];

  return (
    <div className="min-h-screen text-[#F3F0EA]">

      {/* ═══ 1. 풀스크린 에디토리얼 히어로 ═══ */}
      <section className="relative min-h-[100svh] flex flex-col">
        {/* 배경 사진 */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/uploads/20261124-105231-파우더-블루-코트-생생한-한-점-0os2.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F33] via-[#0A1F33]/55 to-[#0A1F33]/20" />
        </div>

        {/* 코너 마크 */}
        <div className="absolute top-[88px] left-5 sm:left-8 w-6 h-6 border-t border-l border-[#7BBDD8]/20 pointer-events-none" />
        <div className="absolute top-[88px] right-5 sm:right-8 w-6 h-6 border-t border-r border-[#7BBDD8]/20 pointer-events-none" />

        {/* 텍스트 — 왼쪽 하단 에디토리얼 배치 */}
        <div className="relative z-10 flex-1 flex items-end">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 w-full pb-14 sm:pb-20">
            <motion.p
              className="text-[10px] font-black tracking-[0.28em] text-[#A9C5D9]/50 uppercase mb-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              Vision · Acting Studio
            </motion.p>

            <motion.h1
              className="keep-ko text-[clamp(3rem,9vw,7rem)] font-black leading-[0.92] tracking-[-0.045em] text-[#F3F0EA]"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              {content.vision_headline || '내가 이해한\n장면을 내\n연기로.'}
            </motion.h1>

            <motion.p
              className="keep-ko mt-5 text-base sm:text-[17px] leading-[1.8] text-[#8CADC8]/70 max-w-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
            >
              {content.vision_text}
            </motion.p>
          </div>
        </div>

        {/* 스크롤 힌트 */}
        <motion.div
          className="relative z-10 flex justify-center pb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[9px] font-bold tracking-[0.25em] text-[#A9C5D9]/30 uppercase">Scroll</span>
            <div className="w-px h-8 bg-gradient-to-b from-[#A9C5D9]/30 to-transparent" />
          </div>
        </motion.div>
      </section>


      {/* ═══ 2. 스탯 바 — 에디토리얼 스트라이프 ═══ */}
      <section className="border-y border-[#7BBDD8]/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <dl className="grid grid-cols-2 md:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ y: 16 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.55 }}
                className={`text-center py-10 sm:py-14 ${i > 0 ? 'border-l border-[#7BBDD8]/10' : ''}`}
              >
                <dd className="text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[-0.04em] text-[#F3F0EA] leading-none">
                  {s.num}
                </dd>
                <dt className="keep-ko block mt-2 text-[10px] font-bold text-[#A9C5D9]/45 tracking-[0.15em] uppercase mt-3">
                  {s.label}
                </dt>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>


      {/* ═══ 3. 스토리 — 에디토리얼 2단 ═══ */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 sm:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-20 items-start">

          {/* 왼쪽: 이미지 (라임볼 코트) */}
          <motion.div
            className="relative overflow-hidden rounded-2xl"
            initial={{ scale: 0.96 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
          >
            <img
              src="/uploads/20261124-105219-아르테우스-하늘과-코트의-리듬-g8vm.png"
              alt="아터스 — 하늘과 코트의 리듬"
              className="w-full aspect-[4/3] object-cover"
              draggable={false}
            />
            {/* 에디토리얼 태그 */}
            <div className="absolute top-4 left-4 px-3 py-1.5 bg-[#0A1F33]/60 backdrop-blur-sm rounded-full">
              <span className="text-[9px] font-black tracking-[0.22em] text-[#A9C5D9]/70 uppercase">Our Story</span>
            </div>
          </motion.div>

          {/* 오른쪽: 텍스트 */}
          <motion.div
            initial={{ y: 24 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:pt-4"
          >
            <span className="court-label block mb-4">왜 아터스인가</span>
            <h2 className="keep-ko text-[clamp(1.6rem,3.5vw,2.6rem)] font-black leading-[1.18] tracking-[-0.03em] text-[#F3F0EA]">
              장면을 읽는 힘,<br />나에게 맞는 연기를.
            </h2>
            <div className="mt-8 h-px bg-[#7BBDD8]/12" />
            <p className="keep-ko mt-8 text-[15px] sm:text-base leading-[1.95] text-[#8CADC8]/75 whitespace-pre-line">
              {content.vision_story}
            </p>
            <button
              type="button"
              onClick={() => go('programs')}
              className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-[#A9C5D9]/65 hover:text-[#F3F0EA] transition-colors"
            >
              프로그램 보기 <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      </section>


      {/* ═══ 4. 에디토리얼 구분선 ═══ */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-[#7BBDD8]/10" />
          <div className="w-1.5 h-1.5 rounded-full bg-[#C9D63E]" aria-hidden="true" />
          <span className="text-[9px] font-black tracking-[0.3em] text-[#A9C5D9]/25 uppercase">Core Values</span>
          <div className="flex-1 h-px bg-[#7BBDD8]/10" />
        </div>
      </div>


      {/* ═══ 5. 핵심 가치 그리드 ═══ */}
      <section className="border-t border-[#7BBDD8]/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <span className="court-label block mb-10">Core Values</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {values.map((v, i) => (
              <motion.div
                key={i}
                initial={{ y: 24 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.65 }}
                className="court-grid-cell"
              >
                <span className="text-[52px] font-black tracking-[-0.04em] text-[#A9C5D9]/8 leading-none select-none">0{i + 1}</span>
                <h3 className="keep-ko mt-2 text-lg sm:text-xl font-black text-[#F3F0EA] leading-[1.3] tracking-tight">{v.title}</h3>
                <p className="keep-ko mt-3 text-[14px] sm:text-[15px] leading-[1.85] text-[#8CADC8]/65">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ═══ 6. 타임라인 ═══ */}
      {timeline.length > 0 && (
        <section className="border-t border-[#7BBDD8]/10">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <span className="court-label block mb-10">Timeline</span>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {timeline.map((t: { year: string; event: string; detail: string }, i: number) => (
                <motion.div
                  key={i}
                  initial={{ y: 16 }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className="court-card p-6 sm:p-8"
                >
                  <p className="text-[44px] font-black tracking-[-0.04em] text-[#A9C5D9]/12 leading-none select-none">{t.year}</p>
                  <h3 className="keep-ko mt-2 text-base sm:text-lg font-bold text-[#F3F0EA] leading-snug">{t.event}</h3>
                  <p className="keep-ko mt-2 text-[13px] leading-[1.75] text-[#8CADC8]/65">{t.detail}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}


      {/* ═══ 7. CTA — 라임 단독 ═══ */}
      <section className="border-t border-[#7BBDD8]/10 py-24 sm:py-36 px-5 sm:px-8 relative overflow-hidden">
        {/* 배경 이미지 (어두운 오버레이) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            src="/uploads/20261128-104822-T06_03-6h8j.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-10"
          />
        </div>
        <motion.div
          className="relative z-10 max-w-[680px] mx-auto text-center"
          initial={{ y: 20 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* 코트 모서리 */}
          <div className="absolute -top-8 -left-8 sm:-top-12 sm:-left-12 w-6 h-6 border-t border-l border-[#7BBDD8]/18" />
          <div className="absolute -top-8 -right-8 sm:-top-12 sm:-right-12 w-6 h-6 border-t border-r border-[#7BBDD8]/18" />
          <div className="absolute -bottom-8 -left-8 sm:-bottom-12 sm:-left-12 w-6 h-6 border-b border-l border-[#7BBDD8]/18" />
          <div className="absolute -bottom-8 -right-8 sm:-bottom-12 sm:-right-12 w-6 h-6 border-b border-r border-[#7BBDD8]/18" />

          <span className="court-label">Get Started</span>
          <h2 className="keep-ko mt-4 text-[clamp(1.6rem,4vw,2.8rem)] font-black leading-[1.2] tracking-[-0.03em] text-[#F3F0EA]">
            artheus와 함께<br />시작하세요.
          </h2>
          <div className="w-6 h-px bg-[#7BBDD8]/20 mx-auto my-6" />
          <p className="keep-ko text-sm sm:text-base leading-[1.75] text-[#8CADC8]/55">
            인스타그램 DM으로 상담을 시작할 수 있습니다.
          </p>
          <div className="mt-10 flex justify-center">
            <InstagramConsultButton
              location="vision_cta"
              label="상담 문의하기"
              tone="on-blue"
              className="px-9 py-3.5 !bg-[#C9D63E] !text-[#0A1F33] hover:!bg-[#D7EA42] font-black border-0"
            />
          </div>
        </motion.div>
      </section>
    </div>
  );
}
