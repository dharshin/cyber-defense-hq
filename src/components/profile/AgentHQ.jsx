import { useState, useRef } from 'react'
import {
  Award,
  Lock,
  CheckCircle2,
  Edit2,
  Check,
  X,
  Shield,
  Sparkles,
  FileText,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  BookOpen,
  Settings,
  Volume2,
  VolumeX,
  Tv,
  Tablet,
  Type,
  TrendingUp,
  ArrowRight,
  Radio,
  ShieldAlert,
  Binary,
  Terminal,
  Waves,
  Cpu,
  KeyRound,
  Fingerprint,
  GraduationCap,
  Palette,
  Upload,
  Trash2,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { BADGES } from '../../constants/badges'
import { CYBER_LESSONS } from '../../constants/lessons'
import { TERMINAL_MISSIONS } from '../../constants/terminalMissions'
import { RANKS } from '../../constants/ranks'
import { HQ_CONFIG } from '../../config/hqConfig'
import { LOGO_PRESETS, DEFAULT_BRAND } from '../../config/brandConfig'
import BrandLogo from '../common/BrandLogo'
import { INITIAL_INCIDENTS } from '../../constants/incidents'
import { CIPHER_PUZZLES } from '../../utils/ciphers'
import {
  MORSE_PUZZLES,
  BINARY_PUZZLES,
  CRYPTOGRAM_PUZZLES,
  VAULT_CHALLENGES,
  TAMPER_CHALLENGES,
} from '../../utils/encodings'

const AVATARS = [
  { id: 'robot', emoji: '🤖', name: 'Cyber Bot' },
  { id: 'cat', emoji: '🐱', name: 'Cyber Kitty' },
  { id: 'astronaut', emoji: '👩‍🚀', name: 'Star Operative' },
  { id: 'ninja', emoji: '🥷', name: 'Shadow Coder' },
  { id: 'fox', emoji: '🦊', name: 'Cyber Fox' },
  { id: 'owl', emoji: '🦉', name: 'Night Owl' },
]

export default function AgentHQ() {
  const {
    agentName,
    setAgentName,
    hqTitle,
    setHqTitle,
    hqSubtitle,
    setHqSubtitle,
    logoId,
    setLogoId,
    customLogoUrl,
    setCustomLogoUrl,
    resetBrand,
    avatar,
    setAvatar,
    xp,
    rank,
    xpProgressPercent,
    unlockedBadges,
    triggerConfetti,
    navigateToStation,
    resetProgress,
    resolvedIncidents,
    solvedCiphers,
    solvedMorse,
    solvedBinary,
    solvedCryptograms,
    solvedVault,
    completedLessons,
    completedTerminalMissions,
    firewallBestWave,
    soundMuted,
    toggleSound,
    crtEnabled,
    toggleCrt,
    textSize,
    setTextSize,
    isIpad,
    ipadOverride,
    setIpadMode,
    playKeyClick,
    playSuccess,
    playFanfare,
  } = useAgent()

  const [section, setSection] = useState('badges') // 'badges' | 'notes' | 'ranks' | 'settings'
  const [isEditingName, setIsEditingName] = useState(false)
  const [tempName, setTempName] = useState(agentName)
  const [selectedBadge, setSelectedBadge] = useState(null)
  const [selectedHqNote, setSelectedHqNote] = useState(null)
  const [badgeFilter, setBadgeFilter] = useState('all') // 'all' | 'unlocked' | 'locked'
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [logoUploadError, setLogoUploadError] = useState('')
  const logoFileInputRef = useRef(null)

  const handleSaveName = (e) => {
    e?.preventDefault()
    if (tempName.trim()) {
      setAgentName(tempName.trim())
      playSuccess?.()
    }
    setIsEditingName(false)
  }

  const handleCancelName = () => {
    setTempName(agentName)
    setIsEditingName(false)
  }

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoUploadError('')

    const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp'])
    if (!allowedTypes.has(file.type)) {
      setLogoUploadError('Please pick a PNG, JPG, or WebP image file.')
      e.target.value = ''
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      setLogoUploadError('Image is too large (max 4 MB).')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      if (!dataUrl) return

      // Always re-encode uploaded images via canvas to a safe 128x128 PNG
      const img = new Image()
      img.onload = () => {
        try {
          const size = 128
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            setLogoUploadError('Could not process that image. Please try another file.')
            return
          }
          const minDim = Math.min(img.width, img.height)
          const sx = (img.width - minDim) / 2
          const sy = (img.height - minDim) / 2
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size)
          const resized = canvas.toDataURL('image/png')
          setCustomLogoUrl(resized)
          playSuccess?.()
        } catch {
          setLogoUploadError('Could not process that image. Please try a PNG, JPG, or WebP file.')
        }
      }
      img.onerror = () => {
        setLogoUploadError('Could not load that image. Please try another file.')
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const resolvedCount = Object.values(resolvedIncidents || {}).filter((r) => r?.resolved).length
  const solvedCipherCount = Object.keys(solvedCiphers || {}).length
  const solvedMorseCount = Object.keys(solvedMorse || {}).length
  const solvedBinaryCount = Object.keys(solvedBinary || {}).length
  const solvedCryptogramCount = Object.keys(solvedCryptograms || {}).length
  const solvedVaultCount = Object.keys(solvedVault || {}).length
  const completedLessonsCount = CYBER_LESSONS.filter((l) => completedLessons?.[l.id]).length
  const totalVaultCount = VAULT_CHALLENGES.length + TAMPER_CHALLENGES.length
  const totalCryptoSolved =
    solvedCipherCount + solvedMorseCount + solvedBinaryCount + solvedCryptogramCount + solvedVaultCount
  const totalCryptoCount =
    CIPHER_PUZZLES.length +
    MORSE_PUZZLES.length +
    BINARY_PUZZLES.length +
    CRYPTOGRAM_PUZZLES.length +
    totalVaultCount
  const terminalMissionCount = TERMINAL_MISSIONS.filter((m) =>
    completedTerminalMissions?.includes(m.id)
  ).length

  const stationProgress = [
    {
      id: 'radar',
      name: 'Incident Radar',
      icon: Radio,
      color: 'text-cyan-400',
      progress: `${resolvedCount}/${INITIAL_INCIDENTS.length} triaged`,
      done: resolvedCount >= INITIAL_INCIDENTS.length,
      onOpen: () => navigateToStation('soc', 'radar'),
    },
    {
      id: 'firewall',
      name: 'Packet Firewall',
      icon: ShieldAlert,
      color: 'text-emerald-400',
      progress: firewallBestWave > 0 ? `Wave ${firewallBestWave}/3 cleared` : 'Ready to play',
      done: firewallBestWave >= 1,
      onOpen: () => navigateToStation('soc', 'firewall'),
    },
    {
      id: 'armor',
      name: 'Password Armor',
      icon: Lock,
      color: 'text-amber-400',
      progress: unlockedBadges.includes('armor_master') ? 'Fortress forged' : 'Forge armor',
      done: unlockedBadges.includes('armor_master'),
      onOpen: () => navigateToStation('soc', 'armor'),
    },
    {
      id: 'cipher',
      name: 'Cipher Wheel',
      icon: Binary,
      color: 'text-pink-400',
      progress: `${solvedCipherCount}/${CIPHER_PUZZLES.length} decoded`,
      done: solvedCipherCount >= CIPHER_PUZZLES.length,
      onOpen: () => navigateToStation('soc', 'cipher'),
    },
    {
      id: 'morse',
      name: 'Morse Telegraph',
      icon: Waves,
      color: 'text-indigo-400',
      progress: `${solvedMorseCount}/${MORSE_PUZZLES.length} signals`,
      done: solvedMorseCount >= MORSE_PUZZLES.length,
      onOpen: () => navigateToStation('soc', 'morse'),
    },
    {
      id: 'binary',
      name: 'Binary Bit Lab',
      icon: Cpu,
      color: 'text-sky-400',
      progress: `${solvedBinaryCount}/${BINARY_PUZZLES.length} missions`,
      done: solvedBinaryCount >= BINARY_PUZZLES.length,
      onOpen: () => navigateToStation('soc', 'binary'),
    },
    {
      id: 'cryptogram',
      name: 'Symbol Codebreaker',
      icon: KeyRound,
      color: 'text-purple-400',
      progress: `${solvedCryptogramCount}/${CRYPTOGRAM_PUZZLES.length} cracked`,
      done: solvedCryptogramCount >= CRYPTOGRAM_PUZZLES.length,
      onOpen: () => navigateToStation('soc', 'cryptogram'),
    },
    {
      id: 'vault',
      name: 'Encoding Vault',
      icon: Fingerprint,
      color: 'text-teal-400',
      progress: `${solvedVaultCount}/${totalVaultCount} cleared`,
      done: solvedVaultCount >= totalVaultCount,
      onOpen: () => navigateToStation('soc', 'vault'),
    },
    {
      id: 'terminal',
      name: 'Terminal Quest',
      icon: Terminal,
      color: 'text-emerald-300',
      progress: `${terminalMissionCount}/${TERMINAL_MISSIONS.length} tasks`,
      done: terminalMissionCount >= TERMINAL_MISSIONS.length,
      onOpen: () => navigateToStation('terminal'),
    },
    {
      id: 'academy',
      name: 'Cyber Academy',
      icon: GraduationCap,
      color: 'text-amber-300',
      progress: `${completedLessonsCount}/${CYBER_LESSONS.length} lessons`,
      done: completedLessonsCount >= CYBER_LESSONS.length,
      onOpen: () => navigateToStation('academy'),
    },
  ]

  const filteredBadges = BADGES.filter((badge) => {
    if (badgeFilter === 'unlocked') return unlockedBadges.includes(badge.id)
    if (badgeFilter === 'locked') return !unlockedBadges.includes(badge.id)
    return true
  })

  const activeAvatar = AVATARS.find((a) => a.id === avatar) || AVATARS[0]

  const sectionTabs = [
    { id: 'badges', label: 'Badges & Progress', icon: Award, count: `${unlockedBadges.length}/${BADGES.length}` },
    { id: 'notes', label: 'HQ Notes', icon: FileText, count: String((HQ_CONFIG?.hqNotes || []).length) },
    { id: 'ranks', label: 'Rank Roadmap', icon: TrendingUp },
    { id: 'settings', label: 'Branding & Settings', icon: Settings },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Operative Profile Hero Card */}
      <section className="rounded-3xl border border-pink-500/30 bg-gradient-to-br from-[#161026] via-[#12162b] to-[#0d1322] p-6 sm:p-7 relative overflow-hidden shadow-xl">
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start gap-6">
          {/* Avatar Display & Picker */}
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-900/90 border-2 border-pink-400/60 flex items-center justify-center text-5xl sm:text-6xl shadow-[0_0_28px_rgba(244,114,182,0.22)] select-none">
                {activeAvatar.emoji}
              </div>
              <span
                className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-lg bg-slate-950 border border-pink-400/50 text-sm shadow"
                title={rank.title}
              >
                {rank.badge}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950/70 p-1.5 rounded-2xl border border-slate-800 select-none">
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setAvatar(a.id)
                  }}
                  title={a.name}
                  aria-label={`Select avatar ${a.name}`}
                  className={`tactile-key w-11 h-11 rounded-xl text-xl flex items-center justify-center border transition-all cursor-pointer ${
                    avatar === a.id
                      ? 'border-pink-400 bg-pink-500/25 scale-105'
                      : 'border-transparent bg-slate-900/50 opacity-65 hover:opacity-100 hover:bg-slate-800'
                  }`}
                >
                  {a.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Operative Name, Rank & XP Bar */}
          <div className="flex-1 w-full text-center lg:text-left space-y-4">
            <div className="flex flex-col sm:flex-row items-center lg:items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-pink-300/90 font-semibold mb-1">
                  Cyber Defense Operative Profile
                </div>

                {isEditingName ? (
                  <form onSubmit={handleSaveName} className="flex items-center gap-2 justify-center lg:justify-start">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      maxLength={18}
                      aria-label="Agent Name"
                      autoCorrect="off"
                      spellCheck={false}
                      className="bg-slate-950 border border-pink-400 rounded-xl px-3.5 py-2 text-base sm:text-xl font-cyber text-white focus:outline-none focus:ring-2 focus:ring-pink-400 w-48"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="tactile-key w-11 h-11 rounded-xl bg-pink-600 hover:bg-pink-500 text-white flex items-center justify-center cursor-pointer"
                      title="Save Name"
                      aria-label="Save Name"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelName}
                      className="tactile-key w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
                      title="Cancel"
                      aria-label="Cancel"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 justify-center lg:justify-start">
                    <h1 className="text-2xl sm:text-3xl font-cyber font-bold text-white tracking-wide">
                      Agent {agentName}
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setTempName(agentName)
                        setIsEditingName(true)
                      }}
                      title="Change Agent Name"
                      aria-label="Change Agent Name"
                      className="tactile-key w-11 h-11 rounded-xl text-slate-400 hover:text-pink-300 hover:bg-pink-950/40 transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0">
                <span
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border border-slate-700/80 bg-slate-950/70 ${rank.color}`}
                >
                  {rank.badge} Level {rank.level} • {rank.title}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setSection('settings')
                  }}
                  title="Customize HQ Name, Title & Logo"
                  className="tactile-key px-3.5 py-2.5 min-h-[44px] rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Palette className="w-4 h-4 text-cyan-300" />
                  <span>Edit Title &amp; Logo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSuccess?.()
                    triggerConfetti()
                  }}
                  title="Launch celebration confetti!"
                  className="tactile-key px-3.5 py-2.5 min-h-[44px] rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/40 text-pink-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-pink-300" />
                  <span className="hidden sm:inline">Celebrate</span>
                </button>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="bg-slate-950/60 border border-slate-800/90 rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-slate-200 font-bold">
                  {xp} XP Earned
                </span>
                <span className="text-slate-400">
                  {rank.nextXp === Infinity
                    ? 'Maximum rank achieved!'
                    : `${rank.nextXp - xp} XP until Level ${rank.level + 1}`}
                </span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-pink-500 via-purple-400 to-cyan-400 h-full rounded-full transition-all duration-700"
                  style={{ width: `${xpProgressPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>{rank.title}</span>
                <span className="text-cyan-300 font-semibold">{xpProgressPercent}%</span>
                <span>{rank.nextXp === Infinity ? 'Top Operative' : `${rank.nextXp} XP`}</span>
              </div>
            </div>

            {/* Quick Summary Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-900/70 border border-slate-800/80 px-3.5 py-2.5">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Badges</div>
                <div className="text-lg font-cyber font-bold text-white mt-0.5">
                  {unlockedBadges.length} <span className="text-xs font-mono text-slate-500">/ {BADGES.length}</span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/70 border border-slate-800/80 px-3.5 py-2.5">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Signals Triaged</div>
                <div className="text-lg font-cyber font-bold text-cyan-300 mt-0.5">
                  {resolvedCount} <span className="text-xs font-mono text-slate-500">/ {INITIAL_INCIDENTS.length}</span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/70 border border-slate-800/80 px-3.5 py-2.5">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Codes Cracked</div>
                <div className="text-lg font-cyber font-bold text-pink-300 mt-0.5">
                  {totalCryptoSolved} <span className="text-xs font-mono text-slate-500">/ {totalCryptoCount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Agent HQ Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto touch-scroll no-scrollbar pb-0.5 select-none">
        {sectionTabs.map((tab) => {
          const Icon = tab.icon
          const isActive = section === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playKeyClick?.()
                setSection(tab.id)
              }}
              className={`tactile-key flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-pink-500/15 border-pink-400/60 text-pink-200 shadow-sm'
                  : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count && (
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-pink-500/25 text-pink-200' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* SECTION A: Badges & Mission Progress */}
      {section === 'badges' && (
        <div className="space-y-6 animate-fade-in">
          {/* Quick Station Launchpad */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322]/90 p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-cyber font-bold text-white">
                  Mission Stations Overview
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tap any station to keep earning XP and unlocking badges.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {stationProgress.map((st) => {
                const Icon = st.icon
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={st.onOpen}
                    className="tactile-key text-left p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-slate-600 hover:bg-slate-800/70 transition-all cursor-pointer group flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-5 h-5 ${st.color}`} />
                      {st.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white group-hover:text-cyan-200 transition-colors">
                        {st.name}
                      </div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">{st.progress}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Achievement Badges Grid */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-cyber font-bold text-white">
                  Trophy Badges
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Tap any badge to see how to unlock it and jump straight to its mission.
                </p>
              </div>

              <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 self-start sm:self-auto select-none">
                {[
                  { id: 'all', label: `All (${BADGES.length})` },
                  { id: 'unlocked', label: `Unlocked (${unlockedBadges.length})` },
                  { id: 'locked', label: `Locked (${BADGES.length - unlockedBadges.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      playKeyClick?.()
                      setBadgeFilter(f.id)
                    }}
                    className={`tactile-key px-3.5 py-2 min-h-[40px] rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer ${
                      badgeFilter === f.id
                        ? 'bg-pink-500/20 text-pink-200 border border-pink-500/40'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredBadges.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
                <p className="text-sm text-slate-300 font-medium">
                  {badgeFilter === 'unlocked'
                    ? 'No badges unlocked yet — tap any station above to earn your first badge!'
                    : 'Amazing! You have unlocked every single badge!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {filteredBadges.map((badge) => {
                  const isUnlocked = unlockedBadges.includes(badge.id)
                  return (
                    <button
                      key={badge.id}
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setSelectedBadge(badge)
                      }}
                      className={`tactile-key text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 group ${
                        isUnlocked
                          ? 'border-emerald-500/45 bg-gradient-to-b from-emerald-950/35 to-[#0d141c] hover:border-emerald-400'
                          : 'border-slate-800 bg-[#0d1322]/80 hover:border-pink-400/50 hover:bg-slate-900/80'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div
                            className={`text-3xl w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                              isUnlocked
                                ? 'bg-emerald-500/15 border border-emerald-400/40'
                                : 'bg-slate-800/70 border border-slate-700/60 grayscale opacity-60'
                            }`}
                          >
                            {badge.icon}
                          </div>

                          {isUnlocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/35">
                              <CheckCircle2 className="w-3 h-3" />
                              Earned
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-700">
                              <Lock className="w-3 h-3" />
                              +{badge.xp} XP
                            </span>
                          )}
                        </div>

                        <h3 className="font-cyber font-bold text-base text-white group-hover:text-pink-200 transition-colors">
                          {badge.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                          {badge.desc}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-500">{badge.category}</span>
                        <span className={isUnlocked ? 'text-emerald-400 font-semibold' : 'text-pink-300 font-semibold'}>
                          {isUnlocked ? `+${badge.xp} XP` : 'How to unlock →'}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION B: HQ Notes & Commendations */}
      {section === 'notes' && (
        <div className="space-y-5 animate-fade-in">
          {/* Welcome Message from HQ */}
          <div className="rounded-2xl border border-pink-500/35 bg-gradient-to-r from-pink-950/35 via-[#181024] to-[#0e1424] p-5 sm:p-6 flex items-start gap-4">
            <div className="text-3xl w-12 h-12 rounded-2xl bg-pink-500/15 border border-pink-400/35 flex items-center justify-center shrink-0">
              💌
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-pink-300 font-bold mb-1">
                Welcome Dispatch from HQ
              </div>
              <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                &ldquo;{HQ_CONFIG?.welcomeMessage || `Welcome back, Agent ${agentName}! All servers are running smoothly.`}&rdquo;
              </p>
            </div>
          </div>

          {/* Notes Cards */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-lg font-cyber font-bold text-white">
                Commendations &amp; Secret Recipes
              </h2>
              <span className="text-xs font-mono text-slate-400">
                Tip: You can also read these inside Terminal Quest using <code className="text-emerald-300">cd hq_notes</code>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(HQ_CONFIG?.hqNotes || []).map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setSelectedHqNote(note)
                  }}
                  className="tactile-key text-left p-5 rounded-2xl border border-slate-800 bg-[#0d1322]/90 hover:border-pink-400/50 hover:bg-slate-900/80 transition-all cursor-pointer group flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-pink-300 bg-pink-950/50 border border-pink-500/30 px-2 py-0.5 rounded-md">
                        📄 {note.filename}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-pink-300 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <h3 className="text-base font-cyber font-bold text-white mb-1.5">
                      {note.title}
                    </h3>
                    <p className="text-sm text-slate-300 line-clamp-3 leading-relaxed">
                      {note.content}
                    </p>
                  </div>
                  <div className="text-xs font-mono text-pink-300 font-semibold">
                    Click to read full note →
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION C: Rank Roadmap */}
      {section === 'ranks' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0d1322]/90 p-5 sm:p-6 space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg sm:text-xl font-cyber font-bold text-white">
              Operative Rank Roadmap
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Earn XP from missions, firewall waves, cipher puzzles, and badges to climb all 5 security ranks.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {RANKS.map((r) => {
              const isCurrent = rank.level === r.level
              const isAchieved = xp >= r.minXp
              return (
                <div
                  key={r.level}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                    isCurrent
                      ? 'border-pink-400/70 bg-pink-950/25 shadow-[0_0_24px_rgba(244,114,182,0.16)]'
                      : isAchieved
                      ? 'border-emerald-500/35 bg-emerald-950/15'
                      : 'border-slate-800 bg-slate-900/40 opacity-65'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-3xl">{r.badge}</span>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300">
                        LVL {r.level}
                      </span>
                    </div>
                    <h3 className={`font-cyber font-bold text-sm sm:text-base ${r.color}`}>
                      {r.title}
                    </h3>
                    <p className="text-xs font-mono text-slate-400 mt-1">
                      {r.minXp === 0 ? 'Starting Rank' : `Requires ${r.minXp} XP`}
                    </p>
                  </div>

                  <div>
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-200 border border-pink-400/40">
                        ★ Current Rank
                      </span>
                    ) : isAchieved ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Achieved
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-slate-500">
                        {r.minXp - xp} XP to go
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* SECTION D: HQ Branding & Settings */}
      {section === 'settings' && (
        <div className="space-y-5 animate-fade-in">
          {/* HQ Branding Studio: Name, Title, Subtitle & Logo */}
          <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#0e1a2d] via-[#0d1322] to-[#0b101d] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 shrink-0">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-cyber font-bold text-white">
                    Customize HQ Identity (Name, Title &amp; Logo)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                    Personalize the app name, top-bar title, browser tab title, and HQ logo icon or upload your own logo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetBrand}
                className="tactile-key px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-700 bg-slate-900/80 hover:border-slate-500 text-slate-300 hover:text-white font-mono text-xs font-bold cursor-pointer self-start sm:self-center shrink-0"
              >
                Reset Brand Defaults
              </button>
            </div>

            {/* Live Header Preview */}
            <div className="rounded-2xl border border-slate-800 bg-[#090e1a] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <BrandLogo logoId={logoId} customLogoUrl={customLogoUrl} size="lg" showStatusDot />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400/90 font-bold">
                    Live Header &amp; Browser Tab Preview
                  </div>
                  <div className="font-cyber font-bold text-base sm:text-lg text-white uppercase truncate">
                    {hqTitle || DEFAULT_BRAND.hqTitle}
                  </div>
                  <div className="text-xs font-mono text-slate-400 truncate">
                    {hqSubtitle || DEFAULT_BRAND.hqSubtitle}
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                Agent: <strong className="text-white">{agentName}</strong>
              </span>
            </div>

            {/* Editable Name, Title & Subtitle Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="hq-agent-name-input"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-300"
                >
                  Agent Name
                </label>
                <input
                  id="hq-agent-name-input"
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  onBlur={() => {
                    if (!agentName.trim()) setAgentName(DEFAULT_BRAND.agentName)
                  }}
                  maxLength={18}
                  placeholder="e.g. Nova, Sam, Maya"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 px-3.5 py-2.5 text-sm font-mono text-white"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="hq-title-input"
                    className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-300"
                  >
                    HQ Title
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick?.()
                      const clean = (agentName || DEFAULT_BRAND.agentName).trim()
                      setHqTitle(`${clean}'s Cyber HQ`)
                    }}
                    className="text-[11px] font-mono text-cyan-300 hover:text-cyan-200 underline cursor-pointer"
                  >
                    Use &ldquo;{agentName || DEFAULT_BRAND.agentName}&apos;s Cyber HQ&rdquo;
                  </button>
                </div>
                <input
                  id="hq-title-input"
                  type="text"
                  value={hqTitle}
                  onChange={(e) => setHqTitle(e.target.value)}
                  onBlur={() => {
                    if (!hqTitle.trim()) setHqTitle(DEFAULT_BRAND.hqTitle)
                  }}
                  maxLength={32}
                  placeholder="Cyber Defense HQ"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 px-3.5 py-2.5 text-sm font-mono text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="hq-subtitle-input"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-300"
                >
                  HQ Subtitle
                </label>
                <input
                  id="hq-subtitle-input"
                  type="text"
                  value={hqSubtitle}
                  onChange={(e) => setHqSubtitle(e.target.value)}
                  onBlur={() => {
                    if (!hqSubtitle.trim()) setHqSubtitle(DEFAULT_BRAND.hqSubtitle)
                  }}
                  maxLength={36}
                  placeholder="Junior Cyber Defense Lab"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 px-3.5 py-2.5 text-sm font-mono text-white"
                />
              </div>
            </div>

            {/* Logo Picker + Custom Image Upload */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    HQ Logo Emblem
                  </div>
                  <div className="text-xs text-slate-400">
                    Pick a built-in cyber emblem or upload your own logo image (updates the header &amp; browser tab icon).
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={logoFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick?.()
                      logoFileInputRef.current?.click()
                    }}
                    className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-mono text-xs font-bold cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Custom Logo</span>
                  </button>
                  {customLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setCustomLogoUrl('')
                      }}
                      className="tactile-key inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-red-500/40 bg-red-950/35 hover:bg-red-950/55 text-red-200 font-mono text-xs font-bold cursor-pointer"
                      title="Remove uploaded logo image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              {logoUploadError && (
                <div className="text-xs font-mono text-red-300 bg-red-950/40 border border-red-500/40 rounded-xl px-3 py-2">
                  {logoUploadError}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {LOGO_PRESETS.map((preset) => {
                  const isSelected = !customLogoUrl && logoId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setCustomLogoUrl('')
                        setLogoId(preset.id)
                      }}
                      className={`tactile-key flex items-center gap-2.5 p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                      }`}
                    >
                      <BrandLogo logoId={preset.id} size="sm" />
                      <span className="text-xs font-mono font-bold text-slate-200 truncate">
                        {preset.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d1322]/90 p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-lg font-cyber font-bold text-white">HQ Preferences</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Customize how {hqTitle} looks, sounds, and feels on tablet or desktop.
              </p>
            </div>

            <div className="divide-y divide-slate-800/80">
              {/* Text Size */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Type className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">Text Size</div>
                    <div className="text-xs text-slate-400">Choose what is easiest to read.</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto select-none">
                  {[
                    { id: 'default', label: 'Normal' },
                    { id: 'large', label: 'Large' },
                    { id: 'xl', label: 'Extra Large' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setTextSize(opt.id)
                      }}
                      className={`tactile-key px-3.5 py-2 min-h-[40px] rounded-lg font-mono text-xs font-bold cursor-pointer transition-colors ${
                        textSize === opt.id
                          ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                          : 'text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sound Effects */}
              <div className="py-4 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  {soundMuted ? (
                    <VolumeX className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="font-bold text-sm text-white">Sound Effects & Robot Voice</div>
                    <div className="text-xs text-slate-400">
                      Keyboard clicks, laser zaps, success chimes, and spoken commands.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`tactile-key px-5 py-2.5 min-h-[44px] min-w-[76px] rounded-xl font-mono text-xs font-bold border cursor-pointer transition-colors shrink-0 ${
                    soundMuted
                      ? 'bg-slate-900 border-slate-700 text-slate-400'
                      : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                  }`}
                >
                  {soundMuted ? 'OFF' : 'ON'}
                </button>
              </div>

              {/* Touch / iPad Helper Mode */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Tablet className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">iPad / Touch Quick-Command Helpers</div>
                    <div className="text-xs text-slate-400">
                      Automatically shows tap-friendly command buttons in Terminal Quest. Currently:{' '}
                      <strong className="text-purple-300">{isIpad ? 'Active' : 'Off'}</strong>.
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto select-none">
                  {[
                    { id: 'auto', label: 'Auto' },
                    { id: 'enabled', label: 'Always On' },
                    { id: 'disabled', label: 'Off' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setIpadMode(opt.id)}
                      className={`tactile-key px-3.5 py-2 min-h-[40px] rounded-lg font-mono text-xs font-bold cursor-pointer transition-colors ${
                        ipadOverride === opt.id
                          ? 'bg-purple-500/20 text-purple-200 border border-purple-500/40'
                          : 'text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Retro CRT Mode */}
              <div className="py-4 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Tv className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">Retro CRT Scanlines</div>
                    <div className="text-xs text-slate-400">
                      Adds subtle old-school arcade monitor lines across the screen.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    toggleCrt()
                  }}
                  className={`tactile-key px-5 py-2.5 min-h-[44px] min-w-[76px] rounded-xl font-mono text-xs font-bold border cursor-pointer transition-colors shrink-0 ${
                    crtEnabled
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {crtEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* Reset Progress Card */}
          <div className="rounded-2xl border border-red-500/25 bg-red-950/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm text-red-300 flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Start Fresh (Reset Progress)
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Clears XP, badges, and solved puzzles so you can replay all missions from Level 1.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl border border-red-500/40 bg-red-950/40 hover:bg-red-900/50 text-red-200 font-mono text-xs font-bold cursor-pointer shrink-0 self-start sm:self-auto"
            >
              Reset Profile
            </button>
          </div>
        </div>
      )}

      {/* Modal: Badge Detail & Mission Jump */}
      {selectedBadge && (
        <div
          onClick={() => setSelectedBadge(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 safe-top safe-bottom"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#11172a] border border-pink-500/45 rounded-3xl p-6 max-w-md w-full max-h-[88dvh] overflow-y-auto touch-scroll shadow-2xl space-y-5 animate-toast"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="text-4xl w-14 h-14 rounded-2xl bg-pink-500/15 border border-pink-400/40 flex items-center justify-center shrink-0">
                  {selectedBadge.icon}
                </div>
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-pink-300 font-bold">
                    {selectedBadge.category} Badge
                  </div>
                  <h3 className="text-xl font-cyber font-bold text-white">
                    {selectedBadge.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                className="tactile-key w-11 h-11 -mr-2 -mt-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span
                  className={
                    unlockedBadges.includes(selectedBadge.id)
                      ? 'text-emerald-400 font-bold'
                      : 'text-amber-300 font-bold'
                  }
                >
                  {unlockedBadges.includes(selectedBadge.id) ? 'Unlocked!' : 'Locked'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Reward</span>
                <span className="text-cyan-300 font-bold">+{selectedBadge.xp} XP</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 shrink-0">Goal</span>
                <span className="text-slate-200 text-right">{selectedBadge.unlockCondition}</span>
              </div>
            </div>

            <div className="rounded-xl bg-pink-950/20 border border-pink-500/25 p-4 space-y-1.5">
              <div className="text-xs font-mono uppercase text-pink-300 font-bold flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" />
                How to Unlock
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{selectedBadge.hint}</p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              {unlockedBadges.includes(selectedBadge.id) ? (
                <button
                  type="button"
                  onClick={() => {
                    playFanfare?.()
                    triggerConfetti()
                  }}
                  className="tactile-key px-5 py-3 min-h-[48px] rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-mono text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Replay Celebration!
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const targetTab = selectedBadge.targetTab || 'soc'
                    const targetModule = selectedBadge.targetModule || null
                    setSelectedBadge(null)
                    navigateToStation(targetTab, targetModule)
                  }}
                  className="tactile-key px-5 py-3 min-h-[48px] rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-mono text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Shield className="w-4 h-4" />
                  {selectedBadge.targetLabel || 'Go to Mission'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: HQ Note Reader */}
      {selectedHqNote && (
        <div
          onClick={() => setSelectedHqNote(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 safe-top safe-bottom"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#11172a] border border-pink-500/45 rounded-3xl p-6 max-w-md w-full max-h-[88dvh] overflow-y-auto touch-scroll shadow-2xl space-y-4 animate-toast"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-pink-400 shrink-0" />
                <div>
                  <div className="text-[11px] font-mono text-pink-300 font-bold uppercase">
                    HQ Dispatch
                  </div>
                  <h3 className="text-lg font-cyber font-bold text-white">
                    {selectedHqNote.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHqNote(null)}
                className="tactile-key w-11 h-11 -mr-2 -mt-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-sm sm:text-base text-slate-100 whitespace-pre-wrap leading-relaxed">
              {selectedHqNote.content}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs font-mono text-pink-300">— HQ Command 🛡️</span>
              <button
                type="button"
                onClick={() => setSelectedHqNote(null)}
                className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-mono text-xs sm:text-sm font-bold cursor-pointer"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Reset Confirmation */}
      {showResetConfirm && (
        <div
          onClick={() => setShowResetConfirm(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 safe-top safe-bottom"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#181018] border border-red-500/50 rounded-3xl p-6 max-w-md w-full max-h-[88dvh] overflow-y-auto touch-scroll shadow-2xl space-y-4 animate-toast"
          >
            <div className="flex items-center gap-2.5 text-red-400">
              <RotateCcw className="w-5 h-5" />
              <h3 className="text-lg font-cyber font-bold text-white">Reset Agent Progress?</h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              This will set your XP back to 0 and lock your badges so you can replay every mission from the beginning.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="tactile-key px-4 py-3 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs sm:text-sm font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress()
                  setShowResetConfirm(false)
                }}
                className="tactile-key px-4 py-3 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono text-xs sm:text-sm font-bold cursor-pointer"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
