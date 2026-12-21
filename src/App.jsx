import { useState } from 'react'
import { X } from 'lucide-react'
import { AgentProvider } from './context/AgentContext'
import { useAgent } from './context/useAgent'
import HeaderHUD from './components/layout/HeaderHUD'
import FooterHUD from './components/layout/FooterHUD'
import SOCDashboard from './components/soc/SOCDashboard'
import CyberAcademy from './components/lessons/CyberAcademy'
import TerminalQuest from './components/terminal/TerminalQuest'
import AgentHQ from './components/profile/AgentHQ'
import IpadPreviewShell from './components/common/IpadPreviewShell'

// Optional testing flag: set true locally to force the iPad device frame on desktop browsers
export const FORCE_IPAD_VIEW = false

function isInsideIpadPreviewFrame() {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  return params.get('ipadPreview') === '1' || window.self !== window.top
}

function MainContent() {
  const { activeTab, crtEnabled, recentBadgeUnlock, dismissBadgeAlert, navigateToStation } = useAgent()

  return (
    <div className="relative flex flex-col min-h-[100dvh]">
      {/* Optional Retro CRT Scanlines Overlay */}
      {crtEnabled && (
        <div className="fixed inset-0 z-50 pointer-events-none crt-overlay crt-vignette" />
      )}

      {/* Achievement Unlocked Celebration Toast */}
      {recentBadgeUnlock && (
        <div className="fixed top-[calc(env(safe-area-inset-top,0px)+4.75rem)] right-4 left-4 sm:left-auto z-50 animate-toast max-w-sm w-auto sm:w-full">
          <div className="rounded-2xl bg-[#0e1928]/95 border border-emerald-400/70 shadow-[0_12px_40px_rgba(16,185,129,0.28)] backdrop-blur-xl p-4 flex items-start gap-3.5">
            <div className="text-3xl w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
              {recentBadgeUnlock.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-emerald-400">
                  Badge Unlocked!
                </span>
                <button
                  type="button"
                  onClick={dismissBadgeAlert}
                  className="tactile-key text-slate-400 hover:text-white w-9 h-9 -mr-1.5 -mt-1.5 rounded-xl hover:bg-slate-800/80 transition-colors cursor-pointer flex items-center justify-center"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h4 className="text-base font-cyber font-bold text-white truncate">
                {recentBadgeUnlock.title}
              </h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {recentBadgeUnlock.desc}
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                  +{recentBadgeUnlock.xp} XP
                </span>
                <button
                  type="button"
                  onClick={() => {
                    dismissBadgeAlert()
                    navigateToStation('badges')
                  }}
                  className="tactile-key text-xs font-mono font-semibold text-cyan-300 hover:text-cyan-200 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/25 cursor-pointer"
                >
                  View in Agent HQ →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean Top Navigation Header + iPad Portrait Bottom Dock */}
      <HeaderHUD />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto safe-x sm:px-6 lg:px-8 py-4 sm:py-5">
        <div key={activeTab} className="animate-fade-in">
          {activeTab === 'soc' && <SOCDashboard />}
          {activeTab === 'academy' && <CyberAcademy />}
          {activeTab === 'terminal' && <TerminalQuest />}
          {activeTab === 'badges' && <AgentHQ />}
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <FooterHUD />
    </div>
  )
}

export default function App() {
  const [showIpadFrame, setShowIpadFrame] = useState(
    () => FORCE_IPAD_VIEW && !isInsideIpadPreviewFrame()
  )

  if (showIpadFrame) {
    return <IpadPreviewShell onExit={() => setShowIpadFrame(false)} />
  }

  return (
    <AgentProvider>
      <div className="min-h-[100dvh] bg-[#070b14] text-slate-100 cyber-grid relative font-sans selection:bg-cyan-500/30 selection:text-cyan-100">
        <MainContent />
      </div>
    </AgentProvider>
  )
}
