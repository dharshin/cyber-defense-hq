import { useState, useMemo, useRef, useEffect } from 'react'
import {
  Lock,
  Shield,
  Eye,
  EyeOff,
  Sparkles,
  Bot,
  Flame,
  CheckCircle2,
  RefreshCw,
  Copy,
  Check,
  ArrowRight,
  Delete,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { analyzePassword } from '../../utils/passwordStrength'
import MissionGuide from '../common/MissionGuide'

const BASE_QUICK_WORDS = ['Cyber', 'Rocket', 'Shield', 'Ninja', 'Galaxy', 'Falcon']
const QUICK_SYMBOLS = ['!', '@', '#', '$', '%', '&', '*']
const QUICK_NUMBERS = ['7', '42', '99', '2026']

export default function PasswordArmor() {
  const {
    agentName,
    addXp,
    playKeyClick,
    playSuccess,
    playAlarm,
    playLaserZap,
    playFanfare,
    unlockBadge,
    unlockedBadges,
    triggerConfetti,
    setActiveSocModule,
  } = useAgent()

  const cleanAgentWord = useMemo(() => {
    const cleaned = String(agentName || '').replace(/[^A-Za-z]/g, '')
    return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1, 10) : 'Nova'
  }, [agentName])

  const QUICK_WORDS = useMemo(
    () => [BASE_QUICK_WORDS[0], cleanAgentWord, ...BASE_QUICK_WORDS.slice(1)],
    [cleanAgentWord]
  )

  const [password, setPassword] = useState(() => `Cyber${cleanAgentWord}`)
  const [showPassword, setShowPassword] = useState(true)
  const [isSimulatingHack, setIsSimulatingHack] = useState(false)
  const [hackLog, setHackLog] = useState('')
  const [hackOutcome, setHackOutcome] = useState(null) // null | 'passed' | 'cracked'
  const [copied, setCopied] = useState(false)

  const intervalRef = useRef(null)
  const hasIronFortress = unlockedBadges?.includes('armor_master')

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const analysis = useMemo(() => analyzePassword(password), [password])

  const runHackerBotSimulation = () => {
    if (isSimulatingHack || !password) return
    if (intervalRef.current) clearInterval(intervalRef.current)

    setIsSimulatingHack(true)
    setHackOutcome(null)
    playAlarm?.()
    setHackLog('Starting brute-force password test at 1 billion guesses/sec...')

    let step = 0
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'

    intervalRef.current = setInterval(() => {
      step += 1
      const sample = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
      setHackLog(`Hacker Bot Guess #${(step * 142000).toLocaleString()}: ${sample}`)

      if (step >= 6) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
        setIsSimulatingHack(false)

        const isStrongDuration = analysis.crackSeconds >= 365.25 * 86400

        if (analysis.isMaxArmor && !analysis.isCommonWord) {
          playSuccess?.()
          playFanfare?.()
          triggerConfetti?.()
          if (!hasIronFortress) {
            addXp(125)
          }
          unlockBadge?.('armor_master')
          setHackOutcome('passed')
          setHackLog(`BLOCKED! Hacker Bot gave up — estimated crack time: ${analysis.timeToCrack}.`)
        } else if (isStrongDuration && !analysis.isCommonWord) {
          playSuccess?.()
          setHackOutcome('passed')
          setHackLog(
            `BLOCKED! Great length (${analysis.timeToCrack})! Equip the missing Robot Armor pieces on the left to also earn the Iron Fortress badge.`
          )
        } else {
          playLaserZap?.()
          setHackOutcome('cracked')
          setHackLog(
            `CRACKED in ${analysis.timeToCrack}! Make it longer or mix uppercase, numbers, and symbols.`
          )
        }
      }
    }, 200)
  }

  const appendText = (text) => {
    playKeyClick?.()
    setHackOutcome(null)
    setPassword((prev) => prev + text)
  }

  const secureRandomInt = (max) => {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1)
      crypto.getRandomValues(buf)
      return buf[0] % max
    }
    return Math.floor(Math.random() * max)
  }

  const generateSuperPassword = () => {
    playSuccess?.()
    const word = QUICK_WORDS[secureRandomInt(QUICK_WORDS.length)]
    const num = 100 + secureRandomInt(900)
    const sym = QUICK_SYMBOLS[secureRandomInt(QUICK_SYMBOLS.length)]
    setHackOutcome(null)
    setPassword(`${word}#${cleanAgentWord}${num}${sym}`)
  }

  const copyToClipboard = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(password).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
      playKeyClick?.()
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#18130c]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Password Armor Lab
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300">
                {analysis.criteriaMetCount} / 4 Armor Pieces
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Stronger passwords give your Defender Robot stronger cyber armor!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={generateSuperPassword}
          className="tactile-key flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Generate Idea</span>
        </button>
      </div>

      {/* Clear 3-Step Guide */}
      <MissionGuide
        accent="amber"
        lessonId="passwords"
        title="How to Build Unbreakable Armor"
        steps={[
          'Type a password or tap the quick Word, Number, and Symbol buttons below.',
          'Equip all 4 upgrades on your Defender Robot: 8+ letters, UPPERCASE, a Number, and a Symbol (!@#$).',
          'Tap "Test Against Hacker Bot" to defeat the bot and unlock the Iron Fortress badge!',
        ]}
      />

      {/* Main 2-Column Workspace (Side-by-side on iPad Portrait md: AND Landscape lg:) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5">
        {/* Left: Defender Robot Visual + 4 Armor Checklist */}
        <div className="md:col-span-5 lg:col-span-6">
          <div className="rounded-2xl border border-slate-800 bg-[#0d121f] p-5 flex flex-col items-center justify-between gap-4 h-full">
            <div className="w-full flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800">
              <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                <Shield className="w-4 h-4" />
                DEFENDER ROBOT
              </span>
              <span className="text-white font-bold">{analysis.criteriaMetCount} / 4 EQUIPPED</span>
            </div>

            {/* Robot SVG Stage */}
            <div className="relative w-full max-w-xs h-64 sm:h-72 flex items-center justify-center">
              {/* Vault Door */}
              <div className="absolute inset-4 rounded-full border-4 border-slate-800 bg-[#080d19] flex items-center justify-center pointer-events-none">
                <div className="w-36 h-36 rounded-full border border-slate-700/50 flex items-center justify-center">
                  <div className="w-full h-0.5 bg-slate-800 absolute" />
                  <div className="h-full w-0.5 bg-slate-800 absolute" />
                </div>
              </div>

              {/* Forcefield Ring when Symbol is present */}
              {analysis.criteria.symbols && (
                <div className="absolute inset-1 rounded-full border-2 border-cyan-400/75 bg-cyan-500/10 shadow-[0_0_28px_rgba(34,211,238,0.35)] pointer-events-none z-20" />
              )}

              <svg
                viewBox="0 0 200 240"
                className="w-52 h-64 relative z-10 drop-shadow-[0_10px_20px_rgba(0,0,0,0.75)]"
              >
                {/* Legs */}
                <rect x="75" y="170" width="16" height="38" rx="6" fill="#334155" />
                <rect x="109" y="170" width="16" height="38" rx="6" fill="#334155" />
                <rect x="70" y="202" width="24" height="12" rx="4" fill="#1e293b" />
                <rect x="106" y="202" width="24" height="12" rx="4" fill="#1e293b" />

                {/* Torso */}
                <rect x="65" y="90" width="70" height="85" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="3" />
                <circle
                  cx="100"
                  cy="132"
                  r="14"
                  fill="#0f172a"
                  stroke={analysis.isMaxArmor ? '#22d3ee' : '#f59e0b'}
                  strokeWidth="2.5"
                />
                <circle cx="100" cy="132" r="7" fill={analysis.isMaxArmor ? '#22d3ee' : '#f59e0b'} />

                {/* Head */}
                <rect x="74" y="44" width="52" height="42" rx="10" fill="#334155" stroke="#475569" strokeWidth="2.5" />
                <line x1="100" y1="44" x2="100" y2="24" stroke="#64748b" strokeWidth="3" />
                <circle cx="100" cy="22" r="4.5" fill={analysis.criteria.symbols ? '#22d3ee' : '#f59e0b'} />

                {/* Eyes */}
                <rect x="82" y="56" width="36" height="14" rx="4" fill="#020617" />
                <circle cx="91" cy="63" r="3.5" fill="#34d399" />
                <circle cx="109" cy="63" r="3.5" fill="#34d399" />

                {/* Helmet (Uppercase) */}
                {analysis.criteria.uppercase ? (
                  <g>
                    <path
                      d="M68 40 Q100 12 132 40 L132 54 L68 54 Z"
                      fill="url(#goldGradient)"
                      stroke="#fbbf24"
                      strokeWidth="2.5"
                    />
                    <polygon points="100,8 92,26 108,26" fill="#f59e0b" stroke="#fbbf24" />
                    <rect x="78" y="50" width="44" height="6" rx="2" fill="#22d3ee" />
                  </g>
                ) : analysis.shieldTier === 'wood' ? (
                  <g>
                    <path d="M70 42 Q100 24 130 42 Z" fill="#eab308" stroke="#ca8a04" strokeWidth="2" />
                    <line x1="66" y1="42" x2="134" y2="42" stroke="#ca8a04" strokeWidth="3" />
                  </g>
                ) : null}

                {/* Right Arm + Energy Blade (Numbers) */}
                <rect x="42" y="96" width="22" height="14" rx="6" fill="#334155" />
                <rect x="36" y="104" width="14" height="40" rx="6" fill="#1e293b" />
                {analysis.criteria.numbers ? (
                  <g>
                    <rect x="38" y="140" width="10" height="16" rx="2" fill="#475569" />
                    <path d="M41 140 L45 140 L48 70 L43 45 L38 70 Z" fill="#22d3ee" stroke="#38bdf8" strokeWidth="2" />
                    <polyline points="43,135 40,105 46,90 41,60 43,45" stroke="#ffffff" strokeWidth="1.5" fill="none" />
                  </g>
                ) : (
                  <circle cx="43" cy="146" r="6" fill="#475569" />
                )}

                {/* Left Arm + Shield (Length) */}
                <rect x="136" y="96" width="22" height="14" rx="6" fill="#334155" />
                <rect x="150" y="104" width="14" height="40" rx="6" fill="#1e293b" />
                {analysis.shieldTier === 'steel' ? (
                  <g>
                    <path
                      d="M138 90 L186 90 Q188 150 162 178 Q136 150 138 90 Z"
                      fill="#1e293b"
                      stroke="#22d3ee"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M144 98 L180 98 Q182 144 162 168 Q142 144 144 98 Z"
                      fill="#0f172a"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                    />
                    <polygon points="162,112 172,126 162,142 152,126" fill="#22d3ee" />
                  </g>
                ) : analysis.shieldTier === 'wood' ? (
                  <g>
                    <path
                      d="M142 100 L182 100 Q184 145 162 166 Q140 145 142 100 Z"
                      fill="#78350f"
                      stroke="#b45309"
                      strokeWidth="3"
                    />
                    <line x1="162" y1="100" x2="162" y2="164" stroke="#451a03" strokeWidth="2" />
                    <circle cx="162" cy="132" r="6" fill="#d97706" />
                  </g>
                ) : (
                  <g>
                    <rect
                      x="140"
                      y="105"
                      width="42"
                      height="52"
                      rx="4"
                      fill="#a16207"
                      stroke="#713f12"
                      strokeWidth="2"
                      transform="rotate(-5 160 130)"
                    />
                    <rect
                      x="135"
                      y="125"
                      width="50"
                      height="8"
                      rx="1"
                      fill="#cbd5e1"
                      opacity="0.8"
                      transform="rotate(25 160 130)"
                    />
                    <text x="148" y="148" fontSize="11" fill="#713f12" fontWeight="bold">
                      BOX
                    </text>
                  </g>
                )}

                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fde047" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* 4-Piece Armor Checklist */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              {[
                { met: analysis.criteria.length, icon: '🛡️', name: 'Steel Shield', req: '8+ characters' },
                { met: analysis.criteria.uppercase, icon: '🪖', name: 'Knight Visor', req: 'A-Z uppercase' },
                { met: analysis.criteria.numbers, icon: '⚡', name: 'Energy Blade', req: '0-9 number' },
                { met: analysis.criteria.symbols, icon: '🔮', name: 'Forcefield', req: '!@#$ symbol' },
              ].map((item) => (
                <div
                  key={item.name}
                  className={`p-3 rounded-xl border text-xs font-mono flex items-center justify-between gap-2 transition-colors ${
                    item.met
                      ? 'border-emerald-500/45 bg-emerald-950/25 text-emerald-200'
                      : 'border-slate-800 bg-slate-900/50 text-slate-400'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-100 truncate">
                      {item.icon} {item.name}
                    </div>
                    <div className="text-[11px] opacity-80">{item.req}</div>
                  </div>
                  {item.met ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="text-[10px] font-bold uppercase text-slate-500 shrink-0">Missing</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Password Forge & Hacker Bot Battle */}
        <div className="md:col-span-7 lg:col-span-6 space-y-4 lg:space-y-5">
          {/* Step 1: Forge Password */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d121f] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="password-armor-input" className="text-xs font-mono uppercase text-amber-300 font-bold">
                Step 1 • Build Your Password
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={copyToClipboard}
                  className="tactile-key w-11 h-11 text-slate-300 hover:text-white rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center cursor-pointer"
                  title="Copy password"
                  aria-label="Copy password"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="tactile-key w-11 h-11 text-slate-300 hover:text-white rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center cursor-pointer"
                  title={showPassword ? 'Hide characters' : 'Show characters'}
                  aria-label={showPassword ? 'Hide characters' : 'Show characters'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                id="password-armor-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setHackOutcome(null)
                  setPassword(e.target.value)
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="Type or tap pieces below..."
                className="w-full bg-slate-950 border border-amber-500/45 rounded-xl px-4 py-3.5 pr-22 font-mono text-base sm:text-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 font-semibold">
                {password.length} chars
              </span>
            </div>

            {/* iPad Touch-Friendly Quick Tap Keycaps (All 44px+ Targets) */}
            <div className="space-y-3 pt-1 select-none">
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-500 font-bold uppercase">Tap to Add Words</span>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_WORDS.slice(0, 5).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => appendText(w)}
                      className="tactile-key px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-mono text-xs sm:text-sm font-bold border border-slate-700 cursor-pointer"
                    >
                      +{w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-500 font-bold uppercase">Numbers</span>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_NUMBERS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => appendText(n)}
                      className="tactile-key px-3.5 py-2 min-h-[44px] min-w-[48px] rounded-xl bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 font-mono text-xs sm:text-sm font-bold border border-emerald-500/35 cursor-pointer"
                    >
                      +{n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-500 font-bold uppercase">Symbols & Edit</span>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_SYMBOLS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => appendText(s)}
                      className="tactile-key w-11 h-11 rounded-xl bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-300 font-mono text-base font-bold border border-cyan-500/35 flex items-center justify-center cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick?.()
                      setHackOutcome(null)
                      setPassword((prev) => prev.slice(0, -1))
                    }}
                    aria-label="Backspace last character"
                    title="Delete last character"
                    className="tactile-key ml-auto px-3.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-mono text-xs font-bold border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Delete className="w-4 h-4" />
                    <span>Del</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick?.()
                      setHackOutcome(null)
                      setPassword('')
                    }}
                    className="tactile-key px-3.5 min-h-[44px] rounded-xl text-red-300 hover:bg-red-950/50 font-mono text-xs font-bold border border-red-500/30 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Test Against Hacker Bot */}
          <div className="rounded-2xl border border-red-500/30 bg-[#150c12] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-red-950/80">
              <div className="flex items-center gap-2 text-red-300 font-mono text-xs font-bold uppercase">
                <Bot className="w-4 h-4" />
                <span>Step 2 • Test Against Hacker Bot</span>
              </div>
              <span className={`font-mono text-xs font-bold ${analysis.crackColor}`}>
                {analysis.crackRating}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase text-slate-400">
                  Estimated Crack Time (at 1B guesses/sec)
                </div>
                <div className={`text-xl sm:text-2xl font-mono font-bold mt-0.5 ${analysis.crackColor}`}>
                  {analysis.timeToCrack}
                </div>
                {analysis.len > 0 && (
                  <div className="text-[11px] font-mono text-slate-400 mt-1">
                    {analysis.entropyBits} bits of strength • {analysis.poolSize} possible chars/spot
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={runHackerBotSimulation}
                disabled={isSimulatingHack || !password}
                className={`tactile-key px-5 py-3.5 min-h-[50px] rounded-xl font-mono text-xs sm:text-sm font-bold text-white cursor-pointer disabled:opacity-45 flex items-center justify-center gap-2 shrink-0 ${
                  analysis.isMaxArmor
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                    : 'bg-red-600 hover:bg-red-500'
                }`}
              >
                {isSimulatingHack ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Flame className="w-4 h-4" />
                )}
                <span>{isSimulatingHack ? 'Testing...' : 'Test Against Hacker Bot'}</span>
              </button>
            </div>

            {/* Bot Log */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs sm:text-sm text-slate-300 leading-relaxed">
              {hackLog ? (
                <span
                  className={
                    hackOutcome === 'passed'
                      ? 'text-emerald-300 font-semibold'
                      : hackOutcome === 'cracked'
                      ? 'text-red-300 font-semibold'
                      : 'text-amber-300'
                  }
                >
                  {hackLog}
                </span>
              ) : (
                <span>{analysis.botStatus}</span>
              )}
            </div>

            {/* Clear Status Callout (Never falsely claims unlocked before test!) */}
            {hasIronFortress ? (
              <div className="p-4 rounded-xl border border-emerald-500/45 bg-emerald-950/30 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-cyber font-bold text-sm text-emerald-200">
                      Iron Fortress Badge Unlocked!
                    </div>
                    <div className="text-xs text-slate-300">
                      Your Defender Robot passed the Hacker Bot challenge.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSocModule('cipher')}
                  className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next: Cipher Wheel</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : analysis.isMaxArmor ? (
              <div className="p-3.5 rounded-xl border border-cyan-400/45 bg-cyan-950/30 text-xs sm:text-sm text-cyan-200 font-medium flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>
                  Max Armor Ready! Tap <strong>"Test Against Hacker Bot"</strong> above to prove your shield and unlock the Iron Fortress badge.
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
