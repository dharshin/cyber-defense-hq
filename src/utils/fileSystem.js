/**
 * Virtual Hierarchical File System for Cyber Defense Terminal Quest
 *
 * Directory Layout:
 * /home/agent
 * ├── hq_notes/
 * │   ├── best_helper.txt
 * │   ├── coffee_recipe.txt
 * │   └── secret_recipe.txt
 * ├── logs/
 * │   ├── access.log
 * │   └── firewall.log
 * ├── missions/
 * │   ├── mission1_firewall.txt
 * │   ├── mission2_password.txt
 * │   └── mission3_detective.txt
 * ├── tools/
 * │   ├── crypto_lab.info
 * │   ├── decoder.info
 * │   ├── detective.info
 * │   └── scanner.info
 * ├── vault/
 * │   ├── checksum.txt
 * │   └── shield_blueprint.txt
 * └── welcome.txt
 */

import { HQ_CONFIG } from '../config/hqConfig.js'

const FORBIDDEN_FS_NAMES = new Set(['__proto__', 'constructor', 'prototype', '.', '..'])

function buildHqNotesFiles() {
  const files = Object.create(null)
  if (Array.isArray(HQ_CONFIG?.hqNotes)) {
    for (const note of HQ_CONFIG.hqNotes) {
      if (
        typeof note?.filename !== 'string' ||
        !note.filename ||
        note.filename.includes('/') ||
        FORBIDDEN_FS_NAMES.has(note.filename)
      ) {
        continue
      }
      files[note.filename] = {
        name: note.filename,
        type: 'file',
        content: note.content,
      }
    }
  }
  return files
}

export const INITIAL_FILE_SYSTEM = {
  name: '/',
  type: 'dir',
  children: {
    home: {
      name: 'home',
      type: 'dir',
      children: {
        agent: {
          name: 'agent',
          type: 'dir',
          children: {
            missions: {
              name: 'missions',
              type: 'dir',
              children: {
                'mission1_firewall.txt': {
                  name: 'mission1_firewall.txt',
                  type: 'file',
                  content: 'Mission 1: Go to the SOC tab and block 3 malicious packets!',
                },
                'mission2_password.txt': {
                  name: 'mission2_password.txt',
                  type: 'file',
                  content: 'Mission 2: Build a shield with at least 8 chars + 1 number!',
                },
                'mission3_detective.txt': {
                  name: 'mission3_detective.txt',
                  type: 'file',
                  content:
                    'Mission 3: Suspicious traffic appeared in logs/firewall.log! Search for ALERT lines and locate the missing shield blueprint.',
                },
              },
            },
            hq_notes: {
              name: 'hq_notes',
              type: 'dir',
              children: buildHqNotesFiles(),
            },
            logs: {
              name: 'logs',
              type: 'dir',
              children: {
                'firewall.log': {
                  name: 'firewall.log',
                  type: 'file',
                  content: [
                    '[08:01:12] OK    192.168.1.10 -> Port 443 HTTPS connection verified',
                    '[08:04:45] OK    192.168.1.15 -> HQ backup sync completed',
                    '[08:09:03] ALERT 10.66.6.42   -> Hacker Bot knocked on Port 22 (BLOCKED!)',
                    '[08:11:20] OK    192.168.1.12 -> Academy lesson stream healthy',
                    '[08:14:58] ALERT 10.66.6.42   -> Sneaky probe caught! Dropped mirror code: XBYVI',
                    '[08:15:02] OK    192.168.1.1  -> Home Shield auto-locked gateway',
                  ].join('\n'),
                },
                'access.log': {
                  name: 'access.log',
                  type: 'file',
                  content: [
                    '[07:55:00] LOGIN  agent@cyber-hq    status=SUCCESS  station=SOC',
                    '[08:00:14] LOGIN  robot@cyber-hq    status=SUCCESS  station=FIREWALL',
                    '[08:10:33] CHECK  gateway@cyber-hq  status=HEALTHY  latency=0.03ms',
                  ].join('\n'),
                },
              },
            },
            tools: {
              name: 'tools',
              type: 'dir',
              children: {
                'scanner.info': {
                  name: 'scanner.info',
                  type: 'file',
                  content: "Use 'scan' command to sweep for rogue network bugs.",
                },
                'decoder.info': {
                  name: 'decoder.info',
                  type: 'file',
                  content: "Use 'decrypt <text>' to reveal scrambled agent ciphers.",
                },
                'crypto_lab.info': {
                  name: 'crypto_lab.info',
                  type: 'file',
                  content:
                    "Bonus Crypto Tools:\n- morse <text or .- -> : Encode or decode Morse Code\n- binary <text or 01s> : Convert between Text and 8-bit Binary\n- base64 <text>        : Encode & decode Base64\n- atbash <text>        : Flip letters with the Atbash Mirror (A<->Z)\n- hash <text>          : Compute a Digital Fingerprint Hash!",
                },
                'detective.info': {
                  name: 'detective.info',
                  type: 'file',
                  content:
                    "Cyber Detective Tools:\n- pwd                       : Print your current folder path\n- tree [folder]             : Draw a visual map of folders & files\n- find <name>               : Locate files or folders by name anywhere in HQ\n- grep <word> [file|folder] : Search inside logs & files for a keyword",
                },
              },
            },
            vault: {
              name: 'vault',
              type: 'dir',
              children: {
                'shield_blueprint.txt': {
                  name: 'shield_blueprint.txt',
                  type: 'file',
                  content: [
                    '      /\\',
                    '     /  \\    CYBER HQ SHIELD BLUEPRINT v2.0',
                    '    |====|   ------------------------------',
                    '    | HQ |   Layer 1: Packet Firewall (ACTIVE)',
                    '    | 🛡️ |   Layer 2: Strong Password Armor',
                    '     \\  /    Layer 3: Digital Fingerprint Hash',
                    '      \\/     Secret Web Packet: U1VQRVIgQUdFTlQ=',
                  ].join('\n'),
                },
                'checksum.txt': {
                  name: 'checksum.txt',
                  type: 'file',
                  content:
                    "HQ TAMPER-PROOF CHECKSUM NOTE:\nTry computing a Digital Fingerprint for 'CYBER' with the hash command.\nThen run hash again on 'CYBER!' — notice how changing just ONE character flips the entire code!",
                },
              },
            },
            'welcome.txt': {
              name: 'welcome.txt',
              type: 'file',
              content: `${HQ_CONFIG?.welcomeMessage ? `${HQ_CONFIG.welcomeMessage}\n\n` : ''}Welcome to your Cyber Defense Terminal, Agent! Type 'help' to start.`,
            },
          },
        },
      },
    },
  },
}

