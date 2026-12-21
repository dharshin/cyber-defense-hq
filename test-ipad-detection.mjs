// Verification test for iPad Detection and iPad-friendly tactile controls
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  isHardwareIpad,
  estimateIpadModel,
  isTabletDevice,
  isTouchDevice,
  getScreenOrientation,
  getSavedIpadOverride,
  saveIpadOverride,
  IPAD_STORAGE_OVERRIDE_KEY,
} from './src/utils/deviceDetection.js'

console.log('🧪 Starting iPad Detection & Tactile Interface Test Suite...\n')

// 1. Test Classic iPad User Agent (iOS <= 12 or third-party browsers)
{
  const classicIpadEnv = {
    navigator: {
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 12_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
      platform: 'iPad',
      maxTouchPoints: 5,
    },
    window: {
      innerWidth: 768,
      innerHeight: 1024,
    },
  }

  assert.equal(isHardwareIpad(classicIpadEnv), true, 'Classic iPad UA should be detected as iPad')
  assert.equal(isTabletDevice(classicIpadEnv), true, 'Classic iPad should be detected as tablet')
  console.log('  ✔ Classic iPad user agent correctly identified')
}

// 2. Test Modern iPadOS 13+ (Safari masquerading as MacIntel desktop)
{
  const modernIpadEnv = {
    navigator: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    },
    window: {
      innerWidth: 834,
      innerHeight: 1194,
    },
  }

  assert.equal(isHardwareIpad(modernIpadEnv), true, 'Modern iPadOS 13+ MacIntel with multitouch points must be detected as iPad')
  assert.equal(isTabletDevice(modernIpadEnv), true, 'Modern iPadOS should be detected as tablet')
  console.log('  ✔ Modern iPadOS 13+ (MacIntel + maxTouchPoints: 5) correctly identified')
}

// 3. Test Real Desktop Mac (Must NOT be detected as iPad!)
{
  const desktopMacEnv = {
    navigator: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      platform: 'MacIntel',
      maxTouchPoints: 0,
    },
    window: {
      innerWidth: 1920,
      innerHeight: 1080,
    },
  }

  assert.equal(isHardwareIpad(desktopMacEnv), false, 'Desktop Mac (maxTouchPoints: 0) must NOT be detected as iPad')
  assert.equal(isTabletDevice(desktopMacEnv), false, 'Desktop Mac must NOT be detected as tablet')
  console.log('  ✔ Desktop Mac correctly rejected from iPad detection')
}

// 4. Test Desktop Windows PC (Must NOT be detected as iPad)
{
  const windowsEnv = {
    navigator: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      platform: 'Win32',
      maxTouchPoints: 0,
    },
    window: {
      innerWidth: 1440,
      innerHeight: 900,
    },
  }

  assert.equal(isHardwareIpad(windowsEnv), false, 'Windows PC must NOT be detected as iPad')
  assert.equal(isTabletDevice(windowsEnv), false, 'Windows PC must NOT be detected as tablet')
  console.log('  ✔ Windows PC correctly rejected from iPad detection')
}

// 5. Test Android Phone (Must NOT be detected as iPad, but should be touch device)
{
  const androidPhoneEnv = {
    navigator: {
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
      platform: 'Linux armv8l',
      maxTouchPoints: 5,
    },
    window: {
      innerWidth: 412,
      innerHeight: 915,
      ontouchstart: null,
    },
  }

  assert.equal(isHardwareIpad(androidPhoneEnv), false, 'Android mobile phone is not an iPad')
  assert.equal(isTouchDevice(androidPhoneEnv), true, 'Android phone has touch capability')
  console.log('  ✔ Android Phone correctly distinguished from iPad')
}

// 6. Test Android Tablet (Galaxy Tab)
{
  const androidTabletEnv = {
    navigator: {
      userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-X900) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Safari/537.36',
      platform: 'Linux aarch64',
      maxTouchPoints: 10,
    },
    window: {
      innerWidth: 1200,
      innerHeight: 800,
    },
  }

  assert.equal(isHardwareIpad(androidTabletEnv), false, 'Android tablet is not an Apple iPad')
  assert.equal(isTabletDevice(androidTabletEnv), true, 'Android tablet correctly identified as tablet')
  console.log('  ✔ Android Tablet identified as generic tablet')
}

// 7. Test iPad Model Estimation
{
  const modelsToTest = [
    { width: 1024, height: 1366, expected: 'iPad Pro 12.9"' },
    { width: 1366, height: 1024, expected: 'iPad Pro 12.9"' }, // landscape
    { width: 834, height: 1194, expected: 'iPad Pro 11"' },
    { width: 820, height: 1180, expected: 'iPad Air 10.9"' },
    { width: 810, height: 1080, expected: 'iPad 10.2"' },
    { width: 744, height: 1133, expected: 'iPad mini (Liquid Retina)' },
    { width: 768, height: 1024, expected: 'iPad 9.7" / Mini' },
  ]

  for (const { width, height, expected } of modelsToTest) {
    const env = { window: { innerWidth: width, innerHeight: height } }
    const detected = estimateIpadModel(env)
    assert.equal(detected, expected, `Expected ${expected} for ${width}x${height}, got ${detected}`)
  }
  console.log('  ✔ iPad model profiling verified across all major Apple display resolutions')
}

