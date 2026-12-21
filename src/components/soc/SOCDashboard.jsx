import { useState, useEffect, useRef } from 'react'
import {
  Radio,
  ShieldAlert,
  Lock,
  Binary,
  Cpu,
  KeyRound,
  Fingerprint,
  LayoutGrid,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Terminal,
  Sparkles,
  Waves,
  GraduationCap,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { INITIAL_INCIDENTS } from '../../constants/incidents'
import { BADGES } from '../../constants/badges'
import { CYBER_LESSONS } from '../../constants/lessons'
import { TERMINAL_MISSIONS } from '../../constants/terminalMissions'
import { CIPHER_PUZZLES } from '../../utils/ciphers'
import {
  MORSE_PUZZLES,
  BINARY_PUZZLES,
  CRYPTOGRAM_PUZZLES,
  VAULT_CHALLENGES,
  TAMPER_CHALLENGES,
} from '../../utils/encodings'
import IncidentRadar from './IncidentRadar'
import PacketFirewall from './PacketFirewall'
import PasswordArmor from './PasswordArmor'
import CipherWheel from './CipherWheel'
import MorseTelegraph from './MorseTelegraph'
import BinaryBitLab from './BinaryBitLab'
import SymbolCodebreaker from './SymbolCodebreaker'
import EncodingVault from './EncodingVault'

export default function SOCDashboard() {
  const {
    agentName,
    activeSocModule,
    setActiveSocModule,
    navigateToStation,
    playKeyClick,
    unlockedBadges,
    resolvedIncidents,
    solvedCiphers,
    solvedMorse,
    solvedBinary,
    solvedCryptograms,
    solvedVault,
    completedLessons,
    firewallBestWave,
    completedTerminalMissions,
  } = useAgent()

  const [stationFilter, setStationFilter] = useState('all') // 'all' | 'defense' | 'crypto'
  const [stationMenuOpen, setStationMenuOpen] = useState(false)
  const stationMenuRef = useRef(null)

  useEffect(() => {
    if (!stationMenuOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setStationMenuOpen(false)
    }
    const onPointerDown = (e) => {
      if (stationMenuRef.current && !stationMenuRef.current.contains(e.target)) {
        setStationMenuOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [stationMenuOpen])

  const resolvedCount = Object.values(resolvedIncidents || {}).filter((r) => r?.resolved).length
  const solvedCipherCount = Object.keys(solvedCiphers || {}).length
  const solvedMorseCount = Object.keys(solvedMorse || {}).length
  const solvedBinaryCount = Object.keys(solvedBinary || {}).length
  const solvedCryptogramCount = Object.keys(solvedCryptograms || {}).length
  const solvedVaultCount = Object.keys(solvedVault || {}).length
  const completedLessonsCount = CYBER_LESSONS.filter((l) => completedLessons?.[l.id]).length
  const totalVaultMissions = VAULT_CHALLENGES.length + TAMPER_CHALLENGES.length

  const modules = [
    {
      id: 'radar',
      category: 'defense',
      categoryLabel: 'Defense Ops',
      title: 'Incident Radar',
      shortTitle: 'Radar',
      subtitle: 'Spot Phishing & Fake Links',
      icon: Radio,
      badgeId: 'phish_buster',
      badgeTitle: 'Bug Detective',
      progressText: `${resolvedCount} of ${INITIAL_INCIDENTS.length} signals checked`,
      isComplete: resolvedCount >= INITIAL_INCIDENTS.length,
      cardClass: 'border-cyan-500/30 hover:border-cyan-400/70 bg-gradient-to-br from-[#0e1b2c] to-[#0b1220]',
      iconClass: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
      tabActive: 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.16)]',
      ctaClass: 'text-cyan-300',
      description:
        'Check incoming alerts on the radar. Look for fake website links, strange downloads, and safe messages from school or HQ.',
    },
    {
      id: 'firewall',
      category: 'defense',
      categoryLabel: 'Defense Ops',
      title: 'Packet Firewall',
      shortTitle: 'Firewall',
      subtitle: 'Zap Bad Network Packets',
      icon: ShieldAlert,
      badgeId: 'shield_cadet',
      badgeTitle: 'Firewall Guardian',
      progressText: firewallBestWave > 0 ? `Best: Wave ${firewallBestWave} of 3 cleared` : '3 exciting waves',
      isComplete: firewallBestWave >= 1,
      cardClass: 'border-emerald-500/30 hover:border-emerald-400/70 bg-gradient-to-br from-[#0d1f1c] to-[#0b1220]',
      iconClass: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
      tabActive: 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200 shadow-[0_0_14px_rgba(16,185,129,0.16)]',
      ctaClass: 'text-emerald-300',
      description:
        'Guard the Home Server conveyor belt! Let green safe packets pass through and tap red viruses to zap them with your laser.',
    },
    {
      id: 'armor',
      category: 'defense',
      categoryLabel: 'Defense Ops',
      title: 'Password Armor Lab',
      shortTitle: 'Password Armor',
      subtitle: 'Equip Your Defender Robot',
      icon: Lock,
      badgeId: 'armor_master',
      badgeTitle: 'Iron Fortress',
      progressText: unlockedBadges.includes('armor_master') ? 'Fortress unlocked!' : '4 armor upgrades',
      isComplete: unlockedBadges.includes('armor_master'),
      cardClass: 'border-amber-500/30 hover:border-amber-400/70 bg-gradient-to-br from-[#20190d] to-[#0b1220]',
      iconClass: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
      tabActive: 'border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.16)]',
      ctaClass: 'text-amber-300',
      description:
        'Build a super-strong password to upgrade your robot with a Steel Shield, Knight Visor, Energy Blade, and Forcefield!',
    },
    {
      id: 'cipher',
      category: 'crypto',
      categoryLabel: 'Crypto Lab',
      title: 'Cipher Decoder Wheel',
      shortTitle: 'Cipher Wheel',
      subtitle: 'Crack Secret HQ Codes',
      icon: Binary,
      badgeId: 'codebreaker',
      badgeTitle: 'Master Decryptor',
      progressText: `${solvedCipherCount} of ${CIPHER_PUZZLES.length} secrets decoded`,
      isComplete: solvedCipherCount >= CIPHER_PUZZLES.length,
      cardClass: 'border-pink-500/30 hover:border-pink-400/70 bg-gradient-to-br from-[#211026] to-[#0b1220]',
      iconClass: 'bg-pink-500/15 border-pink-400/35 text-pink-300',
      tabActive: 'border-pink-400/60 bg-pink-500/15 text-pink-200 shadow-[0_0_14px_rgba(244,114,182,0.16)]',
      ctaClass: 'text-pink-300',
      description:
        'Spin the Caesar wheel to unscramble hidden messages from HQ, or create your own secret coded notes in the Sandbox!',
    },
    {
      id: 'morse',
      category: 'crypto',
      categoryLabel: 'Crypto Lab',
      title: 'Morse Code Telegraph',
      shortTitle: 'Morse Radio',
      subtitle: 'Dot-Dash Spy Radio Signals',
      icon: Waves,
      badgeId: 'morse_operator',
      badgeTitle: 'Radio Spy',
      progressText: `${solvedMorseCount} of ${MORSE_PUZZLES.length} signals decoded`,
      isComplete: solvedMorseCount >= MORSE_PUZZLES.length,
      cardClass: 'border-indigo-500/30 hover:border-indigo-400/70 bg-gradient-to-br from-[#121430] to-[#0b1220]',
      iconClass: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300',
      tabActive: 'border-indigo-400/60 bg-indigo-500/15 text-indigo-200 shadow-[0_0_14px_rgba(129,140,248,0.18)]',
      ctaClass: 'text-indigo-300',
      description:
        'Listen to real radio beeps and flashing signal lamps! Decode Morse dots & dashes or tap out your own spy telegraph messages.',
    },
    {
      id: 'binary',
      category: 'crypto',
      categoryLabel: 'Crypto Lab',
      title: 'Binary & Hex Bit Lab',
      shortTitle: 'Binary Lab',
      subtitle: 'Flip 8-Bit Computer Switches',
      icon: Cpu,
      badgeId: 'binary_wizard',
      badgeTitle: 'Bit Wizard',
      progressText: `${solvedBinaryCount} of ${BINARY_PUZZLES.length} bit missions cleared`,
      isComplete: solvedBinaryCount >= BINARY_PUZZLES.length,
      cardClass: 'border-sky-500/30 hover:border-sky-400/70 bg-gradient-to-br from-[#0c1b30] to-[#0b1220]',
      iconClass: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
      tabActive: 'border-sky-400/60 bg-sky-500/15 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.18)]',
      ctaClass: 'text-sky-300',
      description:
        'Flip glowing 1s and 0s to build numbers, forge ASCII letters, crack Hex bytes, and translate text into computer binary!',
    },
    {
      id: 'cryptogram',
      category: 'crypto',
      categoryLabel: 'Crypto Lab',
      title: 'Symbol Codebreaker',
      shortTitle: 'Symbols',
      subtitle: 'Crack Emoji Cryptograms',
      icon: KeyRound,
      badgeId: 'symbol_sleuth',
      badgeTitle: 'Symbol Sleuth',
      progressText: `${solvedCryptogramCount} of ${CRYPTOGRAM_PUZZLES.length} codes cracked`,
      isComplete: solvedCryptogramCount >= CRYPTOGRAM_PUZZLES.length,
      cardClass: 'border-purple-500/30 hover:border-purple-400/70 bg-gradient-to-br from-[#1b1030] to-[#0b1220]',
      iconClass: 'bg-purple-500/15 border-purple-400/35 text-purple-300',
      tabActive: 'border-purple-400/60 bg-purple-500/15 text-purple-200 shadow-[0_0_14px_rgba(192,132,252,0.18)]',
      ctaClass: 'text-purple-300',
      description:
        'Play code detective! Match repeating secret symbols to uncover hidden phrases, or design your own emoji cipher for friends and family.',
    },
    {
      id: 'vault',
      category: 'crypto',
      categoryLabel: 'Crypto Lab',
      title: 'Encoding & Hash Vault',
      shortTitle: 'Hash Vault',
      subtitle: 'Base64, Atbash & Tamper Hashes',
      icon: Fingerprint,
      badgeId: 'vault_inspector',
      badgeTitle: 'Vault Inspector',
      progressText: `${solvedVaultCount} of ${totalVaultMissions} vault cases cleared`,
      isComplete: solvedVaultCount >= totalVaultMissions,
      cardClass: 'border-teal-500/30 hover:border-teal-400/70 bg-gradient-to-br from-[#0a2124] to-[#0b1220]',
      iconClass: 'bg-teal-500/15 border-teal-400/35 text-teal-300',
      tabActive: 'border-teal-400/60 bg-teal-500/15 text-teal-200 shadow-[0_0_14px_rgba(45,212,191,0.18)]',
      ctaClass: 'text-teal-300',
      description:
        'Unlock Base64, Atbash, and A1Z26 vaults, then scan Digital Fingerprints (Hashes) to catch files tampered with by Hacker Bot!',
    },
  ]

  const visibleModules = modules.filter((m) =>
    stationFilter === 'all' ? true : m.category === stationFilter
  )

  const handleSelectModule = (modId) => {
    playKeyClick?.()
    setStationMenuOpen(false)
    setActiveSocModule(modId)
  }

  const currentModule = modules.find((m) => m.id === activeSocModule) || null
  const CurrentModIcon = currentModule?.icon || LayoutGrid

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Station Sub-Bar (shown only when inside a specific station — zero horizontal overflow!) */}
      {activeSocModule !== 'overview' && (
        <div className="flex items-center justify-between gap-2 select-none">
          <button
            type="button"
            onClick={() => handleSelectModule('overview')}
            className="tactile-key inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-400/50 text-slate-200 hover:text-cyan-200 font-mono text-xs sm:text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Mission Floor</span>
          </button>

          <div ref={stationMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                playKeyClick?.()
                setStationMenuOpen((o) => !o)
              }}
              aria-expanded={stationMenuOpen}
              aria-haspopup="menu"
              className={`tactile-key inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold border cursor-pointer transition-all ${
                currentModule?.tabActive || 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
              }`}
            >
              <CurrentModIcon className="w-4 h-4 shrink-0" />
              <span>{currentModule?.shortTitle || 'Switch Station'}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  stationMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {stationMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700/90 bg-[#0c1324]/98 backdrop-blur-xl shadow-[0_16px_48px_rgba(0,0,0,0.75)] p-2 space-y-1 z-40 animate-toast"
              >
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                  Switch Lab Station
                </div>
                {modules.map((mod) => {
                  const Icon = mod.icon
                  const isActive = activeSocModule === mod.id
                  const hasBadge = unlockedBadges?.includes(mod.badgeId)
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectModule(mod.id)}
                      className={`tactile-key w-full flex items-center justify-between gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer ${
                        isActive
                          ? mod.tabActive
                          : 'border-transparent bg-slate-900/50 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{mod.title}</span>
                      </span>
                      {hasBadge && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mission Floor (Overview) */}
      {activeSocModule === 'overview' && (
        <div className="space-y-4 sm:space-y-5 animate-fade-in">
          {/* Welcoming Hero Banner */}
          <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0e1b30] via-[#0d1426] to-[#0a101d] p-5 sm:p-6 relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-mono text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>SECURITY OPERATIONS & CRYPTO LAB</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-cyber font-bold text-white">
                  Welcome back, Agent {agentName}!
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Tap any station below to defend the Home Server, crack secret ciphers, decode binary &amp; Morse signals, and collect all {BADGES.length} operative badges.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-center">
                <button
                  type="button"
                  onClick={() => navigateToStation('academy')}
                  className="tactile-key px-5 py-3.5 min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(251,191,36,0.28)]"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Animated Lessons ({completedLessonsCount}/{CYBER_LESSONS.length})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Station Category Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
              Choose a Mission Station
            </div>
            <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 select-none">
              {[
                { id: 'all', label: `All Stations (${modules.length})` },
                { id: 'defense', label: 'Defense Ops (3)' },
                { id: 'crypto', label: 'Crypto & Decoding (5)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setStationFilter(f.id)
                  }}
                  className={`tactile-key px-3 py-1.5 min-h-[36px] rounded-lg font-mono text-xs font-bold cursor-pointer transition-colors ${
                    stationFilter === f.id
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* SOC & Crypto Lab Stations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleModules.map((mod) => {
              const Icon = mod.icon
              const hasBadge = unlockedBadges?.includes(mod.badgeId)

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod.id)}
                  className={`tactile-key text-left rounded-2xl border p-5 sm:p-6 transition-all cursor-pointer group flex flex-col justify-between gap-4 ${mod.cardClass}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3.5">
                      <div className={`p-3 rounded-xl border ${mod.iconClass}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span className="text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-950/75 border border-white/10 text-slate-400">
                          {mod.categoryLabel}
                        </span>
                        {hasBadge ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {mod.badgeTitle}
                          </span>
                        ) : (
                          <span className="text-xs font-mono text-slate-400 bg-slate-950/60 border border-slate-800 px-2.5 py-1 rounded-full">
                            {mod.progressText}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      {mod.subtitle}
                    </div>
                    <h2 className="text-xl font-cyber font-bold text-white mt-0.5 group-hover:text-cyan-200 transition-colors">
                      {mod.title}
                    </h2>
                    <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs sm:text-sm font-mono font-bold">
                    <span className="text-slate-400 font-normal">{mod.progressText}</span>
                    <span className={`inline-flex items-center gap-1.5 ${mod.ctaClass} group-hover:translate-x-0.5 transition-transform`}>
                      <span>Open Station</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Terminal Quest Spotlight Strip */}
          <button
            type="button"
            onClick={() => navigateToStation('terminal')}
            className="tactile-key w-full text-left rounded-2xl border border-emerald-500/30 hover:border-emerald-400/70 bg-gradient-to-r from-[#091c14] via-[#0b161b] to-[#0b1220] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 shrink-0">
                <Terminal className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-cyber font-bold text-white group-hover:text-emerald-200 transition-colors">
                    Terminal Quest Command Line
                  </h3>
                  <span className="text-xs font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    {TERMINAL_MISSIONS.filter((m) => completedTerminalMissions?.includes(m.id)).length}/{TERMINAL_MISSIONS.length} tasks
                  </span>
                </div>
                <p className="text-sm text-slate-300 mt-0.5">
                  Explore secret folders, run radar scans, encode with <code className="text-emerald-300">morse</code>, <code className="text-emerald-300">binary</code>, <code className="text-emerald-300">base64</code>, & <code className="text-emerald-300">hash</code>, and discover hidden Easter eggs!
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold text-emerald-300 shrink-0 group-hover:translate-x-0.5 transition-transform">
              <span>Launch Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Active Defense & Crypto Stations */}
      {activeSocModule === 'radar' && <IncidentRadar />}
      {activeSocModule === 'firewall' && <PacketFirewall />}
      {activeSocModule === 'armor' && <PasswordArmor />}
      {activeSocModule === 'cipher' && <CipherWheel />}
      {activeSocModule === 'morse' && <MorseTelegraph />}
      {activeSocModule === 'binary' && <BinaryBitLab />}
      {activeSocModule === 'cryptogram' && <SymbolCodebreaker />}
      {activeSocModule === 'vault' && <EncodingVault />}
    </div>
  )
}
