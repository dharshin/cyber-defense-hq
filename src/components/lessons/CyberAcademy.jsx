import { useState, useEffect, useMemo } from 'react'
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Lightbulb,
  Play,
  Trophy,
  Clock,
  FlaskConical,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { CYBER_LESSONS, getLessonById } from '../../constants/lessons'
import { playVoiceTrack, stopVoiceTrack } from '../../utils/lessonVoicePlayer'
import LessonStage from './LessonAnimations'

const ACCENT_STYLES = {
  cyan: {
    card: 'border-cyan-500/30 hover:border-cyan-400/75 bg-gradient-to-br from-[#0e1d30] to-[#0b1220]',
    badge: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200',
    cta: 'text-cyan-300',
    stepActive: 'bg-cyan-500/25 border-cyan-400 text-cyan-200',
    btnPrimary: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.28)]',
  },
  emerald: {
    card: 'border-emerald-500/30 hover:border-emerald-400/75 bg-gradient-to-br from-[#0c211d] to-[#0b1220]',
    badge: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200',
    cta: 'text-emerald-300',
    stepActive: 'bg-emerald-500/25 border-emerald-400 text-emerald-200',
    btnPrimary: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.28)]',
  },
  amber: {
    card: 'border-amber-500/30 hover:border-amber-400/75 bg-gradient-to-br from-[#22190c] to-[#0b1220]',
    badge: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
    cta: 'text-amber-300',
    stepActive: 'bg-amber-500/25 border-amber-400 text-amber-200',
    btnPrimary: 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.28)]',
  },
  pink: {
    card: 'border-pink-500/30 hover:border-pink-400/75 bg-gradient-to-br from-[#231028] to-[#0b1220]',
    badge: 'bg-pink-500/15 border-pink-400/40 text-pink-200',
    cta: 'text-pink-300',
    stepActive: 'bg-pink-500/25 border-pink-400 text-pink-200',
    btnPrimary: 'bg-pink-400 hover:bg-pink-300 text-slate-950 shadow-[0_0_20px_rgba(244,114,182,0.28)]',
  },
  indigo: {
    card: 'border-indigo-500/30 hover:border-indigo-400/75 bg-gradient-to-br from-[#131533] to-[#0b1220]',
    badge: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-200',
    cta: 'text-indigo-300',
    stepActive: 'bg-indigo-500/25 border-indigo-400 text-indigo-200',
    btnPrimary: 'bg-indigo-400 hover:bg-indigo-300 text-slate-950 shadow-[0_0_20px_rgba(129,140,248,0.28)]',
  },
  sky: {
    card: 'border-sky-500/30 hover:border-sky-400/75 bg-gradient-to-br from-[#0b1d33] to-[#0b1220]',
    badge: 'bg-sky-500/15 border-sky-400/40 text-sky-200',
    cta: 'text-sky-300',
    stepActive: 'bg-sky-500/25 border-sky-400 text-sky-200',
    btnPrimary: 'bg-sky-400 hover:bg-sky-300 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.28)]',
  },
  teal: {
    card: 'border-teal-500/30 hover:border-teal-400/75 bg-gradient-to-br from-[#0a2226] to-[#0b1220]',
    badge: 'bg-teal-500/15 border-teal-400/40 text-teal-200',
    cta: 'text-teal-300',
    stepActive: 'bg-teal-500/25 border-teal-400 text-teal-200',
    btnPrimary: 'bg-teal-400 hover:bg-teal-300 text-slate-950 shadow-[0_0_20px_rgba(45,212,191,0.28)]',
  },
  violet: {
    card: 'border-violet-500/30 hover:border-violet-400/75 bg-gradient-to-br from-[#191132] to-[#0b1220]',
    badge: 'bg-violet-500/15 border-violet-400/40 text-violet-200',
    cta: 'text-violet-300',
    stepActive: 'bg-violet-500/25 border-violet-400 text-violet-200',
    btnPrimary: 'bg-violet-400 hover:bg-violet-300 text-slate-950 shadow-[0_0_20px_rgba(167,139,250,0.28)]',
  },
}