export const HOME_DIR = '/home/agent'

/**
 * Normalizes an absolute path string (removes `.` and resolves `..`).
 */
export function normalizePath(path) {
  if (!path || path === '') return '/'
  let p = path.trim()
  if (p.startsWith('~')) {
    p = HOME_DIR + p.slice(1)
  }
  const parts = p.split('/').filter(Boolean)
  const stack = []
  for (const part of parts) {
    if (part === '.') continue
    if (part === '..') {
      if (stack.length > 0) stack.pop()
    } else {
      stack.push(part)
    }
  }
  return '/' + stack.join('/')
}

/**
 * Resolves a target path against the current working directory.
 */
export function resolvePath(currentPath, targetPath) {
  if (!targetPath || targetPath === '~') {
    return HOME_DIR
  }
  const trimmed = targetPath.trim()
  if (trimmed.startsWith('~')) {
    return normalizePath(HOME_DIR + trimmed.slice(1))
  }
  if (trimmed.startsWith('/')) {
    return normalizePath(trimmed)
  }
  const base = currentPath.endsWith('/') ? currentPath : currentPath + '/'
  return normalizePath(base + trimmed)
}

/**
 * Formats an absolute path for terminal prompt display (e.g. /home/agent -> ~).
 */
export function formatPromptPath(path) {
  if (path === HOME_DIR) return '~'
  if (path.startsWith(HOME_DIR + '/')) {
    return '~' + path.slice(HOME_DIR.length)
  }
  return path
}

/**
 * Retrieves the node (directory or file) at a normalized path.
 */
export function getNode(root, path) {
  const normalized = normalizePath(path)
  if (normalized === '/') return root
  const segments = normalized.split('/').filter(Boolean)
  let curr = root
  for (const seg of segments) {
    if (!curr || curr.type !== 'dir' || !curr.children || !Object.hasOwn(curr.children, seg)) {
      return null
    }
    curr = curr.children[seg]
  }
  return curr || null
}

/**
 * Lists entries in a directory.
 */
