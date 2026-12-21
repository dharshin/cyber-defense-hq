import { useState } from 'react'
import {
  Radio,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { INITIAL_INCIDENTS } from '../../constants/incidents'
import MissionGuide from '../common/MissionGuide'

export default function IncidentRadar() {
  const {
    agentName,
    addXp,
    playSuccess,
    playAlarm,
    playRadarSweep,
    playFanfare,
    triggerConfetti,
    unlockBadge,
    resolvedIncidents,
    markIncidentResolved,
    resetResolvedIncidents,
    setActiveSocModule,
  } = useAgent()

  const incidents = INITIAL_INCIDENTS
  const [selectedIncidentId, setSelectedIncidentId] = useState(() => {
    const firstUnresolved = incidents.find((inc) => !resolvedIncidents?.[inc.id]?.resolved)
    return firstUnresolved ? firstUnresolved.id : incidents[0].id
  })
  const [hintMessage, setHintMessage] = useState(null)

  const selectedIncident = incidents.find((inc) => inc.id === selectedIncidentId) || incidents[0]
  const currentResolution = resolvedIncidents?.[selectedIncident.id]

  const resolvedCount = incidents.filter((inc) => resolvedIncidents?.[inc.id]?.resolved).length
  const allResolved = resolvedCount === incidents.length

  const nextUnresolved = incidents.find(
    (inc) => inc.id !== selectedIncident.id && !resolvedIncidents?.[inc.id]?.resolved
  )

  const unresolvedThreats = incidents.filter(
    (inc) =>
      !resolvedIncidents?.[inc.id]?.resolved &&
      (inc.threatLevel === 'High' || inc.threatLevel === 'Critical')
  ).length

  let statusPill = {
    label: 'All Clear',
    style: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
  }
  if (unresolvedThreats >= 3) {
    statusPill = {
      label: `${unresolvedThreats} High Threats Active`,
      style: 'text-red-300 border-red-500/40 bg-red-500/15',
    }
  } else if (unresolvedThreats > 0) {
    statusPill = {
      label: `${unresolvedThreats} Threat${unresolvedThreats > 1 ? 's' : ''} Pending`,
      style: 'text-amber-300 border-amber-500/40 bg-amber-500/15',
    }
  }

  const handleAction = (option) => {
    setHintMessage(null)

    if (option.isCorrect) {
      playSuccess?.()
      if (!resolvedIncidents?.[selectedIncident.id]?.resolved) {
        addXp(50, `Triaged: ${selectedIncident.title}`)
      }

      if (selectedIncident.badgeToUnlock) {
        unlockBadge?.(selectedIncident.badgeToUnlock)
      }

      const willCompleteAll = resolvedCount + (resolvedIncidents?.[selectedIncident.id]?.resolved ? 0 : 1) === incidents.length
      if (willCompleteAll) {
        playFanfare?.()
        triggerConfetti?.()
      }

      markIncidentResolved(selectedIncident.id, {
        resolved: true,
        correct: true,
        actionChosen: option.label,
        message: selectedIncident.correctExplanation,
      })
    } else {
      playAlarm?.()
      setHintMessage({
        incidentId: selectedIncident.id,
        text: selectedIncident.hintExplanation,
      })
    }
  }

  const handleReset = () => {
    playRadarSweep?.()
    resetResolvedIncidents()
    setHintMessage(null)
    setSelectedIncidentId(incidents[0].id)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#0d1526]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 shrink-0">
            <Radio className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Incident Radar
              </h2>
              <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${statusPill.style}`}>
                {statusPill.label}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {resolvedCount} of {incidents.length} incoming signals investigated
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <div className="w-32 sm:w-40 bg-slate-900 rounded-full h-2.5 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${(resolvedCount / incidents.length) * 100}%` }}
            />
          </div>
          <button
            type="button"
            onClick={handleReset}
            title="Reset all signals to practice again"
            className="tactile-key flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-Scan</span>
          </button>
        </div>
      </div>

      {/* Clear Step-by-Step Instructions */}
      <MissionGuide
        accent="cyan"
        lessonId="phishing"
        title="How to Play Incident Radar"
        steps={[
          'Tap a numbered signal on the radar dish or signal list.',
          'Read the message and check the Security Clues (sender address, links, and files).',
          'Decide whether to Quarantine/Block a threat or Allow a safe message!',
        ]}
      />

      {/* All Signals Cleared Celebration */}
      {allResolved && (
        <div className="rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-950/50 via-[#0d1f1d] to-[#0d1526] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-cyber font-bold text-white">
                All 5 Radar Signals Cleared!
              </h3>
              <p className="text-xs sm:text-sm text-emerald-200/90">
                Awesome detective work! You spotted every fake link and kept safe messages moving.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSocModule('firewall')}
            className="tactile-key px-4 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
          >
            <span>Next: Packet Firewall</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main 2-Column Workspace (Side-by-side on iPad Portrait md: AND Landscape lg:) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5">
        {/* Left: Radar & Signal Queue */}
        <div className="md:col-span-5 space-y-4">
          {/* Interactive Radar Dish */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1120] p-4 flex flex-col items-center select-none">
            <div className="w-full flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
              <span className="text-cyan-400 font-semibold">LIVE SENSOR DISH</span>
              <span>TAP A BLIP TO INSPECT</span>
            </div>

            <div className="relative w-60 h-60 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-full border-2 border-cyan-500/35 bg-[#060c18] shadow-[inset_0_0_28px_rgba(34,211,238,0.12)] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-6 rounded-full border border-cyan-500/15 pointer-events-none" />
              <div className="absolute inset-16 rounded-full border border-cyan-500/15 pointer-events-none" />
              <div className="absolute inset-24 rounded-full border border-cyan-500/20 pointer-events-none" />
              <div className="absolute inset-x-0 h-px bg-cyan-500/15 pointer-events-none" />
              <div className="absolute inset-y-0 w-px bg-cyan-500/15 pointer-events-none" />

              {/* Sweep Needle */}
              <div className="absolute inset-0 animate-radar pointer-events-none origin-center">
                <div className="w-1/2 h-full bg-gradient-to-l from-cyan-400/20 to-transparent clip-radar-wedge" />
                <div className="w-1/2 h-0.5 bg-cyan-300/80 shadow-[0_0_8px_#22d3ee] origin-right" />
              </div>

              {/* Center Beacon */}
              <div className="relative z-10 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />

              {/* Signal Blips (44px Apple HIG Touch Targets) */}
              {incidents.map((inc, idx) => {
                const isResolved = Boolean(resolvedIncidents?.[inc.id]?.resolved)
                const isSelected = selectedIncident.id === inc.id
                const angleRad = (inc.radarCoords.angle * Math.PI) / 180
                const r = (inc.radarCoords.radius / 100) * 90
                const x = Math.cos(angleRad) * r
                const y = Math.sin(angleRad) * r

                const blipColor = isResolved
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : 'bg-amber-400 text-slate-950 border-amber-200'

                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      playRadarSweep?.()
                      setHintMessage(null)
                      setSelectedIncidentId(inc.id)
                    }}
                    style={{
                      transform: `translate(${x}px, ${y}px) scale(${isSelected ? 1.12 : 1})`,
                    }}
                    title={`Signal #${idx + 1}: ${inc.title}`}
                    aria-label={`Inspect Signal ${idx + 1}: ${inc.title}`}
                    className={`tactile-key absolute z-20 w-11 h-11 rounded-full flex items-center justify-center font-mono text-sm font-bold border-2 cursor-pointer transition-transform ${
                      isSelected ? 'ring-4 ring-cyan-400/50 shadow-[0_0_16px_#22d3ee]' : ''
                    } ${blipColor}`}
                  >
                    {isResolved ? '✓' : idx + 1}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-center gap-5 text-xs font-mono text-slate-400 mt-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Needs Review
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Resolved
              </span>
            </div>
          </div>

          {/* Signal List */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase text-slate-400 font-bold px-1">
              Incoming Signals ({incidents.length})
            </div>

            {incidents.map((inc, idx) => {
              const isSelected = selectedIncident.id === inc.id
              const isResolved = Boolean(resolvedIncidents?.[inc.id]?.resolved)

              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => {
                    playRadarSweep?.()
                    setHintMessage(null)
                    setSelectedIncidentId(inc.id)
                  }}
                  className={`tactile-key w-full text-left p-3 min-h-[56px] rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-cyan-400/70 bg-cyan-950/35'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono text-xs font-bold border ${
                        isResolved
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : isSelected
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {isResolved ? '✓' : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{inc.title}</div>
                      <div className="text-xs font-mono text-slate-400 truncate">{inc.sender}</div>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-md shrink-0 ${
                      isResolved
                        ? 'text-emerald-300 bg-emerald-500/15'
                        : 'text-amber-300 bg-amber-500/15'
                    }`}
                  >
                    {isResolved ? 'Done' : 'Review'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: Signal Inspection Console */}
        <div className="md:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-[#0d1526]/95 p-5 sm:p-6 space-y-5">
            {/* Signal Meta + Thumb-Friendly Prev/Next Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="min-w-0">
                <div className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  Signal #{incidents.findIndex((i) => i.id === selectedIncident.id) + 1} of {incidents.length}
                </div>
                <h3 className="text-xl font-cyber font-bold text-white mt-0.5">
                  {selectedIncident.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {currentResolution?.resolved && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Resolved
                  </span>
                )}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const currIdx = incidents.findIndex((i) => i.id === selectedIncident.id)
                      const prevIdx = (currIdx - 1 + incidents.length) % incidents.length
                      playRadarSweep?.()
                      setHintMessage(null)
                      setSelectedIncidentId(incidents[prevIdx].id)
                    }}
                    aria-label="Previous signal"
                    className="tactile-key w-11 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const currIdx = incidents.findIndex((i) => i.id === selectedIncident.id)
                      const nextIdx = (currIdx + 1) % incidents.length
                      playRadarSweep?.()
                      setHintMessage(null)
                      setSelectedIncidentId(incidents[nextIdx].id)
                    }}
                    aria-label="Next signal"
                    className="tactile-key w-11 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* From & Subject */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2 font-mono text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <span className="text-slate-400 w-20 shrink-0 font-bold">FROM:</span>
                <span className="text-cyan-300 font-semibold break-all">{selectedIncident.sender}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <span className="text-slate-400 w-20 shrink-0 font-bold">SUBJECT:</span>
                <span className="text-white break-words">{selectedIncident.subject}</span>
              </div>
            </div>

            {/* Intercepted Message */}
            <div>
              <div className="text-xs font-mono uppercase text-slate-400 font-bold mb-1.5">
                Message Content
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto touch-scroll">
                {selectedIncident.bodyText}
              </pre>
            </div>

            {/* Forensic Clues */}
            <div>
              <div className="text-xs font-mono uppercase text-slate-400 font-bold mb-2">
                Security Clues (Look Closely!)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {selectedIncident.indicators.map((ind, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border text-xs font-mono space-y-1 ${
                      ind.flagged
                        ? 'border-amber-500/35 bg-amber-950/20 text-amber-200'
                        : 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200'
                    }`}
                  >
                    <div className="text-[11px] text-slate-400 font-bold uppercase">{ind.label}</div>
                    <div className="flex items-start gap-1.5 font-semibold leading-snug">
                      {ind.flagged ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      <span>{ind.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Helpful Hint on Wrong Choice */}
            {hintMessage && hintMessage.incidentId === selectedIncident.id && (
              <div className="p-4 rounded-xl border border-amber-400/50 bg-amber-950/30 text-amber-100 text-sm flex items-start gap-3 animate-fade-in">
                <HelpCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono text-xs font-bold uppercase text-amber-300 mb-0.5">
                    Try Again — Detective Hint
                  </div>
                  <p className="leading-relaxed">{hintMessage.text}</p>
                </div>
              </div>
            )}

            {/* Resolution Banner OR Action Buttons */}
            {currentResolution?.resolved ? (
              <div className="p-4 sm:p-5 rounded-xl border border-emerald-500/45 bg-emerald-950/30 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-cyber font-bold text-sm sm:text-base text-emerald-300">
                        Great Call! ({currentResolution.actionChosen})
                      </span>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        +50 XP
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 mt-1.5 leading-relaxed">
                      {currentResolution.message}
                    </p>
                  </div>
                </div>

                {nextUnresolved && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playRadarSweep?.()
                        setHintMessage(null)
                        setSelectedIncidentId(nextUnresolved.id)
                      }}
                      className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Inspect Next Signal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="text-xs font-mono uppercase text-slate-300 font-bold">
                  What should Agent {agentName} do?
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedIncident.options.map((opt) => {
                    const isBlock = opt.id === 'quarantine' || opt.id === 'block'
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleAction(opt)}
                        className={`tactile-key px-5 py-4 min-h-[54px] rounded-xl font-mono text-sm font-bold flex items-center justify-center gap-2 cursor-pointer border transition-all ${
                          isBlock
                            ? 'bg-red-500/15 hover:bg-red-500/25 text-red-200 border-red-500/50'
                            : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-500/50'
                        }`}
                      >
                        {isBlock ? (
                          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
                        ) : (
                          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        <span>{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