// 8. Test Screen Orientation Detection
{
  const landscapeEnv = { window: { innerWidth: 1024, innerHeight: 768 } }
  assert.equal(getScreenOrientation(landscapeEnv), 'landscape', '1024x768 must be landscape')

  const portraitEnv = { window: { innerWidth: 768, innerHeight: 1024 } }
  assert.equal(getScreenOrientation(portraitEnv), 'portrait', '768x1024 must be portrait')

  console.log('  ✔ Screen orientation calculation verified')
}

// 9. Test Manual Override Persistence (localStorage)
{
  const mockStorage = new Map()
  globalThis.localStorage = {
    getItem: (k) => mockStorage.get(k) || null,
    setItem: (k, v) => mockStorage.set(k, String(v)),
    removeItem: (k) => mockStorage.delete(k),
  }

  assert.equal(getSavedIpadOverride(), 'auto', 'Default override should be auto')

  saveIpadOverride('enabled')
  assert.equal(mockStorage.get(IPAD_STORAGE_OVERRIDE_KEY), 'enabled')
  assert.equal(getSavedIpadOverride(), 'enabled')

  saveIpadOverride('disabled')
  assert.equal(mockStorage.get(IPAD_STORAGE_OVERRIDE_KEY), 'disabled')
  assert.equal(getSavedIpadOverride(), 'disabled')

  saveIpadOverride('auto')
  assert.equal(mockStorage.has(IPAD_STORAGE_OVERRIDE_KEY), false)
  assert.equal(getSavedIpadOverride(), 'auto')

  console.log('  ✔ Manual override storage (auto, enabled, disabled) operates accurately')
}

// 10. Codebase Integrity Check for iPad Touch Enhancements
{
  const agentContextSrc = fs.readFileSync(path.resolve('./src/context/AgentContext.jsx'), 'utf-8')
  assert(agentContextSrc.includes('isHardwareIpad'), 'AgentContext must export isHardwareIpad')
  assert(agentContextSrc.includes('isIpad'), 'AgentContext must export isIpad')
  assert(agentContextSrc.includes('toggleIpadMode'), 'AgentContext must export toggleIpadMode')
  assert(agentContextSrc.includes('ipadModel'), 'AgentContext must export ipadModel')
  console.log('  ✔ AgentContext integrates iPad state and toggle capabilities')

  const terminalSrc = fs.readFileSync(path.resolve('./src/components/terminal/Terminal.jsx'), 'utf-8')
  assert(terminalSrc.includes('Tactile Command Keypad'), 'Terminal must contain Tactile Command Keypad')
  assert(terminalSrc.includes('showTactileKeypad'), 'Terminal must support keypad toggle')
  console.log('  ✔ Terminal includes iPad-friendly on-screen virtual keypad')

  const cipherWheelSrc = fs.readFileSync(path.resolve('./src/components/soc/CipherWheel.jsx'), 'utf-8')
  assert(cipherWheelSrc.includes('handlePointerDown'), 'CipherWheel must support pointer/touch dragging on rotor')
  assert(cipherWheelSrc.includes('ROT-13'), 'CipherWheel must have quick tactile preset buttons')
  console.log('  ✔ CipherWheel has touch-drag rotor interaction & touch presets')

  const firewallSrc = fs.readFileSync(path.resolve('./src/components/soc/PacketFirewall.jsx'), 'utf-8')
  assert(firewallSrc.includes('touch-pan-y'), 'PacketFirewall must have touch-pan-y for smooth touch manipulation')
  assert(firewallSrc.includes('ZAP CLOSEST THREAT'), 'PacketFirewall must have enlarged touch Zap button')
  console.log('  ✔ PacketFirewall includes touch-friendly packet targets & zap button')

  const headerHudSrc = fs.readFileSync(path.resolve('./src/components/layout/HeaderHUD.jsx'), 'utf-8')
  assert(headerHudSrc.includes('toggleIpadMode'), 'HeaderHUD must have iPad mode toggle')
  console.log('  ✔ HeaderHUD has tablet toggle button and telemetry status')

  const indexHtmlSrc = fs.readFileSync(path.resolve('./index.html'), 'utf-8')
  assert(indexHtmlSrc.includes('viewport-fit=cover'), 'index.html must specify viewport-fit=cover for safe area insets')
  assert(indexHtmlSrc.includes('apple-mobile-web-app-capable'), 'index.html must have Apple mobile web app metadata')
  console.log('  ✔ index.html contains iOS / iPadOS PWA & viewport configurations')

  const cssSrc = fs.readFileSync(path.resolve('./src/index.css'), 'utf-8')
  assert(cssSrc.includes('tactile-key'), 'index.css must define tactile-key active scale styling')
  assert(cssSrc.includes('safe-bottom'), 'index.css must define safe-area bottom utility')
  console.log('  ✔ index.css contains tactile touch animations and safe-area utilities')
}

console.log('\n🎉 ALL IPAD DETECTION & INTERFACE TESTS PASSED SUCCESSFULLY! 🚀')
