import { useState } from 'react'
import { HelpCircle, ChevronDown, ChevronUp, GraduationCap } from 'lucide-react'
import { useAgent } from '../../context/useAgent'

const ACCENTS = {
  cyan: 'border-cyan-500/30 bg-cyan-950/20 text-cyan-200',
  emerald: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-200',
  amber: 'border-amber-500/30 bg-amber-950/20 text-amber-200',
  pink: 'border-pink-500/30 bg-pink-950/20 text-pink-200',
  indigo: 'border-indigo-500/30 bg-indigo-950/20 text-indigo-200',
  sky: 'border-sky-500/30 bg-sky-950/20 text-sky-200',
  purple: 'border-purple-500/30 bg-purple-950/20 text-purple-200',
  teal: 'border-teal-500/30 bg-teal-950/20 text-teal-200',
}

const STEP_BADGES = {
  cyan: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  pink: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
  indigo: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  sky: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  purple: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  teal: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
}

export default function MissionGuide({
  title = 'How to Play',
  steps = [],
  accent = 'cyan',
  defaultOpen = false,
  lessonId = null,
}) {
  const [open, setOpen] = useState(defaultOpen)
  const { openLesson, completedLessons } = useAgent()
  const lessonDone = lessonId ? Boolean(completedLessons?.[lessonId]) : false

  return (
    <div className={`rounded-2xl border px-4 py-1.5 ${ACCENTS[accent] || ACCENTS.cyan}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="tactile-key flex-1 min-h-[42px] flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>{title}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs font-mono opacity-85 shrink-0">
            <span>{open ? 'Hide steps' : `Tap for ${steps.length} quick steps`}</span>
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {lessonId && (
          <button
            type="button"
            onClick={() => openLesson?.(lessonId)}
            className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 text-amber-200 font-mono text-xs font-bold cursor-pointer shrink-0"
            title="Watch a kid-friendly animated lesson for this station"
          >
            <GraduationCap className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{lessonDone ? 'Replay Lesson' : 'Watch Lesson'}</span>
          </button>
        )}
      </div>

      {open && (
        <ol className="mt-2 pb-2.5 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs sm:text-sm text-slate-200 animate-fade-in">
          {steps.map((step, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 rounded-xl bg-slate-950/55 border border-white/5 p-3"
            >
              <span
                className={`w-6 h-6 rounded-lg border font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                  STEP_BADGES[accent] || STEP_BADGES.cyan
                }`}
              >
                {index + 1}
              </span>
              <span className="leading-snug">{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
