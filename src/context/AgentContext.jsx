import { useState, useEffect, useCallback } from 'react'
import confetti from 'canvas-confetti'
import { getRankForXp } from '../constants/ranks'
import { getBadgeById } from '../constants/badges'
import { AgentContext } from './agentContextInstance'
import {
  setMuted,
  playKeyClick,
  playSuccess,
  playChime,
  playAlarm,
  playThreat,
  playLaserZap,
  playShield,
  playFanfare,
  playRadarSweep,
  playMorseTone,
  playBitToggle,
} from '../utils/audioEngine'
import { speak, stopSpeech } from '../utils/speech'
import {
  isHardwareIpad,
  estimateIpadModel,
  isTabletDevice,
  isTouchDevice,
  getScreenOrientation,
  getSavedIpadOverride,
  saveIpadOverride,
} from '../utils/deviceDetection'
import { DEFAULT_BRAND, LOGO_PRESETS, buildLogoFaviconDataUrl } from '../config/brandConfig'

export const STORAGE_KEY = 'cyber_defense_hq_state_v1'

const ALLOWED_AVATARS = new Set(['robot', 'cat', 'astronaut', 'ninja', 'fox', 'owl'])
const ALLOWED_LOGO_IDS = new Set(LOGO_PRESETS.map((p) => p.id))
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const SAFE_DATA_IMAGE_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
const MAX_CUSTOM_LOGO_LENGTH = 120000

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val)
}

function sanitizeString(val, fallback, maxLen = 64) {
  if (typeof val !== 'string') return fallback
  const trimmed = val.trim().slice(0, maxLen)
  return trimmed || fallback
}

function sanitizeCustomLogoUrl(val) {
  if (typeof val !== 'string' || !val) return ''
  if (val.length > MAX_CUSTOM_LOGO_LENGTH) return ''
  return SAFE_DATA_IMAGE_URL_RE.test(val) ? val : ''
}

function sanitizeNonNegNumber(val, fallback = 0) {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? val : fallback
}

function sanitizeIdArray(val) {
  if (!Array.isArray(val)) return []
  return val.filter((item) => typeof item === 'string' && item.length > 0 && item.length <= 64)
}

function sanitizeRecord(val) {
  if (!isPlainObject(val)) return {}
  const clean = {}
  for (const [k, v] of Object.entries(val)) {
    if (FORBIDDEN_KEYS.has(k) || k.length > 64) continue
    clean[k] = v
  }
  return clean
}

function loadSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (isPlainObject(parsed)) return parsed
    }
  } catch {
    // fallback
  }
  return {}
}

