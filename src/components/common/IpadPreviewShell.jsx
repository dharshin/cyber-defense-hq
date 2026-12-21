import { useState, useEffect, useRef } from 'react'
import { Tablet, RotateCw, Maximize2, Minimize2, X } from 'lucide-react'

const IPAD_PROFILES = [
  { id: 'air', label: 'iPad Air 10.9"', width: 820, height: 1180 },
  { id: 'pro11', label: 'iPad Pro 11"', width: 834, height: 1194 },
  { id: 'mini', label: 'iPad Mini', width: 744, height: 1133 },
  { id: 'pro12', label: 'iPad Pro 12.9"', width: 1024, height: 1366 },
]

export default function IpadPreviewShell({ onExit }) {
  const [profileId, setProfileId] = useState('air')
  const [orientation, setOrientation] = useState('portrait') // 'portrait' | 'landscape'
  const [fitToScreen, setFitToScreen] = useState(true)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))
  const iframeRef = useRef(null)

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Mirror document title & favicon updates from the inner iPad iframe to the top browser tab
  useEffect(() => {
    const timer = setInterval(() => {
      try {
        const innerDoc = iframeRef.current?.contentDocument
        if (!innerDoc) return
        if (innerDoc.title && document.title !== innerDoc.title) {
          document.title = innerDoc.title
        }
        const innerIcon = innerDoc.querySelector('link[rel="icon"]')?.getAttribute('href')
        const outerIcon = document.querySelector('link[rel="icon"]')
        if (innerIcon && outerIcon && outerIcon.getAttribute('href') !== innerIcon) {
          outerIcon.setAttribute('href', innerIcon)
        }
      } catch {
        // ignore cross-origin or loading transitions
      }
    }, 400)
    return () => clearInterval(timer)
  }, [])

  const profile = IPAD_PROFILES.find((p) => p.id === profileId) || IPAD_PROFILES[0]
  const screenW = orientation === 'portrait' ? profile.width : profile.height
  const screenH = orientation === 'portrait' ? profile.height : profile.width

  const bezelPad = 24
  const frameW = screenW + bezelPad * 2
  const frameH = screenH + bezelPad * 2

  const toolbarHeight = 56
  const availW = Math.max(320, viewport.w - 32)
  const availH = Math.max(320, viewport.h - toolbarHeight - 32)

  const scale = fitToScreen ? Math.min(1, availW / frameW, availH / frameH) : 1

  const iframeSrc = (() => {
    if (typeof window === 'undefined') return '/?ipadPreview=1'
    return `${window.location.origin}${window.location.pathname}?ipadPreview=1`
  })()

  return (
    <div className="min-h-[100dvh] bg-[#04070f] text-slate-100 flex flex-col select-none">
      {/* Compact iPad Testing Toolbar */}
      <div className="h-14 px-4 border-b border-slate-800/90 bg-[#080d1a]/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-200 font-mono text-xs font-bold shrink-0">
            <Tablet className="w-4 h-4" />
            <span>iPad Test View</span>
          </span>
          <span className="text-xs font-mono text-slate-400 hidden md:inline">
            {screenW} × {screenH}px ({orientation}) • {Math.round(scale * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {/* Device Size Selector */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {IPAD_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProfileId(p.id)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  profileId === p.id
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Rotate Portrait <-> Landscape */}
          <button
            type="button"
            onClick={() => setOrientation((o) => (o === 'portrait' ? 'landscape' : 'portrait'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-cyan-400/60 text-slate-200 font-mono text-xs font-bold cursor-pointer shrink-0"
            title="Rotate iPad (Portrait / Landscape)"
          >
            <RotateCw className="w-3.5 h-3.5 text-cyan-300" />
            <span>{orientation === 'portrait' ? 'Rotate to Landscape' : 'Rotate to Portrait'}</span>
          </button>

          {/* Fit vs 100% Scale */}
          <button
            type="button"
            onClick={() => setFitToScreen((f) => !f)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-200 font-mono text-xs font-bold cursor-pointer shrink-0"
            title={fitToScreen ? 'Switch to 100% actual pixels' : 'Fit iPad to window'}
          >
            {fitToScreen ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            <span>{fitToScreen ? 'Fit' : '100%'}</span>
          </button>

          {/* Exit iPad Frame */}
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-red-400/60 text-slate-300 hover:text-red-200 font-mono text-xs font-bold cursor-pointer shrink-0"
              title="Exit iPad frame to full desktop window"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
          )}
        </div>
      </div>

      {/* Centered iPad Hardware Bezel */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-4">
        <div
          style={{
            width: `${frameW * scale}px`,
            height: `${frameH * scale}px`,
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              width: `${frameW}px`,
              height: `${frameH}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="rounded-[40px] bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-6 border-2 border-slate-700/80 shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06)] relative"
          >
            {/* Front Camera Dot */}
            <div
              className={`absolute rounded-full bg-slate-700 ring-2 ring-slate-950 ${
                orientation === 'portrait'
                  ? 'top-2.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5'
                  : 'left-2.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5'
              }`}
            />

            {/* Real Responsive Viewport Screen */}
            <div className="w-full h-full rounded-[22px] overflow-hidden bg-[#070b14] ring-1 ring-black">
              <iframe
                ref={iframeRef}
                title="iPad Preview"
                src={iframeSrc}
                style={{ width: `${screenW}px`, height: `${screenH}px` }}
                className="border-0 block bg-[#070b14]"
              />
            </div>

            {/* Home Indicator Bar */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 rounded-full bg-slate-600/80" />
          </div>
        </div>
      </div>
    </div>
  )
}
