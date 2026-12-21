import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, ShieldAlert } from 'lucide-react'

export default function MatrixRain({ onClose }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let animationFrameId
    const fontSize = 20
    let width = window.innerWidth
    let height = window.innerHeight
    let columns = Math.floor(width / fontSize)
    let drops = new Array(columns).fill(1).map(() => Math.floor(Math.random() * -50))

    const syncCanvasSize = () => {
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      columns = Math.floor(width / fontSize)
      drops = new Array(columns).fill(1).map(() => Math.floor(Math.random() * -50))
    }

    syncCanvasSize()
    window.addEventListener('resize', syncCanvasSize)

    // Japanese Katakana + Numbers + Hex + Cyber glyphs
    const characters =
      'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789ABCDEF0123456789!@#$%^&*+-<>~'
    const charArray = characters.split('')

    const render = () => {
      // Semi-transparent black background creates smooth fading trail
      ctx.fillStyle = 'rgba(7, 14, 10, 0.08)'
      ctx.fillRect(0, 0, width, height)

      ctx.font = `${fontSize}px 'JetBrains Mono', monospace`

      for (let i = 0; i < drops.length; i++) {
        const char = charArray[Math.floor(Math.random() * charArray.length)]
        const x = i * fontSize
        const y = drops[i] * fontSize

        // Draw bright white/cyan leading character at the head of the stream
        ctx.fillStyle = '#bbf7d0'
        ctx.shadowBlur = 8
        ctx.shadowColor = '#00ff66'
        ctx.fillText(char, x, y)

        // Reset shadow for performance
        ctx.shadowBlur = 0

        // Reset drop to top with randomized staggered delay when off bottom
        if (y > height && Math.random() > 0.975) {
          drops[i] = 0
        }

        drops[i]++
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    // ESC key listener to exit
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', syncCanvasSize)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const overlay = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] overflow-hidden bg-black select-none touch-none"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Retro HUD Header Overlay */}
      <div className="absolute top-0 left-0 right-0 safe-x pt-[max(1rem,env(safe-area-inset-top,0px))] flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-black/80 border border-emerald-500/50 backdrop-blur-md">
          <ShieldAlert className="w-5 h-5 text-emerald-400 animate-pulse shrink-0" />
          <span className="text-xs sm:text-sm font-mono font-bold text-emerald-400 glow-green tracking-wider truncate">
            MATRIX CODE STREAM [ONLINE]
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose?.()
            }}
            className="tactile-key flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-red-950/90 hover:bg-red-900 border border-red-500/60 hover:border-red-400 text-red-200 font-mono text-xs sm:text-sm font-bold transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] cursor-pointer"
            title="Exit Matrix mode"
          >
            <X className="w-4 h-4" />
            <span>EXIT</span>
          </button>
        </div>
      </div>

      {/* Bottom Hint */}
      <div className="absolute bottom-0 inset-x-0 safe-bottom pb-5 px-4 pointer-events-none flex justify-center">
        <p className="text-xs sm:text-sm font-mono text-emerald-300/85 bg-black/80 px-5 py-2 rounded-full border border-emerald-500/40 backdrop-blur-sm text-center">
          TAP ANYWHERE OR PRESS EXIT TO RETURN TO TERMINAL
        </p>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay
}
