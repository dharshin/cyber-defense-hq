import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Shield,
  ShieldCheck,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Server,
  Radio,
  Flame,
  Activity,
  AlertOctagon,
  ArrowRight,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import MissionGuide from '../common/MissionGuide'

const SAFE_TEMPLATES = [
  { name: 'Cat Video', icon: '🐱', category: 'SAFE' },
  { name: 'App Code', icon: '💻', category: 'SAFE' },
  { name: 'Game Data', icon: '🎮', category: 'SAFE' },
  { name: 'School PDF', icon: '📚', category: 'SAFE' },
  { name: 'Music Stream', icon: '🎵', category: 'SAFE' },
  { name: 'Homework', icon: '📐', category: 'SAFE' },
]

const THREAT_TEMPLATES = [
  { name: 'Trojan.exe', icon: '🐴', category: 'THREAT' },
  { name: 'Sniffer Bot', icon: '👃', category: 'THREAT' },
  { name: 'Ransomware', icon: '👾', category: 'THREAT' },
  { name: 'Cyber Worm', icon: '🐛', category: 'THREAT' },
  { name: 'Spyware', icon: '🕵️', category: 'THREAT' },
  { name: 'Ping Flood', icon: '💣', category: 'THREAT' },
]

const WAVE_CONFIGS = {
  1: { total: 8, speed: 12, threatRatio: 0.5, interval: 2200 },
  2: { total: 12, speed: 15, threatRatio: 0.55, interval: 1750 },
  3: { total: 16, speed: 18, threatRatio: 0.65, interval: 1400 },
}

const LANE_TOP_PCT = [18, 50, 82]