export function listFiles(root, currentPath, targetPath = '') {
  const target = targetPath ? resolvePath(currentPath, targetPath) : currentPath
  const node = getNode(root, target)

  if (!node) {
    return {
      success: false,
      error: `ls: cannot access '${targetPath || target}': No such file or directory`,
    }
  }

  if (node.type === 'file') {
    return {
      success: true,
      path: target,
      entries: [{ name: node.name, type: 'file' }],
    }
  }

  if (node.type !== 'dir') {
    return {
      success: false,
      error: `ls: cannot access '${targetPath || target}': No such file or directory`,
    }
  }

  const entries = Object.values(node.children || {}).map((child) => ({
    name: child.name,
    type: child.type,
  }))

  // Sort folders first, then alphabetical
  entries.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
    return a.name.localeCompare(b.name)
  })

  return {
    success: true,
    path: target,
    entries,
  }
}

/**
 * Reads file content.
 */
export function readFile(root, currentPath, targetPath) {
  if (!targetPath) {
    return {
      success: false,
      error: 'cat: missing file operand',
    }
  }
  const target = resolvePath(currentPath, targetPath)
  const node = getNode(root, target)

  if (!node) {
    return {
      success: false,
      error: `cat: ${targetPath}: No such file or directory`,
    }
  }

  if (node.type === 'dir') {
    return {
      success: false,
      error: `cat: ${targetPath}: Is a directory`,
    }
  }

  if (node.type !== 'file') {
    return {
      success: false,
      error: `cat: ${targetPath}: No such file or directory`,
    }
  }

  return {
    success: true,
    path: target,
    content: node.content || '',
  }
}

/**
 * Changes directory.
 */
export function changeDirectory(root, currentPath, targetPath) {
  const target = targetPath ? resolvePath(currentPath, targetPath) : HOME_DIR
  const node = getNode(root, target)

  if (!node) {
    return {
      success: false,
      error: `cd: ${targetPath}: No such file or directory`,
    }
  }

  if (node.type !== 'dir') {
    return {
      success: false,
      error: `cd: ${targetPath}: Not a directory`,
    }
  }

  return {
    success: true,
    newPath: target,
  }
}

/**
 * Builds an ASCII directory tree starting at targetPath (or currentPath).
 */
export function buildDirectoryTree(root, currentPath, targetPath = '') {
  const target = targetPath ? resolvePath(currentPath, targetPath) : currentPath
  const node = getNode(root, target)

  if (!node) {
    return {
      success: false,
      error: `tree: '${targetPath || target}': No such file or directory`,
    }
  }

  if (node.type !== 'dir') {
    return {
      success: false,
      error: `tree: '${targetPath || target}': Not a directory`,
    }
  }

  const lines = [formatPromptPath(target)]
  let dirCount = 0
  let fileCount = 0

  function walk(dirNode, prefix) {
    const entries = Object.values(dirNode.children || {}).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
      return a.name.localeCompare(b.name)
    })

    entries.forEach((entry, idx) => {
      const isLast = idx === entries.length - 1
      const branch = isLast ? '└── ' : '├── '
      const nextPrefix = prefix + (isLast ? '    ' : '│   ')

      if (entry.type === 'dir') {
        dirCount += 1
        lines.push(`${prefix}${branch}📁 ${entry.name}/`)
        walk(entry, nextPrefix)
      } else {
        fileCount += 1
        lines.push(`${prefix}${branch}📄 ${entry.name}`)
      }
    })
  }

  walk(node, '')

  return {
    success: true,
    path: target,
    lines,
    dirCount,
    fileCount,
  }
}

/**
 * Recursively finds files and folders whose name contains `query` (case-insensitive).
 */
export function findFilesByName(root, currentPath, query, targetPath = '') {
  const cleaned = String(query || '').trim()
  if (!cleaned) {
    return {
      success: false,
      error: 'find: please provide a filename or keyword to search for (e.g. find blueprint)',
    }
  }

  const searchRoot = targetPath ? resolvePath(currentPath, targetPath) : currentPath
  const startNode = getNode(root, searchRoot)

  if (!startNode) {
    return {
      success: false,
      error: `find: '${targetPath || searchRoot}': No such file or directory`,
    }
  }

  const needle = cleaned.toLowerCase()

  function collect(node, nodePath) {
    const found = []
    if (node.type === 'dir' && node.children) {
      const entries = Object.values(node.children).sort((a, b) => {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
        return a.name.localeCompare(b.name)
      })
      for (const entry of entries) {
        const childPath = nodePath === '/' ? `/${entry.name}` : `${nodePath}/${entry.name}`
        if (entry.name.toLowerCase().includes(needle)) {
          found.push({
            name: entry.name,
            type: entry.type,
            path: childPath,
            displayPath: formatPromptPath(childPath),
          })
        }
        if (entry.type === 'dir') {
          found.push(...collect(entry, childPath))
        }
      }
    }
    return found
  }

  let matches = collect(startNode, searchRoot)
  let searchedPath = searchRoot

  // Friendly fallback: if no explicit targetPath was passed and nothing matched inside a subfolder, also search HOME_DIR
  if (matches.length === 0 && !targetPath && searchRoot !== HOME_DIR) {
    const homeNode = getNode(root, HOME_DIR)
    if (homeNode) {
      const homeMatches = collect(homeNode, HOME_DIR)
      if (homeMatches.length > 0) {
        matches = homeMatches
        searchedPath = HOME_DIR
      }
    }
  }

  return {
    success: true,
    query: cleaned,
    searchRoot: searchedPath,
    matches,
  }
}

