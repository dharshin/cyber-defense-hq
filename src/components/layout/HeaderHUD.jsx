import { useState, useEffect, useRef } from 'react'
import {
  Shield,
  GraduationCap,
  Terminal,
  Award,
  Volume2,
  VolumeX,
  Type,
  ChevronDown,
  Check,
  Radio,
  ShieldAlert,
  Lock,
  Binary,
  Waves,
  Cpu,
  KeyRound,
  Fingerprint,
  LayoutGrid,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { BADGES } from '../../constants/badges'
import { CYBER_LESSONS } from '../../constants/lessons'
import BrandLogo from '../common/BrandLogo'

const AVATAR_EMOJIS = {
  robot: '🤖',
  cat: '🐱',
  astronaut: '👩‍🚀',
  ninja: '🥷',
  fox: '🦊',
  owl: '🦉',
}

const QUICK_STATIONS = [
  { id: 'overview', label: 'Mission Floor', icon: LayoutGrid, color: 'text-cyan-300' },
  { id: 'radar', label: 'Incident Radar', icon: Radio, color: 'text-cyan-300' },
  { id: 'firewall', label: 'Packet Firewall', icon: ShieldAlert, color: 'text-emerald-300' },
  { id: 'armor', label: 'Password Armor', icon: Lock, color: 'text-amber-300' },
  { id: 'cipher', label: 'Cipher Wheel', icon: Binary, color: 'text-pink-300' },
  { id: 'morse', label: 'Morse Radio', icon: Waves, color: 'text-indigo-300' },
  { id: 'binary', label: 'Binary Lab', icon: Cpu, color: 'text-sky-300' },
  { id: 'cryptogram', label: 'Symbol Code', icon: KeyRound, color: 'text-purple-300' },
  { id: 'vault', label: 'Hash Vault', icon: Fingerprint, color: 'text-teal-300' },
]

export default function HeaderHUD() {
  const {
    agentName,
    hqTitle,
    hqSubtitle,
    logoId,
    customLogoUrl,
    avatar,
    xp,
    rank,
    xpProgressPercent,
    unlockedBadges,
    completedLessons,
    soundMuted,
    toggleSound,
    textSize,
    cycleTextSize,
    activeTab,
    activeSocModule,
    navigateToStation,
    playKeyClick,
    playSuccess,
  } = useAgent()

  const [menuOpen, setMenuOpen] = useState(false)
  const menuContainerRef = useRef(null)

  const completedLessonsCount = CYBER_LESSONS.filter((l) => completedLessons?.[l.id]).length

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const handlePointerDown = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
    }
  }, [menuOpen])

  const handleToggleSound = () => {
    if (soundMuted) {
      toggleSound()
      setTimeout(() => playSuccess?.(), 50)
    } else {
      toggleSound()
    }
  }

  const tabs = [
    {
      id: 'soc',
      label: 'Defense SOC',
      desc: 'Mission Floor & 8 interactive cyber labs',
      icon: Shield,
      triggerStyle: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/50 hover:bg-cyan-500/20',
      activeRowStyle: 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200',
      iconColor: 'text-cyan-300',
    },
    {
      id: 'academy',
      label: 'Cyber Academy',
      desc: 'Animated stories & quick quizzes',
      icon: GraduationCap,
      badgeCount: `${completedLessonsCount}/${CYBER_LESSONS.length}`,
      badgeActiveClass: 'bg-amber-400/25 text-amber-200',
      triggerStyle: 'bg-amber-400/15 text-amber-200 border-amber-400/50 hover:bg-amber-400/20',
      activeRowStyle: 'bg-amber-400/15 border-amber-400/50 text-amber-200',
      iconColor: 'text-amber-300',
    },
    {
      id: 'terminal',
      label: 'Terminal Quest',
      desc: 'Command-line hacker challenges',
      icon: Terminal,
      triggerStyle: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/20',
      activeRowStyle: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200',
      iconColor: 'text-emerald-300',
    },
    {
      id: 'badges',
      label: 'Agent HQ',
      desc: 'Profile, badges, title & logo settings',
      icon: Award,
      badgeCount: `${unlockedBadges.length}/${BADGES.length}`,
      badgeActiveClass: 'bg-pink-500/25 text-pink-200',
      triggerStyle: 'bg-pink-500/15 text-pink-200 border-pink-400/50 hover:bg-pink-500/20',
      activeRowStyle: 'bg-pink-500/15 border-pink-400/50 text-pink-200',
      iconColor: 'text-pink-300',
    },
  ]

  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0]
  const CurrentTabIcon = currentTab.icon

  const handleSelectNav = (tabId, socMod = null) => {
    playKeyClick?.()
    setMenuOpen(false)
    navigateToStation(tabId, socMod)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090e1a]/92 backdrop-blur-xl safe-top select-none">
      <div className="max-w-7xl mx-auto safe-x sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand Logo & Title */}
        <button
          type="button"
          onClick={() => handleSelectNav('soc', 'overview')}
          className="tactile-key flex items-center gap-2.5 text-left group cursor-pointer min-w-0 min-h-[44px] pr-1 max-w-[180px] sm:max-w-[240px] md:max-w-[280px]"
          title="Return to Defense SOC Mission Floor"
        >
          <BrandLogo
            logoId={logoId}
            customLogoUrl={customLogoUrl}
            showStatusDot
            className="group-hover:border-cyan-300 transition-colors"
          />
          <div className="leading-tight min-w-0">
            <div className="font-cyber font-bold text-xs sm:text-base tracking-wide text-white group-hover:text-cyan-200 transition-colors truncate uppercase">
              {hqTitle}
            </div>
            <div className="text-[11px] font-mono text-slate-400 hidden sm:block truncate">
              {hqSubtitle}
            </div>
          </div>
        </button>

        {/* Center/Right: Compact Navigation Dropdown + Quick Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Primary Navigation Dropdown */}
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => {
                playKeyClick?.()
                setMenuOpen((o) => !o)
              }}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Open Navigation Menu"
              className={`tactile-key flex items-center gap-2 px-3 sm:px-3.5 py-2 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold border transition-all cursor-pointer ${currentTab.triggerStyle}`}
            >
              <CurrentTabIcon className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{currentTab.label}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Panel */}
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-[320px] sm:w-[370px] max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-700/90 bg-[#0c1324]/98 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.75)] p-3 space-y-3 z-50 animate-toast"
              >
                <div className="px-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Navigate HQ
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    Tap any destination
                  </span>
                </div>

                {/* Main 4 Destinations */}
                <div className="space-y-1.5">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectNav(tab.id, tab.id === 'soc' ? 'overview' : null)}
                        className={`tactile-key w-full text-left flex items-center gap-3 px-3 py-2.5 min-h-[50px] rounded-xl border transition-all cursor-pointer ${
                          isActive
                            ? tab.activeRowStyle
                            : 'border-slate-800/80 bg-slate-900/60 text-slate-200 hover:bg-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-slate-950/75 border border-white/10 ${tab.iconColor}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs sm:text-sm font-bold truncate">
                              {tab.label}
                            </span>
                            {tab.badgeCount && (
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono font-bold ${
                                  isActive
                                    ? tab.badgeActiveClass || 'bg-slate-800 text-white'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {tab.badgeCount}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">
                            {tab.desc}
                          </div>
                        </div>
                        {isActive && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    )
                  })}
                </div>

                {/* Quick Jump to SOC Lab Stations */}
                <div className="pt-2 border-t border-slate-800/90 space-y-2">
                  <div className="px-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Quick Jump — Defense &amp; Crypto Labs
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {QUICK_STATIONS.map((st) => {
                      const StIcon = st.icon
                      const isCurrentStation = activeTab === 'soc' && activeSocModule === st.id
                      return (
                        <button
                          key={st.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectNav('soc', st.id)}
                          className={`tactile-key flex items-center gap-2 px-2.5 py-2 min-h-[40px] rounded-xl border font-mono text-[11px] font-bold text-left cursor-pointer transition-all ${
                            isCurrentStation
                              ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                              : 'border-slate-800/80 bg-slate-900/50 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                          }`}
                        >
                          <StIcon className={`w-3.5 h-3.5 shrink-0 ${st.color}`} />
                          <span className="truncate">{st.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Clickable Operative Profile Pill -> Opens Agent HQ */}
          <button
            type="button"
            onClick={() => handleSelectNav('badges')}
            title="Open Agent HQ Profile & Badges"
            className={`tactile-key flex items-center gap-2 px-2.5 sm:px-3 py-1.5 min-h-[44px] rounded-xl border transition-all cursor-pointer ${
              activeTab === 'badges'
                ? 'bg-pink-950/40 border-pink-400/50'
                : 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span className="w-8 h-8 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center text-lg leading-none shrink-0">
              {Object.hasOwn(AVATAR_EMOJIS, avatar) ? AVATAR_EMOJIS[avatar] : '🤖'}
            </span>
            <div className="text-left hidden sm:block min-w-[92px] md:min-w-[108px]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono leading-none">
                <span className="font-bold text-slate-100 truncate max-w-[68px] md:max-w-[84px]">
                  {agentName}
                </span>
                <span className="text-cyan-300 font-bold">{xp} XP</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] font-mono text-slate-400 leading-none">
                  Lvl {rank.level}
                </span>
                <div className="flex-1 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-cyan-400 to-pink-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${xpProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </button>

          {/* Text Size Cycle */}
          <button
            type="button"
            onClick={cycleTextSize}
            title={`Text Size: ${textSize === 'xl' ? 'Extra Large' : textSize === 'large' ? 'Large' : 'Normal'} (Tap to change)`}
            aria-label="Cycle Text Size"
            className="tactile-key min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl border border-slate-800 bg-slate-900/80 hover:border-slate-600 text-slate-300 hover:text-white flex items-center justify-center gap-1.5 text-xs font-mono font-bold cursor-pointer"
          >
            <Type className="w-4 h-4 text-cyan-400" />
            <span className="hidden md:inline">
              {textSize === 'xl' ? 'XL' : textSize === 'large' ? 'LG' : 'MD'}
            </span>
          </button>

          {/* Sound Mute Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            title={soundMuted ? 'Sound FX: Off (Tap to enable)' : 'Sound FX: On (Tap to mute)'}
            aria-label={soundMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`tactile-key min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer ${
              soundMuted
                ? 'border-red-500/40 bg-red-950/30 text-red-400 hover:bg-red-950/50'
                : 'border-slate-800 bg-slate-900/80 text-cyan-300 hover:border-slate-600'
            }`}
          >
            {soundMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