export default function PacketFirewall() {
  const {
    addXp,
    playLaserZap,
    playSuccess,
    playAlarm,
    playThreat,
    playFanfare,
    unlockBadge,
    triggerConfetti,
    recordFirewallWave,
    setActiveSocModule,
  } = useAgent()

  const [wave, setWave] = useState(1)
  const [gameState, setGameState] = useState('idle') // 'idle' | 'playing' | 'paused' | 'won' | 'lost'
  const [speedMultiplier, setSpeedMultiplier] = useState(1)
  const [integrity, setIntegrity] = useState(100)
  const [packets, setPackets] = useState([])
  const [zappedCount, setZappedCount] = useState(0)
  const [deliveredCount, setDeliveredCount] = useState(0)
  const [breachCount, setBreachCount] = useState(0)
  const [spawnedCount, setSpawnedCount] = useState(0)
  const [toastMsg, setToastMsg] = useState(null)
  const [laserBeam, setLaserBeam] = useState(null)

  // Refs for glitch-free 60fps animation loop (zero React StrictMode double-triggers)
  const packetsRef = useRef([])
  const integrityRef = useRef(100)
  const spawnedRef = useRef(0)
  const waveRef = useRef(1)
  const speedRef = useRef(1)
  const nextSpawnRef = useRef(0)
  const packetIdRef = useRef(1)
  const laneCursorRef = useRef(0)
  const rafRef = useRef(null)
  const toastTimerRef = useRef(null)
  const laserTimerRef = useRef(null)

  useEffect(() => {
    speedRef.current = speedMultiplier
  }, [speedMultiplier])

  const flashNotice = useCallback((text, tone = 'cyan') => {
    setToastMsg({ text, tone })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 900)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      if (laserTimerRef.current) clearTimeout(laserTimerRef.current)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const startWave = useCallback((w = 1) => {
    waveRef.current = w
    packetsRef.current = []
    integrityRef.current = 100
    spawnedRef.current = 0
    nextSpawnRef.current = performance.now() + 450

    setWave(w)
    setIntegrity(100)
    setPackets([])
    setSpawnedCount(0)
    setZappedCount(0)
    setDeliveredCount(0)
    setBreachCount(0)
    setToastMsg(null)
    setLaserBeam(null)
    setGameState('playing')
  }, [])

  const handleReset = useCallback(() => {
    packetsRef.current = []
    integrityRef.current = 100
    spawnedRef.current = 0
    waveRef.current = 1

    setWave(1)
    setIntegrity(100)
    setPackets([])
    setSpawnedCount(0)
    setZappedCount(0)
    setDeliveredCount(0)
    setBreachCount(0)
    setToastMsg(null)
    setLaserBeam(null)
    setGameState('idle')
  }, [])

  const zapPacket = useCallback(
    (packetId) => {
      if (gameState !== 'playing') return
      const target = packetsRef.current.find((p) => p.id === packetId && p.status === 'traveling')
      if (!target) return

      // Trigger instant laser strike visual beam from the laser gate to tapped packet
      setLaserBeam({
        id: Date.now() + Math.random(),
        x: Math.min(86, target.progress),
        y: LANE_TOP_PCT[target.lane] ?? 50,
        isThreat: target.isThreat,
      })
      if (laserTimerRef.current) clearTimeout(laserTimerRef.current)
      laserTimerRef.current = setTimeout(() => setLaserBeam(null), 280)

      if (target.isThreat) {
        playLaserZap?.()
        addXp(15)
        integrityRef.current = Math.min(100, integrityRef.current + 4)
        setIntegrity(integrityRef.current)
        setZappedCount((c) => c + 1)
        flashNotice(`Zapped ${target.name}! +15 XP`, 'emerald')
        target.status = 'zapped'
        target.fadeAt = performance.now() + 350
      } else {
        playAlarm?.()
        integrityRef.current = Math.max(0, integrityRef.current - 10)
        setIntegrity(integrityRef.current)
        flashNotice(`Oops! ${target.name} was SAFE (-10% shield)`, 'amber')
        target.status = 'zapped_friendly'
        target.fadeAt = performance.now() + 350
      }

      setPackets([...packetsRef.current])
    },
    [gameState, addXp, playLaserZap, playAlarm, flashNotice]
  )

  const fireAutoLaser = useCallback(() => {
    if (gameState !== 'playing') return
    const threats = packetsRef.current.filter((p) => p.status === 'traveling' && p.isThreat)
    if (threats.length === 0) {
      playLaserZap?.()
      flashNotice('No red threats on belt right now!', 'cyan')
      return
    }
    const closest = threats.reduce((best, curr) => (curr.progress > best.progress ? curr : best))
    zapPacket(closest.id)
  }, [gameState, zapPacket, playLaserZap, flashNotice])

  // Clean requestAnimationFrame Game Loop
  useEffect(() => {
    if (gameState !== 'playing') return

    let lastTime = performance.now()

    const tick = (now) => {
      const delta = Math.min(0.1, (now - lastTime) / 1000)
      lastTime = now

      const cfg = WAVE_CONFIGS[waveRef.current] || WAVE_CONFIGS[3]

      // 1. Spawn packet if quota remains
      if (spawnedRef.current < cfg.total && now >= nextSpawnRef.current) {
        const isThreat = Math.random() < cfg.threatRatio
        const pool = isThreat ? THREAT_TEMPLATES : SAFE_TEMPLATES
        const tpl = pool[Math.floor(Math.random() * pool.length)]
        const lane = laneCursorRef.current % 3
        laneCursorRef.current += 1

        packetsRef.current.push({
          id: `pkt-${packetIdRef.current++}`,
          name: tpl.name,
          icon: tpl.icon,
          category: tpl.category,
          isThreat,
          lane,
          progress: 4,
          speed: (cfg.speed + Math.random() * 4) * speedRef.current,
          status: 'traveling',
        })
        spawnedRef.current += 1
        setSpawnedCount(spawnedRef.current)
        nextSpawnRef.current = now + cfg.interval / speedRef.current
      }

      // 2. Move packets & check arrivals
      let integrityChanged = false
      let deliveredDelta = 0
      let breachDelta = 0

      for (const pkt of packetsRef.current) {
        if (pkt.status !== 'traveling') continue
        pkt.progress += pkt.speed * delta

        if (pkt.progress >= 90) {
          if (pkt.isThreat) {
            playThreat?.()
            integrityRef.current = Math.max(0, integrityRef.current - 20)
            integrityChanged = true
            breachDelta += 1
            pkt.status = 'breached'
            pkt.fadeAt = now + 500
            flashNotice(`${pkt.name} breached Home Server! (-20%)`, 'red')
          } else {
            playSuccess?.()
            integrityRef.current = Math.min(100, integrityRef.current + 5)
            integrityChanged = true
            deliveredDelta += 1
            pkt.status = 'delivered'
            pkt.fadeAt = now + 400
          }
        }
      }

      // Remove faded packets
      packetsRef.current = packetsRef.current.filter((p) => !p.fadeAt || now < p.fadeAt)

      if (integrityChanged) setIntegrity(integrityRef.current)
      if (deliveredDelta > 0) setDeliveredCount((c) => c + deliveredDelta)
      if (breachDelta > 0) setBreachCount((c) => c + breachDelta)

      setPackets([...packetsRef.current])

      // 3. Check Loss Condition
      if (integrityRef.current <= 0) {
        playAlarm?.()
        setGameState('lost')
        return
      }

      // 4. Check Wave Win Condition
      const travelingLeft = packetsRef.current.some((p) => p.status === 'traveling')
      if (spawnedRef.current >= cfg.total && !travelingLeft) {
        playFanfare?.()
        triggerConfetti?.()
        addXp(100)
        unlockBadge?.('shield_cadet')
        recordFirewallWave?.(waveRef.current)
        setGameState('won')
        return
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [gameState, addXp, playAlarm, playFanfare, playSuccess, playThreat, triggerConfetti, unlockBadge, recordFirewallWave, flashNotice])

  const activeThreatsCount = packets.filter((p) => p.status === 'traveling' && p.isThreat).length
  const totalForWave = (WAVE_CONFIGS[wave] || WAVE_CONFIGS[3]).total

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-emerald-500/30 bg-[#0b1817]/95 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                  Packet Firewall
                </h2>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                  Wave {wave} of 3
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Packet {Math.min(spawnedCount, totalForWave)} of {totalForWave} • Keep Home Server health above 0%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {gameState === 'playing' ? (
              <button
                type="button"
                onClick={() => setGameState('paused')}
                className="tactile-key flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/50 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </button>
            ) : gameState === 'paused' ? (
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="tactile-key flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startWave(wave)}
                className="tactile-key flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Wave {wave}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              title="Reset to Wave 1"
              aria-label="Reset to Wave 1"
              className="tactile-key w-11 h-11 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Home Server Integrity Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              Home Server Shield Health
            </span>
            <span
              className={`font-bold ${
                integrity > 60 ? 'text-emerald-400' : integrity > 30 ? 'text-amber-400' : 'text-red-400'
              }`}
            >
              {integrity}%
            </span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                integrity > 60
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                  : integrity > 30
                  ? 'bg-gradient-to-r from-amber-500 to-amber-300'
                  : 'bg-gradient-to-r from-red-600 to-red-400'
              }`}
              style={{ width: `${integrity}%` }}
            />
          </div>
        </div>
      </div>

      {/* Clear Step-by-Step Guide */}
      <MissionGuide
        accent="emerald"
        lessonId="firewall"
        title="How to Play Packet Firewall"
        steps={[
          'Tap "Start Wave" to launch incoming network packets onto the 3 conveyor lanes.',
          'Tap RED threat packets directly (or hit the big Zap button) before they reach the Home Server.',
          'Do NOT zap GREEN safe packets — let them deliver safely to heal your shield!',
        ]}
      />

      {/* Conveyor Belt Arena */}
      <div className="rounded-2xl border border-emerald-500/35 bg-[#081214] p-4 sm:p-5 space-y-4">
        {/* Always-Visible Color Rule Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono select-none">
          <div className="flex items-center gap-2 text-cyan-300 font-bold">
            <Radio className="w-4 h-4" />
            <span>INTERNET GATEWAY</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold">
              🟢 GREEN = Let Pass
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/35 text-red-300 font-bold">
              🔴 RED = Tap to Zap!
            </span>
          </div>

          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <Server className="w-4 h-4" />
            <span>HOME SERVER</span>
          </div>
        </div>

        {/* 3-Lane Conveyor Track (touch-none while playing prevents accidental iPad scroll/zoom during rapid tapping) */}
        <div
          className={`relative h-72 sm:h-80 md:h-[340px] w-full rounded-2xl bg-gradient-to-r from-slate-950 via-[#0a1818] to-[#0a231e] border border-slate-800 overflow-hidden select-none ${
            gameState === 'playing' ? 'touch-none' : 'touch-pan-y'
          }`}
        >
          {/* Lane Dividers */}
          <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-slate-800/80 pointer-events-none" />
          <div className="absolute inset-x-0 top-2/3 border-t border-dashed border-slate-800/80 pointer-events-none" />

          {/* Laser Gate Line */}
          <div className="absolute left-[74%] top-0 bottom-0 w-0.5 bg-cyan-400/50 shadow-[0_0_12px_#22d3ee] pointer-events-none z-10" />

          {/* Instant Laser Beam Strike Visual */}
          {laserBeam && (
            <svg
              key={laserBeam.id}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full z-25 pointer-events-none animate-laser-flash"
            >
              <line
                x1="74"
                y1="50"
                x2={laserBeam.x}
                y2={laserBeam.y}
                stroke={laserBeam.isThreat ? '#22d3ee' : '#fbbf24'}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle
                cx={laserBeam.x}
                cy={laserBeam.y}
                r="3.2"
                fill={laserBeam.isThreat ? '#34d399' : '#fbbf24'}
              />
            </svg>
          )}

          {/* Home Server Zone on Right */}
          <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-24 bg-gradient-to-l from-emerald-950/90 to-transparent border-l border-emerald-500/30 flex flex-col items-center justify-center p-2 z-10 pointer-events-none">
            <div className="p-2 rounded-xl bg-slate-950/80 border border-emerald-400/40 text-emerald-300 mb-1">
              <Server className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono text-emerald-300 font-bold text-center leading-tight">
              HOME SERVER
            </span>
          </div>

          {/* Live Feedback Pill */}
          {toastMsg && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
              <div
                className={`px-3.5 py-1.5 rounded-full font-mono text-xs font-bold border shadow-lg backdrop-blur-md whitespace-nowrap ${
                  toastMsg.tone === 'emerald'
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                    : toastMsg.tone === 'red'
                    ? 'bg-red-950/90 border-red-400 text-red-200'
                    : toastMsg.tone === 'amber'
                    ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                    : 'bg-cyan-950/90 border-cyan-400 text-cyan-200'
                }`}
              >
                {toastMsg.text}
              </div>
            </div>
          )}

          {/* Idle Start Overlay */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 z-20 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center text-center p-5">
              <ShieldCheck className="w-12 h-12 text-emerald-400 mb-2" />
              <h3 className="text-lg sm:text-xl font-cyber font-bold text-white">
                Ready to Defend Wave {wave}?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mt-1 mb-4">
                Tap red threat packets right on the conveyor belt to zap them before they reach the Home Server. Let green safe packets pass!
              </p>
              <button
                type="button"
                onClick={() => startWave(wave)}
                className="tactile-key px-7 py-3.5 min-h-[50px] rounded-xl font-mono text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow-[0_0_24px_rgba(16,185,129,0.35)]"
              >
                Start Wave {wave}
              </button>
            </div>
          )}

          {/* Paused Overlay */}
          {gameState === 'paused' && (
            <div className="absolute inset-0 z-20 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center text-center p-5">
              <h3 className="text-xl font-cyber font-bold text-white mb-4">Wave Paused</h3>
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="tactile-key px-7 py-3.5 min-h-[50px] rounded-xl font-mono text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer"
              >
                Resume Wave
              </button>
            </div>
          )}

          {/* Lost Overlay */}
          {gameState === 'lost' && (
            <div className="absolute inset-0 z-20 bg-red-950/85 backdrop-blur-xs flex flex-col items-center justify-center text-center p-5">
              <AlertOctagon className="w-12 h-12 text-red-400 mb-2" />
              <h3 className="text-xl font-cyber font-bold text-white">Shields Overloaded!</h3>
              <p className="text-sm text-red-200 max-w-md mt-1 mb-4">
                Too many threats reached the Home Server. Give Wave {wave} another shot!
              </p>
              <button
                type="button"
                onClick={() => startWave(wave)}
                className="tactile-key px-7 py-3.5 min-h-[50px] rounded-xl font-mono text-sm font-bold bg-white hover:bg-slate-200 text-slate-950 cursor-pointer"
              >
                Try Wave {wave} Again
              </button>
            </div>
          )}

          {/* Traveling & Fading Packets */}
          {packets.map((pkt) => {
            const topPct = LANE_TOP_PCT[pkt.lane] ?? 50

            if (pkt.status === 'zapped') {
              return (
                <div
                  key={pkt.id}
                  style={{ left: `${pkt.progress}%`, top: `${topPct}%`, transform: 'translate(-50%, -50%)' }}
                  className="absolute z-20 px-3 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-400 text-emerald-300 font-mono text-xs font-bold pointer-events-none"
                >
                  💥 ZAPPED!
                </div>
              )
            }

            if (pkt.status === 'zapped_friendly') {
              return (
                <div
                  key={pkt.id}
                  style={{ left: `${pkt.progress}%`, top: `${topPct}%`, transform: 'translate(-50%, -50%)' }}
                  className="absolute z-20 px-3 py-1.5 rounded-xl bg-amber-950/90 border border-amber-400 text-amber-300 font-mono text-xs font-bold pointer-events-none"
                >
                  ⚠️ SAFE PACKET!
                </div>
              )
            }

            if (pkt.status === 'delivered' || pkt.status === 'breached') {
              return (
                <div
                  key={pkt.id}
                  style={{ right: '1rem', top: `${topPct}%`, transform: 'translateY(-50%)' }}
                  className={`absolute z-20 px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold pointer-events-none ${
                    pkt.status === 'delivered'
                      ? 'bg-emerald-950/90 border border-emerald-400 text-emerald-300'
                      : 'bg-red-950/90 border border-red-400 text-red-300'
                  }`}
                >
                  {pkt.status === 'delivered' ? '✓ SAFE' : '✕ BREACH'}
                </div>
              )
            }

            return (
              <button
                key={pkt.id}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  zapPacket(pkt.id)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    zapPacket(pkt.id)
                  }
                }}
                style={{
                  left: `${Math.min(86, pkt.progress)}%`,
                  top: `${topPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                title={pkt.isThreat ? `Tap to ZAP ${pkt.name}!` : `${pkt.name} is safe — let it pass!`}
                className={`tactile-key absolute z-20 px-3.5 py-2.5 rounded-2xl border-2 cursor-pointer flex items-center gap-2.5 shadow-lg min-h-[54px] min-w-[120px] ${
                  pkt.isThreat
                    ? 'bg-red-950/95 border-red-400 hover:border-red-300 text-white shadow-[0_0_18px_rgba(248,113,113,0.45)]'
                    : 'bg-emerald-950/95 border-emerald-400 hover:border-emerald-300 text-white shadow-[0_0_14px_rgba(52,211,153,0.28)]'
                }`}
              >
                <span className="text-2xl leading-none">{pkt.icon}</span>
                <div className="text-left leading-tight">
                  <div className="text-xs sm:text-sm font-bold whitespace-nowrap">{pkt.name}</div>
                  <div
                    className={`text-[10px] font-mono font-bold ${
                      pkt.isThreat ? 'text-red-300' : 'text-emerald-300'
                    }`}
                  >
                    {pkt.isThreat ? '⚡ TAP TO ZAP' : '✓ SAFE'}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Controls Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-mono text-slate-300">
            <span>
              Zapped: <strong className="text-emerald-300">{zappedCount}</strong>
            </span>
            <span>
              Safe Delivered: <strong className="text-cyan-300">{deliveredCount}</strong>
            </span>
            <span>
              Breaches: <strong className="text-red-300">{breachCount}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-mono">
              <span className="text-slate-500 px-2">Speed:</span>
              {[1, 1.5, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeedMultiplier(s)}
                  className={`tactile-key px-3 py-2 min-h-[40px] min-w-[44px] rounded-lg cursor-pointer font-bold ${
                    speedMultiplier === s
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                if (gameState !== 'playing') return
                e.preventDefault()
                fireAutoLaser()
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  fireAutoLaser()
                }
              }}
              disabled={gameState !== 'playing'}
              className={`tactile-key flex items-center justify-center gap-2 px-5 py-3 min-h-[52px] rounded-xl font-mono text-sm font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                activeThreatsCount > 0
                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.45)]'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <Zap className="w-5 h-5 fill-current text-amber-300" />
              <span>Zap Closest Threat ({activeThreatsCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Wave Victory Card */}
      {gameState === 'won' && (
        <div className="rounded-2xl border border-emerald-400/60 bg-gradient-to-r from-emerald-950/60 via-[#0d241d] to-[#0b1817] p-6 text-center space-y-4 animate-fade-in">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300">
            <Sparkles className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-2xl font-cyber font-bold text-white">
              Wave {wave} Cleared!
            </h3>
            <p className="text-sm text-emerald-100/90 mt-1 max-w-lg mx-auto">
              Awesome defense, Agent! You earned <strong>+100 XP</strong> and finished with{' '}
              <strong>{integrity}%</strong> shield health.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {wave < 3 ? (
              <button
                type="button"
                onClick={() => startWave(wave + 1)}
                className="tactile-key px-6 py-3 min-h-[48px] rounded-xl font-mono text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer flex items-center gap-1.5"
              >
                <Flame className="w-4 h-4" />
                <span>Play Wave {wave + 1}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startWave(1)}
                className="tactile-key px-6 py-3 min-h-[48px] rounded-xl font-mono text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer"
              >
                Replay Wave 1
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveSocModule('armor')}
              className="tactile-key px-6 py-3 min-h-[48px] rounded-xl font-mono text-sm font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer flex items-center gap-1.5"
            >
              <span>Next: Password Armor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
