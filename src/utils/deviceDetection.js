/**
 * iPad & Tablet Detection Engine for Cyber Defense HQ
 * 
 * Supports:
 * - Modern iPadOS 13+ (Safari masquerades as Macintosh with MacIntel platform + multi-touch points)
 * - Legacy iPads and non-Safari iOS browsers (UserAgent matching /iPad/)
 * - Screen dimensions and resolution profiling (Retina displays, aspect ratios)
 * - Touch capability checks (coarse pointer, maxTouchPoints, touch events)
 * - Orientation detection (portrait vs landscape)
 * - Manual iPad Mode override persistence for testing & previewing on desktop
 */

export const IPAD_STORAGE_OVERRIDE_KEY = 'cyber_defense_hq_ipad_mode_override'

/**
 * Detects whether the current hardware device is an Apple iPad.
 * @param {Object} [customEnv] - Optional mock environment for testing
 * @returns {boolean}
 */
export function isHardwareIpad(customEnv = null) {
  const nav = customEnv?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null)
  const win = customEnv?.window ?? (typeof window !== 'undefined' ? window : null)

  if (!nav) return false

  const userAgent = nav.userAgent || ''
  const platform = nav.platform || ''
  const maxTouchPoints = nav.maxTouchPoints || 0

  // 1. Classic iPad User Agent (older iOS or Chrome / Firefox on iPad)
  const isClassicIpad = /iPad/i.test(userAgent)

  // 2. Modern iPadOS 13+ (Desktop Safari UA with MacIntel platform and multitouch screen)
  const isModernIpadOS =
    (platform === 'MacIntel' || /Macintosh/i.test(userAgent)) &&
    maxTouchPoints > 1 &&
    !win?.MSStream

  // 3. Screen dimension corroboration if touch is present
  let hasIpadScreenProfile = false
  if (win && maxTouchPoints > 0) {
    const screenWidth = win.screen?.width || win.innerWidth || 0
    const screenHeight = win.screen?.height || win.innerHeight || 0
    const shortSide = Math.min(screenWidth, screenHeight)
    const longSide = Math.max(screenWidth, screenHeight)

    // Common logical iPad resolutions:
    // 768x1024 (iPad 9.7", mini 1-5)
    // 744x1133 (iPad mini 6)
    // 810x1080 (iPad 10.2")
    // 820x1180 (iPad Air 10.9", iPad 10th gen)
    // 834x1112 (iPad Air 10.5", iPad Pro 10.5")
    // 834x1194 (iPad Pro 11")
    // 1024x1366 (iPad Pro 12.9")
    const knownIpadDimensions = [
      [768, 1024],
      [744, 1133],
      [810, 1080],
      [820, 1180],
      [834, 1112],
      [834, 1194],
      [1024, 1366],
    ]

    hasIpadScreenProfile = knownIpadDimensions.some(
      ([w, h]) => Math.abs(shortSide - w) <= 4 && Math.abs(longSide - h) <= 4
    )
  }

  return Boolean(isClassicIpad || isModernIpadOS || (hasIpadScreenProfile && maxTouchPoints > 0))
}

/**
 * Returns an estimated iPad model name based on screen dimensions
 * @param {Object} [customEnv]
 * @returns {string}
 */
