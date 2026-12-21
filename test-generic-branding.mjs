// Verification test for Generic Branding, Editable Name/Title/Logo, and Child-Safety Cleanup
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  DEFAULT_BRAND,
  LOGO_PRESETS,
  getLogoPreset,
  buildLogoFaviconDataUrl,
  toAgentSlug,
} from './src/config/brandConfig.js'
import { HQ_CONFIG } from './src/config/hqConfig.js'

console.log('=== 1. Testing Generic Brand Config & Logo Presets ===')
assert.equal(DEFAULT_BRAND.hqTitle, 'Cyber Defense HQ')
assert.equal(DEFAULT_BRAND.logoId, 'shield')
assert.equal(DEFAULT_BRAND.agentName, 'Nova')
assert.ok(LOGO_PRESETS.length >= 6, `Expected at least 6 logo presets, got ${LOGO_PRESETS.length}`)

for (const preset of LOGO_PRESETS) {
  assert.ok(preset.id && preset.label && preset.svgPath, `Preset ${preset.id} must be complete`)
  assert.equal(getLogoPreset(preset.id).id, preset.id)
  const faviconUrl = buildLogoFaviconDataUrl(preset.id)
  assert.ok(faviconUrl.startsWith('data:image/svg+xml,'), `Preset ${preset.id} must build SVG data URL`)
}
assert.equal(getLogoPreset('unknown_id').id, 'shield', 'Unknown logo id must fall back to shield')
assert.equal(toAgentSlug('Agent Sam!'), 'agentsam')
assert.equal(toAgentSlug('   '), 'agent')
console.log(`✓ Verified ${LOGO_PRESETS.length} logo presets, dynamic SVG favicons, and agent slug helpers.`)

console.log('\n=== 2. Testing Live Editable Name, Title, Subtitle & Logo Wiring ===')
const agentContextSrc = fs.readFileSync('src/context/AgentContext.jsx', 'utf8')
for (const symbol of ['hqTitle', 'setHqTitle', 'hqSubtitle', 'setHqSubtitle', 'logoId', 'setLogoId', 'customLogoUrl', 'setCustomLogoUrl', 'document.title', 'buildLogoFaviconDataUrl']) {
  assert.ok(agentContextSrc.includes(symbol), `AgentContext.jsx must include ${symbol}`)
}

const headerSrc = fs.readFileSync('src/components/layout/HeaderHUD.jsx', 'utf8')
assert.ok(headerSrc.includes('<BrandLogo'), 'HeaderHUD.jsx must render BrandLogo')
assert.ok(headerSrc.includes('{hqTitle}'), 'HeaderHUD.jsx must render dynamic hqTitle')
assert.ok(headerSrc.includes('{hqSubtitle}'), 'HeaderHUD.jsx must render dynamic hqSubtitle')

const agentHqSrc = fs.readFileSync('src/components/profile/AgentHQ.jsx', 'utf8')
assert.ok(agentHqSrc.includes('hq-title-input'), 'AgentHQ.jsx must include editable HQ Title input')
assert.ok(agentHqSrc.includes('hq-subtitle-input'), 'AgentHQ.jsx must include editable HQ Subtitle input')
assert.ok(agentHqSrc.includes('hq-agent-name-input'), 'AgentHQ.jsx must include editable Agent Name input')
assert.ok(agentHqSrc.includes('Upload Custom Logo'), 'AgentHQ.jsx must allow uploading a custom logo image')
assert.ok(agentHqSrc.includes('LOGO_PRESETS.map'), 'AgentHQ.jsx must render selectable logo presets')
console.log('✓ Editable Agent Name, HQ Title, HQ Subtitle, Logo Presets, Custom Logo Upload, and dynamic favicon/title verified.')

console.log('\n=== 3. Auditing Codebase for Roblox, Shady Companies & Hardcoded Personalization ===')
function walkFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full))
    } else if (/\.(js|jsx|html|svg)$/.test(entry.name)) {
      results.push(full)
    }
  }
  return results
}

const filesToAudit = ['index.html', 'public/favicon.svg', ...walkFiles('src')]
const bannedPatterns = [
  { name: 'Roblox / Robux', regex: /\b(roblox|robux)\b/i },
  { name: 'Minecraft', regex: /\bminecraft\b/i },
  { name: 'Discord / TikTok / Snapchat / Omegle', regex: /\b(discord|tiktok|snapchat|omegle)\b/i },
]

for (const file of filesToAudit) {
  const text = fs.readFileSync(file, 'utf8')
  for (const rule of bannedPatterns) {
    const match = text.match(rule.regex)
    assert.equal(match, null, `Found forbidden "${rule.name}" match (${match?.[0]}) in ${file}`)
  }
}
assert.ok(HQ_CONFIG.hqNotes.length >= 3, 'HQ_CONFIG must contain generic HQ notes')
console.log(`✓ Audited ${filesToAudit.length} files — zero Roblox/Robux or shady third-party brand references!`)

console.log('\n======================================================')
console.log('🎉 ALL GENERIC BRANDING & CHILD-SAFETY TESTS PASSED!')
console.log('======================================================')