/**
 * Searches file contents line-by-line for `query` (case-insensitive) inside a file or folder.
 */
export function grepFiles(root, currentPath, query, targetPath = '') {
  const cleaned = String(query || '').trim()
  if (!cleaned) {
    return {
      success: false,
      error: 'grep: missing search word (example: grep ALERT logs/firewall.log)',
    }
  }

  const target = targetPath ? resolvePath(currentPath, targetPath) : currentPath
  let node = getNode(root, target)
  let resolvedTarget = target

  // Friendly fallback: if a relative path like "logs/firewall.log" wasn't found in a subfolder, check from HOME_DIR
  if (!node && targetPath && !targetPath.startsWith('/') && !targetPath.startsWith('~') && currentPath !== HOME_DIR) {
    const homeCandidate = resolvePath(HOME_DIR, targetPath)
    const homeNode = getNode(root, homeCandidate)
    if (homeNode) {
      node = homeNode
      resolvedTarget = homeCandidate
    }
  }

  if (!node) {
    return {
      success: false,
      error: `grep: ${targetPath || target}: No such file or directory`,
    }
  }

  const needle = cleaned.toLowerCase()
  const matches = []

  function scanFile(fileNode, filePath) {
    const lines = String(fileNode.content || '').split('\n')
    lines.forEach((line, idx) => {
      if (line.toLowerCase().includes(needle)) {
        matches.push({
          path: filePath,
          displayPath: formatPromptPath(filePath),
          lineNumber: idx + 1,
          line,
        })
      }
    })
  }

  function scanNode(curr, currPath) {
    if (curr.type === 'file') {
      scanFile(curr, currPath)
      return
    }
    if (curr.type === 'dir' && curr.children) {
      const entries = Object.values(curr.children).sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of entries) {
        const childPath = currPath === '/' ? `/${entry.name}` : `${currPath}/${entry.name}`
        scanNode(entry, childPath)
      }
    }
  }

  scanNode(node, resolvedTarget)

  return {
    success: true,
    query: cleaned,
    target: resolvedTarget,
    matches,
  }
}

/**
 * Generates tab auto-completion candidates based on current path and partial input.
 */
export function getCompletions(root, currentPath, partialInput, knownCommands = []) {
  const trimmed = partialInput.trimStart()
  const parts = trimmed.split(' ')

  // If typing the initial command name (no space yet)
  if (parts.length === 1) {
    const prefix = parts[0].toLowerCase()
    const matches = knownCommands.filter((cmd) => cmd.toLowerCase().startsWith(prefix))
    return {
      isCommand: true,
      prefix,
      matches,
    }
  }

  // If typing path arguments (for cd, cat, ls, dir)
  const command = parts[0].toLowerCase()
  const rawArg = parts.slice(1).join(' ')

  let searchDir = currentPath
  let filePrefix = rawArg

  if (rawArg.includes('/')) {
    const lastSlashIndex = rawArg.lastIndexOf('/')
    const pathPart = rawArg.slice(0, lastSlashIndex)
    filePrefix = rawArg.slice(lastSlashIndex + 1)
    searchDir = resolvePath(currentPath, pathPart || '/')
  }

  const dirNode = getNode(root, searchDir)
  if (!dirNode || dirNode.type !== 'dir' || !dirNode.children) {
    return { isCommand: false, matches: [] }
  }

  const matches = Object.values(dirNode.children)
    .filter((entry) => entry.name.toLowerCase().startsWith(filePrefix.toLowerCase()))
    .map((entry) => (entry.type === 'dir' ? `${entry.name}/` : entry.name))

  return {
    isCommand: false,
    command,
    prefix: filePrefix,
    rawArg,
    matches,
  }
}