export function estimateIpadModel(customEnv = null) {
  const win = customEnv?.window ?? (typeof window !== 'undefined' ? window : null)
  if (!win) return 'Apple iPad'

  const screenWidth = win.screen?.width || win.innerWidth || 0
  const screenHeight = win.screen?.height || win.innerHeight || 0
  const shortSide = Math.min(screenWidth, screenHeight)
  const longSide = Math.max(screenWidth, screenHeight)

  if (Math.abs(shortSide - 1024) <= 4 && Math.abs(longSide - 1366) <= 4) {
    return 'iPad Pro 12.9"'
  }
  if (Math.abs(shortSide - 834) <= 4 && Math.abs(longSide - 1194) <= 4) {
    return 'iPad Pro 11"'
  }
  if (Math.abs(shortSide - 820) <= 4 && Math.abs(longSide - 1180) <= 4) {
    return 'iPad Air 10.9"'
  }
  if (Math.abs(shortSide - 834) <= 4 && Math.abs(longSide - 1112) <= 4) {
    return 'iPad Air 10.5"'
  }
  if (Math.abs(shortSide - 810) <= 4 && Math.abs(longSide - 1080) <= 4) {
    return 'iPad 10.2"'
  }
  if (Math.abs(shortSide - 744) <= 4 && Math.abs(longSide - 1133) <= 4) {
    return 'iPad mini (Liquid Retina)'
  }
  if (Math.abs(shortSide - 768) <= 4 && Math.abs(longSide - 1024) <= 4) {
    return 'iPad 9.7" / Mini'
  }

  return 'Apple iPad (Retina)'
}

/**
 * Detects general tablet form factor (including Android tablets, Surface, iPad)
 * @param {Object} [customEnv]
 * @returns {boolean}
 */
export function isTabletDevice(customEnv = null) {
  const nav = customEnv?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null)
  const win = customEnv?.window ?? (typeof window !== 'undefined' ? window : null)

  if (isHardwareIpad(customEnv)) return true
  if (!nav || !win) return false

  const userAgent = nav.userAgent || ''
  const isAndroidTablet = /Android/i.test(userAgent) && !/Mobile/i.test(userAgent)
  const isGenericTablet = /Tablet|PlayBook|Silk/i.test(userAgent)

  const maxTouchPoints = nav.maxTouchPoints || 0
  const width = win.innerWidth || win.screen?.width || 0
  const height = win.innerHeight || win.screen?.height || 0
  const minDim = Math.min(width, height)
  const maxDim = Math.max(width, height)

  const isTabletDimensions = minDim >= 600 && maxDim <= 1440 && maxTouchPoints > 0

  return Boolean(isAndroidTablet || isGenericTablet || isTabletDimensions)
}

/**
 * Detects if the device has touchscreen capabilities
 * @param {Object} [customEnv]
 * @returns {boolean}
 */
export function isTouchDevice(customEnv = null) {
  const nav = customEnv?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null)
  const win = customEnv?.window ?? (typeof window !== 'undefined' ? window : null)

  if (!win && !nav) return false

  const hasTouchEvents = win ? 'ontouchstart' in win : false
  const maxTouchPoints = nav ? nav.maxTouchPoints > 0 : false
  const hasCoarsePointer = win?.matchMedia ? win.matchMedia('(pointer: coarse)').matches : false

  return Boolean(hasTouchEvents || maxTouchPoints || hasCoarsePointer)
}

/**
 * Gets the current screen orientation ('portrait' | 'landscape')
 * @param {Object} [customEnv]
 * @returns {'portrait' | 'landscape'}
 */
export function getScreenOrientation(customEnv = null) {
  const win = customEnv?.window ?? (typeof window !== 'undefined' ? window : null)
  if (!win) return 'landscape'
  return win.innerWidth >= win.innerHeight ? 'landscape' : 'portrait'
}

/**
 * Loads manual override preference from localStorage
 * @returns {'auto' | 'enabled' | 'disabled'}
 */
export function getSavedIpadOverride() {
  if (typeof localStorage === 'undefined') return 'auto'
  try {
    const saved = localStorage.getItem(IPAD_STORAGE_OVERRIDE_KEY)
    if (saved === 'enabled' || saved === 'disabled') return saved
  } catch {
    // fallback
  }
  return 'auto'
}

/**
 * Saves manual override preference to localStorage
 * @param {'auto' | 'enabled' | 'disabled'} mode
 */
export function saveIpadOverride(mode) {
  if (typeof localStorage === 'undefined') return
  try {
    if (mode === 'auto') {
      localStorage.removeItem(IPAD_STORAGE_OVERRIDE_KEY)
    } else {
      localStorage.setItem(IPAD_STORAGE_OVERRIDE_KEY, mode)
    }
  } catch {
    // ignore
  }
}