function LessonPlayer({
  activeLesson,
  completedCount,
  nextRecommendedLesson,
  onOpenLesson,
  onBackToHub,
}) {
  const {
    agentName,
    completedLessons,
    markLessonCompleted,
    navigateToStation,
    addXp,
    unlockBadge,
    triggerConfetti,
    playKeyClick,
    playSuccess,
    playFanfare,
    soundMuted,
  } = useAgent()

  const [slideIndex, setSlideIndex] = useState(0) // 0, 1, 2 = story slides; 3 = quiz
  const [replayKey, setReplayKey] = useState(0)
  const [isSpeaking, setIsSpeaking] = useState(false)

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState(null)
  const [quizFeedback, setQuizFeedback] = useState(null) // { type: 'correct' | 'hint', text: string }
  const [lessonJustFinished, setLessonJustFinished] = useState(false)
  const [earnedXpNow, setEarnedXpNow] = useState(false)

  // Stop AI voice track cleanly when leaving the lesson
  useEffect(() => {
    return () => {
      stopVoiceTrack()
    }
  }, [])

  const handleGoToStep = (nextIdx) => {
    stopVoiceTrack()
    setIsSpeaking(false)
    playKeyClick?.()
    setSlideIndex(nextIdx)
    setReplayKey((k) => k + 1)
    if (nextIdx < 3) {
      setQuizFeedback(null)
      setSelectedOpt(null)
    }
  }

  const handleReadAloud = async () => {
    if (isSpeaking) {
      stopVoiceTrack()
      setIsSpeaking(false)
      return
    }
    const audioFile =
      slideIndex < 3
        ? activeLesson.slides[slideIndex]?.audioFile
        : activeLesson.quiz[quizIndex]?.audioFile
    if (!audioFile) return

    setIsSpeaking(true)
    await playVoiceTrack(audioFile)
    setIsSpeaking(false)
  }

  const handleSelectQuizOption = (optIdx) => {
    if (lessonJustFinished) return
    const currentQ = activeLesson.quiz[quizIndex]
    setSelectedOpt(optIdx)

    if (optIdx === currentQ.correctIndex) {
      playSuccess?.()
      setQuizFeedback({ type: 'correct', text: currentQ.successFeedback })
    } else {
      playKeyClick?.()
      setQuizFeedback({ type: 'hint', text: currentQ.tryAgainHint })
    }
  }

  const handleNextQuizStep = () => {
    stopVoiceTrack()
    setIsSpeaking(false)

    if (quizIndex + 1 < activeLesson.quiz.length) {
      playKeyClick?.()
      setQuizIndex((q) => q + 1)
      setSelectedOpt(null)
      setQuizFeedback(null)
      return
    }

    // Lesson Complete!
    const alreadyDone = Boolean(completedLessons?.[activeLesson.id])
    markLessonCompleted(activeLesson.id)
    setLessonJustFinished(true)
    playFanfare?.()
    triggerConfetti?.()

    if (!alreadyDone) {
      setEarnedXpNow(true)
      addXp(activeLesson.xpReward || 75)
    }

    unlockBadge?.('academy_cadet')

    const nextDoneCount = alreadyDone ? completedCount : completedCount + 1
    if (nextDoneCount >= CYBER_LESSONS.length) {
      unlockBadge?.('academy_star')
    }
  }

  const theme = ACCENT_STYLES[activeLesson.accent] || ACCENT_STYLES.cyan
  const currentSlide = slideIndex < 3 ? activeLesson.slides[slideIndex] : null
  const currentQuiz = slideIndex === 3 ? activeLesson.quiz[quizIndex] : null

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in">
      {/* Top Player Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="tactile-key inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-600 text-slate-200 font-mono text-xs sm:text-sm font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Lessons</span>
        </button>

          <div className="flex items-center gap-2">
            {/* AI Voice Read-Aloud Button */}
            {!lessonJustFinished && (
              <button
                type="button"
                onClick={handleReadAloud}
                disabled={soundMuted}
                title={soundMuted ? 'Unmute sound in header to hear narration' : 'Listen to the AI voice narrator read this step!'}
                className={`tactile-key inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl border font-mono text-xs font-bold cursor-pointer disabled:opacity-50 ${
                  isSpeaking
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 animate-pulse'
                    : 'bg-slate-900/90 border-slate-700 hover:border-cyan-400/60 text-cyan-200'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Stop Voice' : 'Read to Me'}</span>
              </button>
            )}

            {slideIndex < 3 && (
              <button
                type="button"
                onClick={() => {
                  playKeyClick?.()
                  setReplayKey((k) => k + 1)
                }}
                className="tactile-key inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-slate-900/90 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-mono text-xs font-bold cursor-pointer"
                title="Replay this step's animation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            )}
          </div>
        </div>

        {/* Lesson Title & Step Progress Dots */}
        <div className="rounded-3xl border border-slate-800 bg-[#0c1324]/95 p-4 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${theme.badge}`}>
                {activeLesson.emoji}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-slate-400">
                    {activeLesson.categoryLabel}
                  </span>
                  {completedLessons?.[activeLesson.id] && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Completed
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                  {activeLesson.title}
                </h1>
              </div>
            </div>

            {/* Tappable Step Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { idx: 0, label: '1' },
                { idx: 1, label: '2' },
                { idx: 2, label: '3' },
                { idx: 3, label: 'Quiz' },
              ].map((step) => {
                const isActive = slideIndex === step.idx
                const isPast = slideIndex > step.idx || lessonJustFinished
                return (
                  <button
                    key={step.idx}
                    type="button"
                    onClick={() => handleGoToStep(step.idx)}
                    className={`tactile-key px-3 py-1.5 min-h-[38px] rounded-xl border font-mono text-xs font-bold cursor-pointer transition-all shrink-0 ${
                      isActive
                        ? theme.stepActive
                        : isPast
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {step.idx < 3 ? `Step ${step.label}` : '⭐ Quiz'}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Centerpiece Animated Visual Stage */}
          <div key={`${activeLesson.id}-${slideIndex}-${replayKey}`} className="animate-fade-in">
            <LessonStage
              lessonId={activeLesson.id}
              slideIndex={slideIndex}
              lessonEmoji={activeLesson.emoji}
              lessonTitle={activeLesson.title}
              isQuizComplete={lessonJustFinished}
            />
          </div>

          {/* STORY SLIDE CONTENT (Steps 1–3) */}
          {currentSlide && (
            <div className="space-y-4 pt-1">
              <div className="space-y-2">
                <span className={`inline-block text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg border ${theme.badge}`}>
                  {currentSlide.badge}
                </span>
                <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                  {currentSlide.heading}
                </h2>
                <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
                  {currentSlide.story}
                </p>
              </div>

              {/* Fun Fact Bubble */}
              <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-3.5 sm:p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                    Fun Cyber Fact!
                  </div>
                  <p className="text-sm text-amber-100/95 leading-snug mt-0.5">
                    {currentSlide.funFact}
                  </p>
                </div>
              </div>

              {/* Slide Navigation Footer */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => (slideIndex === 0 ? onBackToHub() : handleGoToStep(slideIndex - 1))}
                  className="tactile-key px-4 py-3 min-h-[48px] rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-200 font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{slideIndex === 0 ? 'Lessons' : 'Back'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGoToStep(slideIndex + 1)}
                  className={`tactile-key px-5 py-3 min-h-[48px] rounded-xl font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${theme.btnPrimary}`}
                >
                  <span>{slideIndex === 2 ? 'Take Quick Quiz! ⭐' : 'Next Step'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: INTERACTIVE MINI-QUIZ */}
          {slideIndex === 3 && !lessonJustFinished && currentQuiz && (
            <div className="space-y-4 pt-1 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                  Question {quizIndex + 1} of {activeLesson.quiz.length}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  No stress — you can try as many times as you like!
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-cyber font-bold text-white leading-snug">
                {currentQuiz.question}
              </h2>

              <div className="grid grid-cols-1 gap-2.5">
                {currentQuiz.options.map((opt, idx) => {
                  const isSelected = selectedOpt === idx
                  const isCorrectSelected = isSelected && quizFeedback?.type === 'correct'
                  const isWrongSelected = isSelected && quizFeedback?.type === 'hint'
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectQuizOption(idx)}
                      disabled={quizFeedback?.type === 'correct'}
                      className={`tactile-key text-left px-4 py-3.5 min-h-[54px] rounded-2xl border-2 font-sans text-sm sm:text-base font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                        isCorrectSelected
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                          : isWrongSelected
                          ? 'bg-amber-500/15 border-amber-400/70 text-amber-100 animate-shake'
                          : 'bg-slate-900/85 border-slate-800 hover:border-cyan-400/60 text-slate-100'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl border font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                          isCorrectSelected
                            ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                            : 'bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  )
                })}
              </div>

              {/* Instant Encouraging Feedback */}
              {quizFeedback && (
                <div
                  className={`rounded-2xl border p-4 animate-pop-bounce ${
                    quizFeedback.type === 'correct'
                      ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-100'
                      : 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                  }`}
                >
                  <div className="font-mono text-xs font-bold uppercase tracking-wider mb-1">
                    {quizFeedback.type === 'correct' ? '🎉 Awesome Job!' : '💡 Good Try — Here’s a Hint!'}
                  </div>
                  <p className="text-sm sm:text-base">{quizFeedback.text}</p>

                  {quizFeedback.type === 'correct' && (
                    <button
                      type="button"
                      onClick={handleNextQuizStep}
                      className={`mt-3 tactile-key px-5 py-2.5 min-h-[46px] rounded-xl font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${theme.btnPrimary}`}
                    >
                      <span>
                        {quizIndex + 1 < activeLesson.quiz.length
                          ? 'Next Question'
                          : 'Finish Lesson & Claim XP! 🏆'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => handleGoToStep(2)}
                  className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-mono text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Review Step 3</span>
                </button>
              </div>
            </div>
          )}

          {/* LESSON COMPLETE CELEBRATION SCREEN */}
          {slideIndex === 3 && lessonJustFinished && (
            <div className="rounded-2xl bg-gradient-to-br from-emerald-950/50 via-[#0d182b] to-[#13122b] border border-emerald-400/45 p-5 sm:p-6 text-center space-y-4 animate-pop-bounce">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-mono text-xs font-bold">
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>
                  {earnedXpNow
                    ? `+${activeLesson.xpReward} XP EARNED!`
                    : 'LESSON MASTERED!'}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-cyber font-bold text-white">
                Way to go, Agent {agentName}! 🎉
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
                You just mastered <strong className="text-white">{activeLesson.title}</strong>! Ready to use your new superpower in the real lab?
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    stopVoiceTrack()
                    navigateToStation(activeLesson.targetTab, activeLesson.targetModule)
                  }}
                  className={`tactile-key px-5 py-3.5 min-h-[50px] rounded-xl font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${theme.btnPrimary}`}
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>{activeLesson.targetLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {nextRecommendedLesson && nextRecommendedLesson.id !== activeLesson.id && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(nextRecommendedLesson.id)}
                    className="tactile-key px-4 py-3.5 min-h-[50px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-100 font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Next Lesson: {nextRecommendedLesson.shortTitle}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onBackToHub}
                  className="tactile-key px-4 py-3.5 min-h-[50px] rounded-xl bg-transparent hover:bg-slate-800/60 border border-slate-800 text-slate-300 font-mono text-xs sm:text-sm font-bold cursor-pointer"
                >
                  All Lessons
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
  )
}

export default function CyberAcademy() {
  const {
    agentName,
    activeLessonId,
    setActiveLessonId,
    completedLessons,
    playKeyClick,
  } = useAgent()

  const [categoryFilter, setCategoryFilter] = useState('all')

  const activeLesson = useMemo(() => getLessonById(activeLessonId), [activeLessonId])

  const completedCount = useMemo(
    () => CYBER_LESSONS.filter((l) => completedLessons?.[l.id]).length,
    [completedLessons]
  )
  const progressPct = Math.round((completedCount / CYBER_LESSONS.length) * 100)

  const visibleLessons = useMemo(
    () =>
      CYBER_LESSONS.filter((l) => (categoryFilter === 'all' ? true : l.category === categoryFilter)),
    [categoryFilter]
  )

  const nextRecommendedLesson = useMemo(() => {
    if (activeLesson) {
      const idx = CYBER_LESSONS.findIndex((l) => l.id === activeLesson.id)
      const remainingAfter = CYBER_LESSONS.slice(idx + 1).find((l) => !completedLessons?.[l.id])
      if (remainingAfter) return remainingAfter
      const anyRemaining = CYBER_LESSONS.find((l) => l.id !== activeLesson.id && !completedLessons?.[l.id])
      if (anyRemaining) return anyRemaining
      return CYBER_LESSONS[(idx + 1) % CYBER_LESSONS.length]
    }
    return CYBER_LESSONS.find((l) => !completedLessons?.[l.id]) || CYBER_LESSONS[0]
  }, [activeLesson, completedLessons])

  const handleOpenLesson = (lessonId) => {
    stopVoiceTrack()
    playKeyClick?.()
    setActiveLessonId(lessonId)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleBackToHub = () => {
    stopVoiceTrack()
    playKeyClick?.()
    setActiveLessonId(null)
  }

  if (activeLesson) {
    return (
      <LessonPlayer
        key={activeLesson.id}
        activeLesson={activeLesson}
        completedCount={completedCount}
        nextRecommendedLesson={nextRecommendedLesson}
        onOpenLesson={handleOpenLesson}
        onBackToHub={handleBackToHub}
      />
    )
  }

  /* =========================================================================
     VIEW B: CYBER ACADEMY HUB (CATALOG GRID)
     ========================================================================= */
  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in">
      {/* Welcoming Academy Hero Banner */}
      <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#1f1635] via-[#12172f] to-[#0a1222] p-5 sm:p-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-56 h-56 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-200 font-mono text-xs font-bold">
              <GraduationCap className="w-4 h-4" />
              <span>KID-FRIENDLY ANIMATED LESSONS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-cyber font-bold text-white">
              Welcome to Cyber Academy, Agent {agentName}!
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Watch fun animated mini-stories, play with live interactive demos, and earn XP before testing your skills in the lab!
            </p>

            {/* Academy Progress Meter */}
            <div className="pt-1 max-w-md">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-amber-200 font-bold">
                  {completedCount} of {CYBER_LESSONS.length} Lessons Completed
                </span>
                <span className="text-slate-400">{progressPct}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-900/90 border border-slate-700/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {nextRecommendedLesson && (
            <button
              type="button"
              onClick={() => handleOpenLesson(nextRecommendedLesson.id)}
              className="tactile-key px-5 py-3.5 min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shrink-0 self-start md:self-center shadow-[0_0_24px_rgba(251,191,36,0.3)]"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>
                {completedCount === 0
                  ? 'Start First Lesson'
                  : completedCount >= CYBER_LESSONS.length
                  ? 'Replay Any Lesson'
                  : `Next: ${nextRecommendedLesson.shortTitle}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Pick an Animated Lesson</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 select-none overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: `All (${CYBER_LESSONS.length})` },
            { id: 'defense', label: 'Defense Ops (3)' },
            { id: 'crypto', label: 'Crypto Lab (4)' },
            { id: 'terminal', label: 'Terminal (1)' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                playKeyClick?.()
                setCategoryFilter(f.id)
              }}
              className={`tactile-key px-3 py-1.5 min-h-[36px] rounded-lg font-mono text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                categoryFilter === f.id
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/45'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleLessons.map((lesson) => {
          const theme = ACCENT_STYLES[lesson.accent] || ACCENT_STYLES.cyan
          const isDone = Boolean(completedLessons?.[lesson.id])

          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => handleOpenLesson(lesson.id)}
              className={`tactile-key text-left rounded-2xl border p-5 sm:p-6 transition-all cursor-pointer group flex flex-col justify-between gap-4 ${theme.card}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <div className={`w-13 h-13 rounded-2xl border flex items-center justify-center text-3xl shrink-0 group-hover:scale-105 transition-transform ${theme.badge}`}>
                    {lesson.emoji}
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-950/75 border border-white/10 text-slate-400">
                      {lesson.categoryLabel}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Done!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-200 bg-amber-500/10 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                        +{lesson.xpReward} XP
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-xl font-cyber font-bold text-white group-hover:text-amber-200 transition-colors">
                  {lesson.title}
                </h2>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  {lesson.tagline}
                </p>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs sm:text-sm font-mono font-bold">
                <span className="inline-flex items-center gap-1.5 text-slate-400 font-normal">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{lesson.duration} • 3 animations + quiz</span>
                </span>
                <span className={`inline-flex items-center gap-1.5 ${theme.cta} group-hover:translate-x-0.5 transition-transform`}>
                  <span>{isDone ? 'Replay' : 'Watch Lesson'}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