export function AgentProvider({ children }) {
  const [initial] = useState(() => loadSavedState())

  const [agentName, setAgentName] = useState(() =>
    sanitizeString(initial.agentName, DEFAULT_BRAND.agentName, 24)
  )
  const [hqTitle, setHqTitle] = useState(() =>
    sanitizeString(initial.hqTitle, DEFAULT_BRAND.hqTitle, 40)
  )
  const [hqSubtitle, setHqSubtitle] = useState(() =>
    sanitizeString(initial.hqSubtitle, DEFAULT_BRAND.hqSubtitle, 48)
  )
  const [logoId, setLogoId] = useState(() =>
    typeof initial.logoId === 'string' && ALLOWED_LOGO_IDS.has(initial.logoId)
      ? initial.logoId
      : DEFAULT_BRAND.logoId
  )
  const [customLogoUrl, setCustomLogoUrlState] = useState(() =>
    sanitizeCustomLogoUrl(initial.customLogoUrl)
  )
  const setCustomLogoUrl = useCallback((url) => {
    setCustomLogoUrlState(sanitizeCustomLogoUrl(url))
  }, [])
  const [avatar, setAvatar] = useState(() =>
    typeof initial.avatar === 'string' && ALLOWED_AVATARS.has(initial.avatar)
      ? initial.avatar
      : 'robot'
  )
  const [xp, setXp] = useState(() => sanitizeNonNegNumber(initial.xp, 0))
  const [soundMuted, setSoundMuted] = useState(() => Boolean(initial.soundMuted))
  const [crtEnabled, setCrtEnabled] = useState(() =>
    initial.crtEnabled !== undefined ? Boolean(initial.crtEnabled) : false
  )
  const [textSize, setTextSize] = useState(() =>
    ['default', 'large', 'xl'].includes(initial.textSize) ? initial.textSize : 'default'
  )

  const [activeTab, setActiveTab] = useState(() =>
    ['soc', 'academy', 'terminal', 'badges'].includes(initial.activeTab) ? initial.activeTab : 'soc'
  )

  const [activeLessonId, setActiveLessonId] = useState(null)

  const [activeSocModule, setActiveSocModule] = useState(() =>
    ['overview', 'radar', 'firewall', 'armor', 'cipher', 'morse', 'binary', 'cryptogram', 'vault'].includes(
      initial.activeSocModule
    )
      ? initial.activeSocModule
      : 'overview'
  )

  const [unlockedBadges, setUnlockedBadges] = useState(() => {
    if (Array.isArray(initial.unlockedBadges)) return sanitizeIdArray(initial.unlockedBadges)
    if (Array.isArray(initial.badges)) return sanitizeIdArray(initial.badges)
    return []
  })

  // Persistent station progress across tabs & sessions
  const [resolvedIncidents, setResolvedIncidents] = useState(() =>
    sanitizeRecord(initial.resolvedIncidents)
  )
  const [solvedCiphers, setSolvedCiphers] = useState(() => sanitizeRecord(initial.solvedCiphers))
  const [solvedMorse, setSolvedMorse] = useState(() => sanitizeRecord(initial.solvedMorse))
  const [solvedBinary, setSolvedBinary] = useState(() => sanitizeRecord(initial.solvedBinary))
  const [solvedCryptograms, setSolvedCryptograms] = useState(() =>
    sanitizeRecord(initial.solvedCryptograms)
  )
  const [solvedVault, setSolvedVault] = useState(() => sanitizeRecord(initial.solvedVault))
  const [completedLessons, setCompletedLessons] = useState(() =>
    sanitizeRecord(initial.completedLessons)
  )
  const [completedTerminalMissions, setCompletedTerminalMissions] = useState(() =>
    sanitizeIdArray(initial.completedTerminalMissions)
  )
  const [firewallBestWave, setFirewallBestWave] = useState(() =>
    sanitizeNonNegNumber(initial.firewallBestWave, 0)
  )

  const [recentBadgeUnlock, setRecentBadgeUnlock] = useState(null)

  // Synchronize dynamic text size to document element
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-text-size', textSize)
    }
  }, [textSize])

  // Synchronize document title & favicon with customizable HQ Title & Logo
  useEffect(() => {
    if (typeof document === 'undefined') return
    const displayTitle = (hqTitle || DEFAULT_BRAND.hqTitle).trim()
    document.title = `🛡️ ${displayTitle}`

    const metaAppTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]')
    if (metaAppTitle) {
      metaAppTitle.setAttribute('content', displayTitle)
    }

    const iconHref = customLogoUrl || buildLogoFaviconDataUrl(logoId)
    const iconLink = document.querySelector('link[rel="icon"]')
    if (iconLink) {
      iconLink.setAttribute('href', iconHref)
    }
    const appleLink = document.querySelector('link[rel="apple-touch-icon"]')
    if (appleLink) {
      appleLink.setAttribute('href', iconHref)
    }
  }, [hqTitle, logoId, customLogoUrl])

  const cycleTextSize = useCallback(() => {
    playKeyClick?.()
    setTextSize((curr) => {
      if (curr === 'default') return 'large'
      if (curr === 'large') return 'xl'
      return 'default'
    })
  }, [])

  // Auto-dismiss celebration alert after 6 seconds
  useEffect(() => {
    if (!recentBadgeUnlock) return
    const timer = setTimeout(() => {
      setRecentBadgeUnlock(null)
    }, 6000)
    return () => clearTimeout(timer)
  }, [recentBadgeUnlock])

  // Synchronize state changes to localStorage
  useEffect(() => {
    try {
      const payload = {
        agentName,
        hqTitle,
        hqSubtitle,
        logoId,
        customLogoUrl,
        avatar,
        xp,
        soundMuted,
        crtEnabled,
        textSize,
        activeTab,
        activeSocModule,
        unlockedBadges,
        badges: unlockedBadges,
        resolvedIncidents,
        solvedCiphers,
        solvedMorse,
        solvedBinary,
        solvedCryptograms,
        solvedVault,
        completedLessons,
        completedTerminalMissions,
        firewallBestWave,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch (e) {
      console.warn('Failed to persist Agent state to localStorage', e)
    }
  }, [
    agentName,
    hqTitle,
    hqSubtitle,
    logoId,
    customLogoUrl,
    avatar,
    xp,
    soundMuted,
    crtEnabled,
    textSize,
    activeTab,
    activeSocModule,
    unlockedBadges,
    resolvedIncidents,
    solvedCiphers,
    solvedMorse,
    solvedBinary,
    solvedCryptograms,
    solvedVault,
    completedLessons,
    completedTerminalMissions,
    firewallBestWave,
  ])

  const rank = getRankForXp(xp)
  const level = rank.level

  const xpCurrentTier = xp - rank.minXp
  const xpNeededTier = rank.nextXp === Infinity ? 1 : rank.nextXp - rank.minXp
  const xpProgressPercent =
    rank.nextXp === Infinity ? 100 : Math.min(100, Math.round((xpCurrentTier / xpNeededTier) * 100))

  // Synchronize audio engine with soundMuted state
  useEffect(() => {
    setMuted(soundMuted)
  }, [soundMuted])

  const addXp = useCallback((amount) => {
    setXp((prev) => prev + amount)
  }, [])

  const triggerConfetti = useCallback((opts = {}) => {
    if (typeof window === 'undefined') return
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#22d3ee', '#f472b6', '#34d399', '#fbbf24', '#a855f7'],
        ...opts,
      })
      setTimeout(() => {
        try {
          confetti({
            particleCount: 35,
            angle: 60,
            spread: 50,
            origin: { x: 0.1, y: 0.7 },
            colors: ['#22d3ee', '#f472b6', '#34d399'],
          })
          confetti({
            particleCount: 35,
            angle: 120,
            spread: 50,
            origin: { x: 0.9, y: 0.7 },
            colors: ['#22d3ee', '#f472b6', '#fbbf24'],
          })
        } catch {
          // ignore
        }
      }, 220)
    } catch {
      // ignore
    }
  }, [])

  const unlockBadge = useCallback(
    (badgeId, celebrate = true) => {
      setUnlockedBadges((prev) => {
        if (prev.includes(badgeId)) return prev
        const badgeInfo = getBadgeById(badgeId)
        if (celebrate && badgeInfo) {
          playFanfare?.()
          triggerConfetti()
          if (badgeInfo.xp) {
            setXp((currXp) => currXp + badgeInfo.xp)
          }
          setRecentBadgeUnlock(badgeInfo)
        }
        return [...prev, badgeId]
      })
    },
    [triggerConfetti]
  )

  const completeTerminalMission = useCallback((missionId) => {
    setCompletedTerminalMissions((prev) => (prev.includes(missionId) ? prev : [...prev, missionId]))
  }, [])

  const markIncidentResolved = useCallback((incidentId, resolution) => {
    setResolvedIncidents((prev) => ({
      ...prev,
      [incidentId]: resolution,
    }))
  }, [])

  const resetResolvedIncidents = useCallback(() => {
    setResolvedIncidents({})
  }, [])

  const markCipherSolved = useCallback((puzzleId) => {
    setSolvedCiphers((prev) => (prev[puzzleId] ? prev : { ...prev, [puzzleId]: true }))
  }, [])

  const markMorseSolved = useCallback((puzzleId) => {
    setSolvedMorse((prev) => (prev[puzzleId] ? prev : { ...prev, [puzzleId]: true }))
  }, [])

  const markBinarySolved = useCallback((puzzleId) => {
    setSolvedBinary((prev) => (prev[puzzleId] ? prev : { ...prev, [puzzleId]: true }))
  }, [])

  const markCryptogramSolved = useCallback((puzzleId) => {
    setSolvedCryptograms((prev) => (prev[puzzleId] ? prev : { ...prev, [puzzleId]: true }))
  }, [])

  const markVaultSolved = useCallback((puzzleId) => {
    setSolvedVault((prev) => (prev[puzzleId] ? prev : { ...prev, [puzzleId]: true }))
  }, [])

  const markLessonCompleted = useCallback((lessonId) => {
    setCompletedLessons((prev) => (prev[lessonId] ? prev : { ...prev, [lessonId]: true }))
  }, [])

  const recordFirewallWave = useCallback((waveNum) => {
    setFirewallBestWave((prev) => Math.max(prev, waveNum))
  }, [])

  const navigateToStation = useCallback((tab, socModule = null) => {
    playKeyClick?.()
    if (tab === 'soc' && socModule) {
      setActiveSocModule(socModule)
    }
    if (tab === 'academy') {
      setActiveLessonId(null)
    }
    setActiveTab(tab)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const openLesson = useCallback((lessonId = null) => {
    playKeyClick?.()
    setActiveLessonId(lessonId)
    setActiveTab('academy')
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const dismissBadgeAlert = useCallback(() => setRecentBadgeUnlock(null), [])
  const toggleSound = useCallback(() => setSoundMuted((prev) => !prev), [])
  const toggleCrt = useCallback(() => setCrtEnabled((prev) => !prev), [])

  // iPad & Device Detection (auto-detects iPads/tablets unless overridden or in preview frame)
  const [ipadOverride, setIpadOverride] = useState(() => {
    const saved = getSavedIpadOverride()
    if (saved !== 'auto') return saved
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('ipadPreview') === '1') return 'enabled'
    }
    return 'auto'
  })
  const [deviceInfo, setDeviceInfo] = useState(() => {
    const hwIpad = isHardwareIpad()
    const tablet = isTabletDevice()
    const touch = isTouchDevice()
    const orientation = getScreenOrientation()
    const model = hwIpad ? estimateIpadModel() : 'iPad Touch Mode'
    return {
      isHardwareIpad: hwIpad,
      isTablet: tablet,
      isTouch: touch,
      orientation,
      modelName: model,
      width: typeof window !== 'undefined' ? window.innerWidth : 1024,
      height: typeof window !== 'undefined' ? window.innerHeight : 768,
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleDeviceChange = () => {
      const hwIpad = isHardwareIpad()
      const tablet = isTabletDevice()
      const touch = isTouchDevice()
      const orientation = getScreenOrientation()
      const model = hwIpad ? estimateIpadModel() : 'iPad Touch Mode'
      setDeviceInfo({
        isHardwareIpad: hwIpad,
        isTablet: tablet,
        isTouch: touch,
        orientation,
        modelName: model,
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    window.addEventListener('resize', handleDeviceChange)
    window.addEventListener('orientationchange', handleDeviceChange)
    return () => {
      window.removeEventListener('resize', handleDeviceChange)
      window.removeEventListener('orientationchange', handleDeviceChange)
    }
  }, [])

  const isIpad =
    ipadOverride === 'enabled'
      ? true
      : ipadOverride === 'disabled'
      ? false
      : Boolean(deviceInfo.isHardwareIpad || deviceInfo.isTablet)

  const toggleIpadMode = useCallback(() => {
    setIpadOverride((curr) => {
      const next = curr === 'enabled' ? 'disabled' : 'enabled'
      saveIpadOverride(next)
      playKeyClick?.()
      return next
    })
  }, [])

  const setIpadMode = useCallback((mode) => {
    setIpadOverride(mode)
    saveIpadOverride(mode)
    playKeyClick?.()
  }, [])

  const resetBrand = useCallback(() => {
    setHqTitle(DEFAULT_BRAND.hqTitle)
    setHqSubtitle(DEFAULT_BRAND.hqSubtitle)
    setLogoId(DEFAULT_BRAND.logoId)
    setCustomLogoUrl(DEFAULT_BRAND.customLogoUrl)
    playKeyClick?.()
  }, [setCustomLogoUrl])

  const resetProgress = useCallback(() => {
    setAgentName(DEFAULT_BRAND.agentName)
    setHqTitle(DEFAULT_BRAND.hqTitle)
    setHqSubtitle(DEFAULT_BRAND.hqSubtitle)
    setLogoId(DEFAULT_BRAND.logoId)
    setCustomLogoUrl(DEFAULT_BRAND.customLogoUrl)
    setAvatar('robot')
    setXp(0)
    setUnlockedBadges([])
    setResolvedIncidents({})
    setSolvedCiphers({})
    setSolvedMorse({})
    setSolvedBinary({})
    setSolvedCryptograms({})
    setSolvedVault({})
    setCompletedLessons({})
    setActiveLessonId(null)
    setCompletedTerminalMissions([])
    setFirewallBestWave(0)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    playSuccess?.()
  }, [setCustomLogoUrl])

  return (
    <AgentContext.Provider
      value={{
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
        addXp,
        rank,
        level,
        xpProgressPercent,
        soundMuted,
        setSoundMuted,
        toggleSound,
        crtEnabled,
        setCrtEnabled,
        toggleCrt,
        textSize,
        setTextSize,
        cycleTextSize,
        activeTab,
        setActiveTab,
        activeSocModule,
        setActiveSocModule,
        activeLessonId,
        setActiveLessonId,
        navigateToStation,
        openLesson,
        unlockedBadges,
        badges: unlockedBadges,
        unlockBadge,
        triggerConfetti,
        recentBadgeUnlock,
        dismissBadgeAlert,
        resetProgress,
        // Persistent Mission Progress
        resolvedIncidents,
        markIncidentResolved,
        resetResolvedIncidents,
        solvedCiphers,
        markCipherSolved,
        solvedMorse,
        markMorseSolved,
        solvedBinary,
        markBinarySolved,
        solvedCryptograms,
        markCryptogramSolved,
        solvedVault,
        markVaultSolved,
        completedLessons,
        markLessonCompleted,
        completedTerminalMissions,
        completeTerminalMission,
        firewallBestWave,
        recordFirewallWave,
        // iPad & Device Intelligence
        isIpad,
        isHardwareIpad: deviceInfo.isHardwareIpad,
        isTablet: deviceInfo.isTablet,
        isTouch: deviceInfo.isTouch,
        ipadModel: deviceInfo.modelName,
        deviceOrientation: deviceInfo.orientation,
        ipadOverride,
        toggleIpadMode,
        setIpadMode,
        deviceInfo,
        // Audio & Speech Utilities
        playKeyClick,
        playSuccess,
        playChime,
        playAlarm,
        playThreat,
        playLaserZap,
        playShield,
        playFanfare,
        playRadarSweep,
        playMorseTone,
        playBitToggle,
        speak,
        stopSpeech,
      }}
    >
      {children}
    </AgentContext.Provider>
  )
}
