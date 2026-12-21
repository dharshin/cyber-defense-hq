import { useEffect, useState } from 'react'
import { Shield, Tv, Tablet } from 'lucide-react'
import { useAgent } from '../../context/useAgent'

export default function FooterHUD() {
  const [timeStr, setTimeStr] = useState('')
  const { agentName, hqTitle, crtEnabled, toggleCrt, isIpad, toggleIpadMode, playKeyClick } = useAgent()

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 15000)
    return () => clearInterval(timer)
  }, [])

  return (
    <footer className="relative z-20 border-t border-slate-800/80 bg-[#070b14]/90 safe-x sm:px-6 lg:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] font-mono text-xs text-slate-400 select-none">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-cyan-300/90">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>{hqTitle} • Agent {agentName}</span>
          </span>
          {timeStr && <span className="text-slate-600 hidden sm:inline">•</span>}
          {timeStr && <span className="text-slate-500 hidden sm:inline">{timeStr}</span>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleIpadMode()}
            className={`tactile-key inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border text-xs transition-colors cursor-pointer ${
              isIpad
                ? 'border-purple-500/40 bg-purple-950/40 text-purple-300'
                : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle touch / iPad quick-command helpers"
          >
            <Tablet className="w-4 h-4" />
            <span>iPad Helpers: {isIpad ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              toggleCrt()
            }}
            className={`tactile-key inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border text-xs transition-colors cursor-pointer ${
              crtEnabled
                ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle retro CRT screen lines"
          >
            <Tv className="w-4 h-4" />
            <span>Retro CRT: {crtEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
