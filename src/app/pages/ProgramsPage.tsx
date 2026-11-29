/**
 * Programs — ARTHEUS Design Kit v2 에디토리얼 리빌드
 * 풀스크린 히어로 · 에디토리얼 카드 목록 · 수강료 · CTA
 */
import { motion } from 'motion/react';
import { useData, type Program } from '../contexts/DataContext';
import { InstagramConsultButton } from '../components/InstagramConsultButton';

function ProgramCard({ program, idx }: { program: Program; idx: number }) {
  const lines = program.content.split('\n').filter(Boolean);
  return (
    <motion.article
      initial={{ y: 24 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (idx % 3) * 0.1, duration: 0.6 }}
      className="court-card overflow-hidden group hover:border-[#A9C5D9]/30 transition-all"
    >
      <div className={`h-1 ${program.category === 'ADMISSION' ? 'bg-[#F3F0EA]/20' : 'bg-[#A9C5D9]/25'}`} />
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <span className="court-label">{program.category}</span>
          <span className="text-[48px] font-black tracking-[-0.04em] text-[#A9C5D9]/8 leading-none">0{idx + 1}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black tracking-[-0.02em] text-[#F3F0EA]">{program.title}</h2>
        <p className="text-xs font-bold text-[#A9C5D9]/55 mt-0.5 uppercase tracking-wider">{program.tag}</p>
        <p className="keep-ko text-[15px] leading-[1.75] text-[#8CADC8]/80 mt-4 border-t border-[#7BBDD8]/10 pt-4">{program.description}</p>
        {lines.length > 0 && (
          <ul className="space-y-2 mt-4">
            {lines.map((line) => (
              <li key={line} className="keep-ko text-[14px] leading-[1.65] text-[#8CADC8]/60 flex items-start gap-3">
                <span aria-hidden="true" className="mt-2 w-4 h-px bg-[#A9C5D9]/30 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.article>
  );
}

export function ProgramsPage() {
  const { programs } = useData();
  const admission = programs.filter((p) => p.category === 'ADMISSION');
  const specialty = programs.filter((p) => p.category === 'SPECIALTY');

  return (
    <div className="min-h-screen text-[#F3F0EA]">

      {/* ═══ 1. 풀스크린 에디토리얼 히어로 ═══ */}
      <section className="relative min-h-[80svh] sm:min-h-[70svh] flex flex-col">
        {/* 배경 사진 */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/uploads/20261128-104805-T09_02-n2kv.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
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
              Programs · Acting Studio
            </motion.p>
            <motion.h1
              className="text-[clamp(3rem,8vw,6.5rem)] font-black leading-[0.92] tracking-[-0.045em] text-[#F3F0EA]"
              initial={{ y: 32 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.15, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              프로그램
            </motion.h1>
            <motion.p
              className="keep-ko mt-5 text-base sm:text-lg leading-[1.75] text-[#8CADC8]/65 max-w-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
            >
              입시반부터 전문 배우 과정까지, 목표에 맞는 클래스를 선택하세요.
            </motion.p>
          </div>
        </div>
      </section>


      {/* ═══ 2. 입시 과정 ═══ */}
      {admission.length > 0 && (
        <section className="border-t border-[#7BBDD8]/10">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
            <div className="pb-6 border-b border-[#7BBDD8]/10">
              <span className="court-label block mb-2">Admission</span>
              <h2 className="keep-ko text-2xl sm:text-[36px] font-black tracking-[-0.03em] text-[#F3F0EA]">입시 과정</h2>
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {admission.map((p, i) => <ProgramCard key={p.id} program={p} idx={i} />)}
            </div>
          </div>
        </section>
      )}


      {/* ═══ 3. 전문 과정 ═══ */}
      {specialty.length > 0 && (
        <section className="border-t border-[#7BBDD8]/10">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pb-20">
            <div className="pb-6 border-b border-[#7BBDD8]/10">
              <span className="court-label block mb-2">Specialty</span>
              <h2 className="keep-ko text-2xl sm:text-[36px] font-black tracking-[-0.03em] text-[#F3F0EA]">전문 과정</h2>
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {specialty.map((p, i) => <ProgramCard key={p.id} program={p} idx={admission.length + i} />)}
            </div>
          </div>
        </section>
      )}


      {/* ═══ 4. 수강료 ═══ */}
      <section className="border-t border-[#7BBDD8]/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-14 sm:pb-20">
          <div className="pb-6 border-b border-[#7BBDD8]/10 mb-10">
            <span className="court-label block mb-2">Tuition</span>
            <h2 className="keep-ko text-2xl sm:text-[36px] font-black tracking-[-0.03em] text-[#F3F0EA]">수강료</h2>
            <p className="keep-ko mt-2 text-sm text-[#8CADC8]/55">부가세 포함 · 재료비 별도 · 자세한 사항은 상담으로 확인하세요</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {/* 입시반 */}
            <motion.div
              initial={{ y: 24 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0, duration: 0.6 }}
              className="court-card overflow-hidden flex flex-col"
            >
              <div className="h-[3px] bg-[#A9C5D9]/30" />
              <div className="p-7 sm:p-8 flex flex-col flex-1">
                <span className="court-label mb-3">Admission</span>
                <h3 className="text-xl font-black tracking-[-0.02em] text-[#F3F0EA]">입시반</h3>
                <p className="keep-ko text-[13px] text-[#8CADC8]/55 mt-1 mb-6">고3·N수 · 대학 실기 준비 과정</p>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-[11px] font-bold text-[#A9C5D9]/50 tracking-wider">월</span>
                    <span className="text-[38px] sm:text-[44px] font-black tracking-[-0.04em] text-[#F3F0EA] leading-none">65</span>
                    <span className="text-base font-bold text-[#A9C5D9]/70">만원~</span>
                  </div>
                  <p className="text-[11px] text-[#8CADC8]/40 mt-1">주 5일 · 1개월 기준</p>
                </div>

                <ul className="space-y-3 flex-1">
                  {['입시 맞춤 커리큘럼', '학교별 실기 집중 훈련', '1:1 피드백 세션', '모의 오디션 & 클리닉', '선생님 직접 지도'].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[13.5px] text-[#8CADC8]/75">
                      <span className="mt-[5px] w-3.5 h-px bg-[#A9C5D9]/35 shrink-0" />
                      <span className="keep-ko">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-[#7BBDD8]/10">
                  <InstagramConsultButton location="pricing_admission" label="상담 신청" tone="on-blue" className="w-full justify-center py-3 !bg-[#A9C5D9]/10 !text-[#A9C5D9] border border-[#A9C5D9]/20 hover:!bg-[#A9C5D9]/20" />
                </div>
              </div>
            </motion.div>

            {/* 재수반 — 추천 */}
            <motion.div
              initial={{ y: 24 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="relative court-card overflow-hidden flex flex-col border-[#C9D63E]/25 hover:border-[#C9D63E]/40"
            >
              <div className="h-[3px] bg-[#C9D63E]" />
              {/* 인기 뱃지 */}
              <div className="absolute top-5 right-5">
                <span className="text-[10px] font-black tracking-[0.14em] text-[#0A1F33] bg-[#C9D63E] px-2.5 py-1 rounded-full uppercase">인기</span>
              </div>
              <div className="p-7 sm:p-8 flex flex-col flex-1">
                <span className="court-label mb-3" style={{ color: 'rgba(201,214,62,0.65)' }}>Repeat</span>
                <h3 className="text-xl font-black tracking-[-0.02em] text-[#F3F0EA]">재수반</h3>
                <p className="keep-ko text-[13px] text-[#8CADC8]/55 mt-1 mb-6">한 번 더 · 집중 개선 과정</p>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-[11px] font-bold text-[#A9C5D9]/50 tracking-wider">월</span>
                    <span className="text-[38px] sm:text-[44px] font-black tracking-[-0.04em] text-[#F3F0EA] leading-none">70</span>
                    <span className="text-base font-bold text-[#A9C5D9]/70">만원~</span>
                  </div>
                  <p className="text-[11px] text-[#8CADC8]/40 mt-1">주 6일 · 1개월 기준</p>
                </div>

                <ul className="space-y-3 flex-1">
                  {['전년 실기 분석 & 약점 집중', '학교별 경향 심층 대비', '1:1 집중 개인 지도', '오디션 실전 클리닉 증설', '합격자 멘토링 연결'].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[13.5px] text-[#8CADC8]/75">
                      <span className="mt-[5px] w-3.5 h-px shrink-0" style={{ background: 'rgba(201,214,62,0.4)' }} />
                      <span className="keep-ko">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-[#C9D63E]/10">
                  <InstagramConsultButton location="pricing_repeat" label="상담 신청" tone="on-blue" className="w-full justify-center py-3 !bg-[#C9D63E] !text-[#0A1F33] font-black hover:opacity-90" />
                </div>
              </div>
            </motion.div>

            {/* 성인반 */}
            <motion.div
              initial={{ y: 24 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="court-card overflow-hidden flex flex-col"
            >
              <div className="h-[3px] bg-[#A9C5D9]/30" />
              <div className="p-7 sm:p-8 flex flex-col flex-1">
                <span className="court-label mb-3">Adult</span>
                <h3 className="text-xl font-black tracking-[-0.02em] text-[#F3F0EA]">성인반</h3>
                <p className="keep-ko text-[13px] text-[#8CADC8]/55 mt-1 mb-6">대학생 · 직장인 · 배우 지망</p>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-[11px] font-bold text-[#A9C5D9]/50 tracking-wider">월</span>
                    <span className="text-[38px] sm:text-[44px] font-black tracking-[-0.04em] text-[#F3F0EA] leading-none">50</span>
                    <span className="text-base font-bold text-[#A9C5D9]/70">만원~</span>
                  </div>
                  <p className="text-[11px] text-[#8CADC8]/40 mt-1">주 3일 · 1개월 기준</p>
                </div>

                <ul className="space-y-3 flex-1">
                  {['기초부터 체계적 훈련', '작품 분석 & 장면 실습', '그룹 피드백 세션', '오디션·공개 발표 기회', '수준별 반 편성'].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[13.5px] text-[#8CADC8]/75">
                      <span className="mt-[5px] w-3.5 h-px bg-[#A9C5D9]/35 shrink-0" />
                      <span className="keep-ko">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-[#7BBDD8]/10">
                  <InstagramConsultButton location="pricing_adult" label="상담 신청" tone="on-blue" className="w-full justify-center py-3 !bg-[#A9C5D9]/10 !text-[#A9C5D9] border border-[#A9C5D9]/20 hover:!bg-[#A9C5D9]/20" />
                </div>
              </div>
            </motion.div>
          </div>

          <p className="mt-6 text-center text-[12px] text-[#8CADC8]/35 keep-ko">
            위 금액은 기준 안내이며, 개인 상담 후 정확한 수강료를 확인할 수 있습니다. 장학 혜택·형제 할인 별도 문의.
          </p>
        </div>
      </section>


      {/* ═══ 5. CTA ═══ */}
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
              어떤 과정이 맞는지 모르겠다면
            </h2>
            <p className="keep-ko mt-3 text-sm sm:text-base leading-[1.7] text-[#8CADC8]/55">
              목표와 현재 수준을 알려주시면 맞는 과정을 안내해 드립니다.
            </p>
          </div>
          <InstagramConsultButton
            location="programs_cta"
            label="과정 상담하기"
            tone="on-blue"
            className="shrink-0 px-9 py-3.5 !bg-[#C9D63E] !text-[#0A1F33] hover:!bg-[#D7EA42] font-black border-0"
          />
        </motion.div>
      </section>
    </div>
  );
}
