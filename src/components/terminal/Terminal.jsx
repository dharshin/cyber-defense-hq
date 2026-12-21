import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  Terminal as TerminalIcon,
  Maximize2,
  Minimize2,
  Keyboard,
  CornerDownLeft,
  CheckCircle2,
  Circle,
  Sparkles,
  Play,
  ListChecks,
  ArrowUp,
  ArrowDown,
  Lightbulb,
  KeyRound,
  ChevronUp,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import {
  INITIAL_FILE_SYSTEM,
  HOME_DIR,
  formatPromptPath,
  listFiles,
  readFile,
  changeDirectory,
  buildDirectoryTree,
  findFilesByName,
  grepFiles,
  getCompletions,
} from '../../utils/fileSystem'
import MatrixRain from './MatrixRain'
import { THEMES, KNOWN_COMMANDS } from '../../constants/terminalThemes'
import {
  TERMINAL_MISSIONS,
  TERMINAL_MISSION_CATEGORIES,
  getMissionHintState,
  getNextHintStage,
} from '../../constants/terminalMissions'
import {
  textToMorse,
  morseToText,
  textToBinary,
  binaryToText,
  textToHex,
  base64Encode,
  base64Decode,
  atbashTransform,
  computeCyberHash,
} from '../../utils/encodings'
import MissionGuide from '../common/MissionGuide'

function decodeRot13(str) {
  return str.replace(/[a-zA-Z]/g, (c) => {
    const base = c >= 'a' ? 97 : 65
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
  })
}

function reverseString(str) {
  return str.split('').reverse().join('')
}

function findCommonPrefix(strings) {
  if (!strings || strings.length === 0) return ''
  let prefix = strings[0]
  for (let i = 1; i < strings.length; i++) {
    while (strings[i].indexOf(prefix) !== 0) {
      prefix = prefix.substring(0, prefix.length - 1)
      if (!prefix) return ''
    }
  }
  return prefix
}

export default function Terminal({ defaultFullscreen = false }) {
  const {
    agentName,
    rank,
    xp,
    unlockedBadges,
    addXp,
    unlockBadge,
    completedTerminalMissions,
    completeTerminalMission,
    playKeyClick,
    playSuccess,
    playAlarm,
    playLaserZap,
    playFanfare,
    playRadarSweep,
    speak,
    ipadOverride,
    navigateToStation,
  } = useAgent()

  const [keypadOverride, setKeypadOverride] = useState(null)
  const showTactileKeypad = keypadOverride ?? ipadOverride !== 'disabled'
  const [showMissionList, setShowMissionList] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(defaultFullscreen)
  const [viewportStyle, setViewportStyle] = useState(null)
  const [currentPath, setCurrentPath] = useState(HOME_DIR)
  const [themeName, setThemeName] = useState('matrix')
  const [isMatrixActive, setIsMatrixActive] = useState(false)
  const [firewallActive, setFirewallActive] = useState(true)
  const [inputVal, setInputVal] = useState('')
  const [commandHistory, setCommandHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isScanning, setIsScanning] = useState(false)
  const [missionHintStages, setMissionHintStages] = useState({})
  const [questCategory, setQuestCategory] = useState('all')

  const advanceMissionHint = useCallback(
    (mission) => {
      playKeyClick?.()
      setMissionHintStages((prev) => ({
        ...prev,
        [mission.id]: getNextHintStage(mission, prev[mission.id] || 0),
      }))
    },
    [playKeyClick]
  )

  const resetMissionHint = useCallback(
    (missionId) => {
      playKeyClick?.()
      setMissionHintStages((prev) => ({
        ...prev,
        [missionId]: 0,
      }))
    },
    [playKeyClick]
  )

  const MAX_TERMINAL_LOGS = 250
  const MAX_COMMAND_HISTORY = 100
  const MAX_INPUT_LENGTH = 300

  const theme = Object.hasOwn(THEMES, themeName) ? THEMES[themeName] : THEMES.matrix

  const [terminalLogs, setTerminalLogs] = useState([
    { type: 'header', text: `AGENT ${agentName.toUpperCase()}'S CYBER TERMINAL — ONLINE` },
    { type: 'info', text: 'You are in your home folder (/home/agent).' },
    { type: 'dim', text: "Type 'help' for all commands, or check Terminal Missions for puzzles & clues!" },
  ])

  const inputRef = useRef(null)
  const terminalBodyRef = useRef(null)
  const draftInputRef = useRef('')
  const scanTimersRef = useRef([])

  useEffect(() => {
    return () => {
      for (const id of scanTimersRef.current) clearTimeout(id)
      scanTimersRef.current = []
    }
  }, [])

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  // Track iPadOS visualViewport and lock body scroll in fullscreen so the header & software keyboard never hide the title bar or input
  useEffect(() => {
    if (!isFullscreen || typeof window === 'undefined') return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const vv = window.visualViewport
    if (!vv) {
      return () => {
        document.body.style.overflow = prevOverflow
      }
    }

    const syncViewport = () => {
      setViewportStyle({
        width: `${vv.width}px`,
        height: `${vv.height}px`,
        top: `${vv.offsetTop}px`,
        left: `${vv.offsetLeft}px`,
      })
      if (terminalBodyRef.current) {
        terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight
      }
    }
    const rafId = requestAnimationFrame(syncViewport)
    vv.addEventListener('resize', syncViewport)
    vv.addEventListener('scroll', syncViewport)
    return () => {
      cancelAnimationFrame(rafId)
      vv.removeEventListener('resize', syncViewport)
      vv.removeEventListener('scroll', syncViewport)
      document.body.style.overflow = prevOverflow
    }
  }, [isFullscreen])

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev
      if (next) {
        playRadarSweep?.()
      } else {
        playKeyClick?.()
      }
      return next
    })
    setTimeout(() => {
      if (terminalBodyRef.current) {
        terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight
      }
    }, 50)
  }, [playRadarSweep, playKeyClick])

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreen && !isMatrixActive) {
        e.preventDefault()
        setIsFullscreen(false)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [isFullscreen, isMatrixActive])

  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight
    }
  }, [terminalLogs, isScanning])

  const stepHistoryUp = () => {
    if (commandHistory.length === 0) return
    playKeyClick?.()
    if (historyIndex === -1) {
      draftInputRef.current = inputVal
      const newIndex = commandHistory.length - 1
      setHistoryIndex(newIndex)
      setInputVal(commandHistory[newIndex])
    } else if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setInputVal(commandHistory[newIndex])
    }
  }

  const stepHistoryDown = () => {
    if (historyIndex === -1) return
    playKeyClick?.()
    if (historyIndex < commandHistory.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setInputVal(commandHistory[newIndex])
    } else {
      setHistoryIndex(-1)
      setInputVal(draftInputRef.current)
    }
  }

  const handleCancelLine = () => {
    playKeyClick?.()
    const promptDisplay = `${agentName.toLowerCase()}@cyber-hq:${formatPromptPath(currentPath)}$ ${inputVal}^C`
    setTerminalLogs((prev) => [...prev, { type: 'prompt', text: promptDisplay }])
    setInputVal('')
    setHistoryIndex(-1)
    draftInputRef.current = ''
  }

  const handleTabCompletion = () => {
    if (!inputVal.trim()) return

    const completion = getCompletions(
      INITIAL_FILE_SYSTEM,
      currentPath,
      inputVal,
      KNOWN_COMMANDS
    )

    if (completion.isCommand) {
      if (completion.matches.length === 1) {
        setInputVal(`${completion.matches[0]} `)
      } else if (completion.matches.length > 1) {
        const common = findCommonPrefix(completion.matches)
        if (common && common.length > completion.prefix.length) {
          setInputVal(common)
        } else {
          setTerminalLogs((prev) => [
            ...prev,
            { type: 'prompt', text: `${agentName.toLowerCase()}@cyber-hq:${formatPromptPath(currentPath)}$ ${inputVal}` },
            { type: 'dim', text: completion.matches.join('   ') },
          ])
        }
      }
    } else {
      const { command, matches, prefix, rawArg } = completion
      if (matches.length === 1) {
        let completedArg = matches[0]
        if (rawArg.includes('/')) {
          const lastSlash = rawArg.lastIndexOf('/')
          completedArg = rawArg.slice(0, lastSlash + 1) + matches[0]
        }
        setInputVal(`${command} ${completedArg}`)
      } else if (matches.length > 1) {
        const common = findCommonPrefix(matches)
        if (common && common.length > prefix.length) {
          let completedArg = common
          if (rawArg.includes('/')) {
            const lastSlash = rawArg.lastIndexOf('/')
            completedArg = rawArg.slice(0, lastSlash + 1) + common
          }
          setInputVal(`${command} ${completedArg}`)
        } else {
          setTerminalLogs((prev) => [
            ...prev,
            { type: 'prompt', text: `${agentName.toLowerCase()}@cyber-hq:${formatPromptPath(currentPath)}$ ${inputVal}` },
            { type: 'dim', text: matches.join('   ') },
          ])
        }
      }
    }
  }

  const handleKeyDown = (e) => {
    if (!['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) {
      playKeyClick?.()
    }

    if ((e.ctrlKey && e.key.toLowerCase() === 'l') || (e.metaKey && e.key.toLowerCase() === 'k')) {
      e.preventDefault()
      setTerminalLogs([])
      return
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault()
      const promptDisplay = `${agentName.toLowerCase()}@cyber-hq:${formatPromptPath(currentPath)}$ ${inputVal}^C`
      setTerminalLogs((prev) => [...prev, { type: 'prompt', text: promptDisplay }])
      setInputVal('')
      setHistoryIndex(-1)
      draftInputRef.current = ''
      return
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'u') {
      e.preventDefault()
      setInputVal('')
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length === 0) return
      if (historyIndex === -1) {
        draftInputRef.current = inputVal
        const newIndex = commandHistory.length - 1
        setHistoryIndex(newIndex)
        setInputVal(commandHistory[newIndex])
      } else if (historyIndex > 0) {
        const newIndex = historyIndex - 1
        setHistoryIndex(newIndex)
        setInputVal(commandHistory[newIndex])
      }
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex === -1) return
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1
        setHistoryIndex(newIndex)
        setInputVal(commandHistory[newIndex])
      } else {
        setHistoryIndex(-1)
        setInputVal(draftInputRef.current)
      }
      return
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      handleTabCompletion()
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      submitCommand(inputVal)
    }
  }

  const submitCommand = (raw) => {
    const safeRaw = String(raw ?? '').slice(0, MAX_INPUT_LENGTH)
    const trimmed = safeRaw.trim()
    const promptDisplay = `${agentName.toLowerCase()}@cyber-hq:${formatPromptPath(currentPath)}$ ${safeRaw}`

    setHistoryIndex(-1)
    draftInputRef.current = ''
    setInputVal('')

    if (!trimmed) {
      setTerminalLogs((prev) => [...prev, { type: 'prompt', text: promptDisplay }].slice(-MAX_TERMINAL_LOGS))
      return
    }

    setCommandHistory((prev) => [...prev, trimmed].slice(-MAX_COMMAND_HISTORY))

    const parts = trimmed.split(' ')
    const cmd = parts[0].toLowerCase()
    const args = parts.slice(1).join(' ').trim()

    let responses = []
    let isValidCommand = true
    const newlyCompletedQuests = []

    const markQuestDone = (missionId) => {
      if (!missionId) return
      const alreadyDone =
        completedTerminalMissions?.includes(missionId) ||
        newlyCompletedQuests.some((m) => m.id === missionId)
      completeTerminalMission?.(missionId)
      if (!alreadyDone) {
        const mission = TERMINAL_MISSIONS.find((m) => m.id === missionId)
        if (mission) {
          newlyCompletedQuests.push(mission)
          addXp(15)
        }
      }
    }

    switch (cmd) {
      case 'help':
        responses = [
          { type: 'header', text: 'AVAILABLE COMMANDS:' },
          { type: 'response', text: '  ls [folder]        List files & folders (click any result to open!)' },
          { type: 'response', text: '  cd <folder>        Move into a folder (e.g. cd hq_notes, cd ..)' },
          { type: 'response', text: '  cat <file>         Read a text file (e.g. cat welcome.txt)' },
          { type: 'response', text: '  pwd                Print the full path of your current folder' },
          { type: 'response', text: '  tree [folder]      Draw a branching map of folders & files' },
          { type: 'response', text: '  find <name>        Hunt for files or folders by name across HQ' },
          { type: 'response', text: '  grep <word> [path] Search inside logs or files for a keyword' },
          { type: 'response', text: '  scan / ping        Run a security radar sweep or server heartbeat test' },
          { type: 'response', text: '  say <message>      Make the computer speak out loud!' },
          { type: 'response', text: '  decrypt <text>     Decode a ROT-13 or reversed secret code' },
          { type: 'response', text: '  morse <text|.- ->  Encode text to Morse or decode dots & dashes' },
          { type: 'response', text: '  binary <text|01s>  Convert between text, 8-bit binary, and hex' },
          { type: 'response', text: '  base64 <text>      Encode and decode Base64 web codes' },
          { type: 'response', text: '  atbash <text>      Mirror alphabet cipher (A<->Z, B<->Y)' },
          { type: 'response', text: '  hash <text>        Compute a Digital Fingerprint Hash' },
          { type: 'response', text: '  firewall [on/off]  Check or toggle home defense shields' },
          { type: 'response', text: '  matrix             Launch falling digital code rain' },
          { type: 'response', text: '  coffee             Brew a surprise cup of coffee for Mission Control!' },
          { type: 'response', text: '  whoami / hq        View Agent dossier or jump to Agent HQ' },
          { type: 'response', text: '  theme <name>       Change colors (matrix, cyber, amber, blue)' },
          { type: 'response', text: '  clear / history    Clear screen or view past commands' },
        ]
        break

      case 'ls':
      case 'dir': {
        const result = listFiles(INITIAL_FILE_SYSTEM, currentPath, args)
        if (!result.success) {
          responses = [{ type: 'error', text: result.error }]
        } else if (result.entries.length === 0) {
          responses = [{ type: 'dim', text: '(folder is empty)' }]
        } else {
          markQuestDone('explore')
          responses = [
            { type: 'dim', text: `Folder: ${formatPromptPath(result.path)} (click any item to open it)` },
            { type: 'badgeList', entries: result.entries, basePath: args },
          ]
        }
        break
      }

      case 'cd': {
        const result = changeDirectory(INITIAL_FILE_SYSTEM, currentPath, args)
        if (!result.success) {
          responses = [{ type: 'error', text: result.error }]
        } else {
          setCurrentPath(result.newPath)
          if (result.newPath.includes('hq_notes')) {
            markQuestDone('hq_notes')
          }
          responses = [{ type: 'dim', text: `Moved to ${formatPromptPath(result.newPath)}` }]
        }
        break
      }

      case 'cat': {
        const result = readFile(INITIAL_FILE_SYSTEM, currentPath, args)
        if (!result.success) {
          responses = [{ type: 'error', text: result.error }]
        } else {
          markQuestDone('explore')
          if (result.path.includes('hq_notes')) {
            markQuestDone('hq_notes')
          }
          responses = [
            { type: 'info', text: `--- ${args} ---` },
            { type: 'fileContent', text: result.content },
          ]
        }
        break
      }

      case 'pwd': {
        markQuestDone('where_am_i')
        responses = [
          { type: 'success', text: currentPath },
          { type: 'dim', text: `Prompt shortcut: ${formatPromptPath(currentPath)}` },
        ]
        break
      }

      case 'tree': {
        const result = buildDirectoryTree(INITIAL_FILE_SYSTEM, currentPath, args)
        if (!result.success) {
          responses = [{ type: 'error', text: result.error }]
        } else {
          markQuestDone('map_folders')
          playSuccess?.()
          responses = [
            { type: 'header', text: '🌳 FILE SYSTEM MAP:' },
            { type: 'fileContent', text: result.lines.join('\n') },
            { type: 'dim', text: `${result.dirCount} folders, ${result.fileCount} files` },
          ]
        }
        break
      }

      case 'find': {
        const findParts = args.split(/\s+/).filter(Boolean)
        const query = findParts[0] || ''
        const targetDir = findParts[1] || ''
        const result = findFilesByName(INITIAL_FILE_SYSTEM, currentPath, query, targetDir)
        if (!result.success) {
          responses = [{ type: 'error', text: result.error }]
        } else if (result.matches.length === 0) {
          responses = [
            { type: 'warning', text: `No files or folders matched "${result.query}" in ${formatPromptPath(result.searchRoot)}.` },
            { type: 'dim', text: 'Tip: Try "find blueprint" or "find log"!' },
          ]
        } else {
          markQuestDone('find_hidden')
          playSuccess?.()
          addXp(10)
          responses = [
            {
              type: 'header',
              text: `🔎 FOUND ${result.matches.length} MATCH${result.matches.length === 1 ? '' : 'ES'} FOR "${result.query}" (click to open):`,
            },
            {
              type: 'badgeList',
              entries: result.matches.map((m) => ({
                name: m.displayPath,
                type: m.type,
                directPath: m.displayPath,
              })),
              basePath: '',
            },
            { type: 'award', text: '⭐ +10 XP earned for tracking down files!' },
          ]
        }
        break
      }

      case 'grep': {
        const grepParts = args.split(/\s+/).filter(Boolean)
        const query = grepParts[0] || ''
        const targetPath = grepParts.slice(1).join(' ')
        const result = grepFiles(INITIAL_FILE_SYSTEM, currentPath, query, targetPath)
        if (!result.success) {
          responses = [{ type: 'error', text: result.error }]
        } else if (result.matches.length === 0) {
          responses = [
            { type: 'warning', text: `No lines matching "${result.query}" found in ${formatPromptPath(result.target)}.` },
            { type: 'dim', text: 'Tip: Try "grep ALERT logs/firewall.log"!' },
          ]
        } else {
          markQuestDone('grep_intruder')
          playSuccess?.()
          addXp(15)
          responses = [
            {
              type: 'header',
              text: `🔍 GREP MATCHES FOR "${result.query}" (${result.matches.length} found):`,
            },
            ...result.matches.map((m) => ({
              type: m.line.includes('ALERT') ? 'warning' : 'success',
              text: `  ${m.displayPath}:${m.lineNumber}  ${m.line}`,
            })),
            { type: 'award', text: '⭐ +15 XP earned for log detective work!' },
          ]
        }
        break
      }

      case 'scan': {
        if (isScanning) {
          responses = [{ type: 'warning', text: '⏳ A network scan is already running — wait a moment for it to finish!' }]
          break
        }
        playRadarSweep?.()
        setIsScanning(true)
        const scanWasDone = completedTerminalMissions?.includes('scan')
        completeTerminalMission?.('scan')
        unlockBadge?.('first_contact')

        setTerminalLogs((prev) =>
          [
            ...prev,
            { type: 'prompt', text: promptDisplay },
            { type: 'info', text: '📡 Starting network security scan on 192.168.1.0/24...' },
            { type: 'warning', text: '⏳ [████░░░░░░░░] 35% Checking gateway & open ports...' },
          ].slice(-MAX_TERMINAL_LOGS)
        )

        const t1 = setTimeout(() => {
          setTerminalLogs((prev) =>
            [
              ...prev,
              { type: 'warning', text: '⏳ [████████░░░░] 70% Inspecting firewall shields...' },
            ].slice(-MAX_TERMINAL_LOGS)
          )
        }, 350)

        const t2 = setTimeout(() => {
          playSuccess?.()
          addXp(scanWasDone ? 25 : 40)
          setIsScanning(false)
          const scanQuest = !scanWasDone ? TERMINAL_MISSIONS.find((m) => m.id === 'scan') : null
          setTerminalLogs((prev) =>
            [
              ...prev,
              { type: 'success', text: '✅ [████████████] 100% SCAN COMPLETE!' },
              { type: 'success', text: '  ✔ Port 443 (HTTPS) : Secured with encryption' },
              { type: 'success', text: '  ✔ Port 22  (SSH)   : Shielded' },
              { type: 'success', text: `  ✔ Firewall Shields : ${firewallActive ? 'ARMED & ONLINE' : 'DISARMED'}` },
              { type: 'award', text: '⭐ +25 XP earned for scanning the network!' },
              ...(scanQuest
                ? [
                    {
                      type: 'questComplete',
                      text: `🏆 QUEST COMPLETE: ${scanQuest.title} (+15 XP bonus!)`,
                    },
                  ]
                : []),
            ].slice(-MAX_TERMINAL_LOGS)
          )
        }, 850)
        scanTimersRef.current.push(t1, t2)
        return
      }

      case 'say':
      case 'speak':
        if (!args) {
          responses = [{ type: 'error', text: `Try typing a message after say — example: say hello agent ${agentName.toLowerCase()}` }]
        } else {
          unlockBadge?.('robot_voice')
          markQuestDone('voice')
          speak?.(args)
          responses = [{ type: 'speech', text: `🤖 Robot says: "${args}"` }]
        }
        break

      case 'matrix':
        unlockBadge?.('matrix_coder')
        markQuestDone('easter_egg')
        setIsMatrixActive((prev) => !prev)
        responses = [
          {
            type: 'info',
            text: isMatrixActive
              ? 'Exited Matrix code stream.'
              : '⚡ Launching Matrix digital rain! Press Esc or click Exit to return.',
          },
        ]
        break

      case 'theme': {
        const chosen = args.toLowerCase()
        if (!chosen) {
          responses = [
            { type: 'info', text: `Current theme: ${themeName}` },
            { type: 'response', text: 'Choose one: theme matrix | theme cyber | theme amber | theme blue' },
          ]
        } else {
          const targetTheme =
            chosen === 'green'
              ? 'matrix'
              : chosen === 'pink' || chosen === 'cyan'
              ? 'cyber'
              : chosen === 'orange'
              ? 'amber'
              : chosen

          if (Object.hasOwn(THEMES, targetTheme)) {
            setThemeName(targetTheme)
            playSuccess?.()
            markQuestDone('style_terminal')
            responses = [{ type: 'success', text: `🎨 Theme changed to "${targetTheme}" (${THEMES[targetTheme].label}).` }]
          } else {
            responses = [{ type: 'error', text: `Unknown theme "${args}". Try: matrix, cyber, amber, or blue.` }]
          }
        }
        break
      }

      case 'firewall':
      case 'shield': {
        const option = args.toLowerCase()
        markQuestDone('shield_check')
        if (option === 'on' || option === 'enable') {
          setFirewallActive(true)
          playLaserZap?.()
          responses = [{ type: 'success', text: '🛡️ Firewall shields ARMED & ACTIVE!' }]
        } else if (option === 'off' || option === 'disable') {
          setFirewallActive(false)
          playAlarm?.()
          responses = [{ type: 'warning', text: '🚨 Firewall shields DISARMED. Type "firewall on" to re-arm.' }]
        } else {
          responses = [
            {
              type: firewallActive ? 'success' : 'warning',
              text: `🛡️ Firewall status: ${firewallActive ? 'ARMED' : 'OFF'}. Try "firewall on" or "firewall off".`,
            },
          ]
        }
        break
      }

      case 'decrypt':
      case 'decode':
        if (!args) {
          responses = [
            { type: 'error', text: 'Please include scrambled text to decode.' },
            { type: 'dim', text: 'Example: decrypt synt{plore_pber}' },
          ]
        } else {
          const rot13Result = decodeRot13(args)
          const reversedResult = reverseString(args)
          playSuccess?.()
          addXp(15)
          unlockBadge?.('codebreaker')
          markQuestDone('decrypt')
          responses = [
            { type: 'header', text: '🔓 CIPHER DECODER RESULT:' },
            { type: 'response', text: `  Input    : "${args}"` },
            { type: 'success', text: `  ROT-13   : "${rot13Result}"` },
            { type: 'success', text: `  Reversed : "${reversedResult}"` },
            { type: 'award', text: '⭐ +15 XP earned for decoding!' },
          ]
        }
        break

      case 'morse':
        if (!args) {
          responses = [
            { type: 'error', text: 'Please include text or Morse dots/dashes.' },
            { type: 'dim', text: 'Examples: morse HELLO AGENT   |   morse ... --- ...' },
          ]
        } else {
          const looksLikeMorse = /^[.\-/\s]+$/.test(args)
          const output = looksLikeMorse ? morseToText(args) : textToMorse(args)
          playSuccess?.()
          addXp(10)
          markQuestDone('morse_radio')
          responses = [
            { type: 'header', text: '📡 MORSE CODE TELEGRAPH:' },
            { type: 'response', text: `  Input  : "${args}"` },
            { type: 'success', text: `  ${looksLikeMorse ? 'Decoded' : 'Morse  '} : "${output}"` },
            { type: 'award', text: '⭐ +10 XP earned!' },
          ]
        }
        break

      case 'binary':
        if (!args) {
          responses = [
            { type: 'error', text: 'Please include text or 8-bit binary bytes.' },
            { type: 'dim', text: 'Examples: binary CYBER   |   binary 01001000 01001001' },
          ]
        } else {
          const looksLikeBinary = /^[01\s]+$/.test(args)
          playSuccess?.()
          addXp(10)
          markQuestDone('binary_decode')
          if (looksLikeBinary) {
            const decoded = binaryToText(args)
            responses = [
              { type: 'header', text: '🔢 BINARY BIT DECODER:' },
              { type: 'response', text: `  Binary : ${args}` },
              { type: 'success', text: `  Text   : "${decoded || '(invalid 8-bit binary)'}"` },
              { type: 'award', text: '⭐ +10 XP earned!' },
            ]
          } else {
            responses = [
              { type: 'header', text: '🔢 BINARY & HEX ENCODER:' },
              { type: 'response', text: `  Text   : "${args}"` },
              { type: 'success', text: `  Binary : ${textToBinary(args)}` },
              { type: 'success', text: `  Hex    : ${textToHex(args)}` },
              { type: 'award', text: '⭐ +10 XP earned!' },
            ]
          }
        }
        break

      case 'base64':
        if (!args) {
          responses = [
            { type: 'error', text: 'Please include text or a Base64 string.' },
            { type: 'dim', text: 'Examples: base64 HELLO AGENT   |   base64 SEVMTE8gQUdFTlQ=' },
          ]
        } else {
          const encoded = base64Encode(args)
          const decoded = base64Decode(args)
          const isPrintableDecoded = decoded && /^[\x20-\x7E]+$/.test(decoded)
          playSuccess?.()
          addXp(10)
          markQuestDone('base64_vault')
          responses = [
            { type: 'header', text: '🧬 BASE64 ENCODING VAULT:' },
            { type: 'response', text: `  Input   : "${args}"` },
            { type: 'success', text: `  Encoded : ${encoded}` },
            ...(isPrintableDecoded
              ? [{ type: 'success', text: `  Decoded : "${decoded}"` }]
              : []),
            { type: 'award', text: '⭐ +10 XP earned!' },
          ]
        }
        break

      case 'atbash':
        if (!args) {
          responses = [
            { type: 'error', text: 'Please include text to mirror with Atbash (A<->Z).' },
            { type: 'dim', text: 'Example: atbash CYBER' },
          ]
        } else {
          const mirrored = atbashTransform(args)
          playSuccess?.()
          addXp(10)
          markQuestDone('mirror_cipher')
          responses = [
            { type: 'header', text: '🪞 ATBASH MIRROR CIPHER (A↔Z):' },
            { type: 'response', text: `  Input  : "${args}"` },
            { type: 'success', text: `  Output : "${mirrored}"` },
            { type: 'award', text: '⭐ +10 XP earned!' },
          ]
        }
        break

      case 'hash':
        if (!args) {
          responses = [
            { type: 'error', text: 'Please include text to compute its Digital Fingerprint.' },
            { type: 'dim', text: `Example: hash Agent ${agentName}` },
          ]
        } else {
          const digest = computeCyberHash(args)
          playRadarSweep?.()
          addXp(10)
          markQuestDone('hash_avalanche')
          responses = [
            { type: 'header', text: '🧬 DIGITAL FINGERPRINT (HASH):' },
            { type: 'response', text: `  Input       : "${args}"` },
            { type: 'success', text: `  Fingerprint : ${digest}` },
            { type: 'dim', text: '  Tip: Change just 1 letter and run hash again to see the Avalanche Effect!' },
            { type: 'award', text: '⭐ +10 XP earned!' },
          ]
        }
        break

      case 'whoami':
        markQuestDone('check_dossier')
        responses = [
          { type: 'header', text: `OPERATIVE: Agent ${agentName}` },
          { type: 'response', text: `  Rank   : Level ${rank?.level || 1} — ${rank?.title || 'Cadet Operative'} ${rank?.badge || '🔰'}` },
          { type: 'response', text: `  XP     : ${xp} XP` },
          { type: 'response', text: `  Badges : ${unlockedBadges?.length || 0} unlocked` },
          { type: 'response', text: `  Folder : ${formatPromptPath(currentPath)}` },
        ]
        break

      case 'coffee':
        playSuccess?.()
        addXp(10)
        unlockBadge?.('coffee_patron')
        markQuestDone('easter_egg')
        responses = [
          { type: 'coffeeArt', text: '     ( (   ) )' },
          { type: 'coffeeArt', text: '    .---------.' },
          { type: 'coffeeArt', text: '    |  CYBER  |\\' },
          { type: 'coffeeArt', text: '    | COFFEE  | )' },
          { type: 'coffeeArt', text: "    '---------'/" },
          { type: 'success', text: '☕ Fresh steaming cyber coffee brewed for Mission Control! Extra smile included :)' },
          { type: 'award', text: '⭐ +10 XP earned!' },
        ]
        break

      case 'clear':
      case 'cls':
        unlockBadge?.('first_contact')
        setTerminalLogs([])
        return

      case 'ping':
        playRadarSweep?.()
        addXp(25)
        markQuestDone('ping_server')
        responses = [
          { type: 'success', text: '64 bytes from 127.0.0.1: time=0.03 ms — Server is healthy!' },
          { type: 'award', text: '⭐ +25 XP earned!' },
        ]
        break

      case 'fanfare':
      case 'win':
        playFanfare?.()
        responses = [{ type: 'success', text: '🎺 Fanfare played!' }]
        break

      case 'fullscreen':
      case 'max':
      case 'maximize':
        setIsFullscreen((prev) => !prev)
        responses = [{ type: 'info', text: 'Toggled fullscreen terminal view.' }]
        break

      case 'exit':
      case 'quit':
        if (isFullscreen) {
          setIsFullscreen(false)
          responses = [{ type: 'info', text: 'Returned to standard view.' }]
        } else {
          responses = [{ type: 'dim', text: 'Use the tabs at the top anytime to switch stations.' }]
        }
        break

      case 'history': {
        markQuestDone('command_trail')
        const fullHistory = [...commandHistory, trimmed].slice(-50)
        responses = [
          { type: 'header', text: 'RECENT COMMANDS:' },
          ...fullHistory.map((h, i) => ({
            type: 'response',
            text: `  ${i + 1}. ${h}`,
          })),
        ]
        break
      }

      case 'hq':
      case 'agenthq':
      case 'badges':
        navigateToStation('badges')
        return

      default:
        isValidCommand = false
        responses = [
          {
            type: 'error',
            text: `Command "${cmd}" not recognized. Type 'help' to see available commands!`,
          },
        ]
        break
    }

    if (isValidCommand) {
      unlockBadge?.('first_contact')
    }

    const questLogs = newlyCompletedQuests.map((mission) => ({
      type: 'questComplete',
      text: `🏆 QUEST COMPLETE: ${mission.title} (+15 XP bonus!)`,
    }))

    setTerminalLogs((prev) =>
      [
        ...prev,
        { type: 'prompt', text: promptDisplay },
        ...responses,
        ...questLogs,
      ].slice(-MAX_TERMINAL_LOGS)
    )
  }

  const completedCount = TERMINAL_MISSIONS.filter((m) => completedTerminalMissions?.includes(m.id)).length
  const visibleMissions =
    questCategory === 'all'
      ? TERMINAL_MISSIONS
      : TERMINAL_MISSIONS.filter((m) => m.category === questCategory)
  const missionProgressPct = Math.round((completedCount / TERMINAL_MISSIONS.length) * 100)

  const terminalConsole = (
    <div
      onClick={focusInput}
      style={isFullscreen && viewportStyle ? viewportStyle : undefined}
      className={
        isFullscreen
          ? `fixed inset-0 z-[100] flex flex-col w-full h-[100dvh] ${theme.bg} ${theme.text} font-mono overflow-hidden`
          : `${showMissionList ? 'lg:col-span-8' : 'w-full'} rounded-2xl border ${theme.border} ${theme.bg} overflow-hidden font-mono flex flex-col h-[56dvh] min-h-[440px] max-h-[640px] cursor-text shadow-xl`
      }
    >
      {/* Terminal Window Title Bar */}
      <div
        className={`flex items-center justify-between gap-2 ${
          isFullscreen
            ? 'safe-x pt-[max(0.625rem,env(safe-area-inset-top,0px))] pb-2.5'
            : 'px-4 py-2'
        } ${theme.titleBg} border-b ${theme.titleBorder} select-none shrink-0`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-3 h-3 rounded-full bg-red-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 shrink-0" />
          <span className={`ml-1.5 text-xs sm:text-sm font-bold truncate ${theme.textBright}`}>
            {agentName.toLowerCase()}@cyber-hq:{formatPromptPath(currentPath)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setTerminalLogs([])
            }}
            className="tactile-key px-3 py-1.5 min-h-[42px] rounded-xl bg-black/40 hover:bg-black/70 border border-slate-700/60 text-slate-300 hover:text-white text-xs font-bold cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggleFullscreen()
            }}
            className={`tactile-key flex items-center gap-1.5 px-3.5 py-1.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold cursor-pointer border ${
              isFullscreen
                ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.35)]'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4 shrink-0" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Expand</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Scrollable Output Body */}
      <div
        ref={terminalBodyRef}
        className={`p-4 sm:p-5 ${theme.text} space-y-1.5 flex-1 overflow-y-auto touch-scroll text-sm sm:text-base leading-relaxed select-text`}
      >
        {terminalLogs.map((item, idx) => {
          if (item.type === 'prompt') {
            return (
              <div key={idx} className={`${theme.textBright} font-bold pt-1`}>
                {item.text}
              </div>
            )
          }
          if (item.type === 'header') {
            return (
              <div key={idx} className={`${theme.textBright} font-bold`}>
                {item.text}
              </div>
            )
          }
          if (item.type === 'error') {
            return (
              <div key={idx} className="text-red-400 font-semibold">
                {item.text}
              </div>
            )
          }
          if (item.type === 'warning') {
            return (
              <div key={idx} className="text-amber-300">
                {item.text}
              </div>
            )
          }
          if (item.type === 'speech') {
            return (
              <div key={idx} className="text-pink-300 font-semibold">
                {item.text}
              </div>
            )
          }
          if (item.type === 'success') {
            return (
              <div key={idx} className="text-emerald-300 font-semibold">
                {item.text}
              </div>
            )
          }
          if (item.type === 'award') {
            return (
              <div key={idx} className="text-amber-300 font-bold">
                {item.text}
              </div>
            )
          }
          if (item.type === 'questComplete') {
            return (
              <div
                key={idx}
                className="inline-block my-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 font-bold text-xs sm:text-sm"
              >
                {item.text}
              </div>
            )
          }
          if (item.type === 'coffeeArt') {
            return (
              <pre key={idx} className="text-amber-400 font-bold leading-tight m-0">
                {item.text}
              </pre>
            )
          }
          if (item.type === 'fileContent') {
            return (
              <div
                key={idx}
                className="bg-black/45 border border-slate-700/60 rounded-xl p-3.5 my-1 text-slate-100 whitespace-pre-wrap leading-relaxed"
              >
                {item.text}
              </div>
            )
          }
          if (item.type === 'badgeList') {
            return (
              <div key={idx} className="flex flex-wrap gap-2 py-1.5">
                {item.entries.map((entry, eIdx) => {
                  const targetPath =
                    entry.directPath ||
                    (item.basePath ? `${item.basePath}/${entry.name}` : entry.name)
                  return (
                    <button
                      key={eIdx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (entry.type === 'dir') {
                          submitCommand(`cd ${targetPath}`)
                        } else {
                          submitCommand(`cat ${targetPath}`)
                        }
                      }}
                      className={`tactile-key px-3.5 py-2 min-h-[44px] rounded-xl bg-black/55 hover:bg-white/10 border ${theme.border} text-xs sm:text-sm font-mono font-bold text-slate-100 cursor-pointer flex items-center`}
                      title={entry.type === 'dir' ? `Open folder ${entry.name}` : `Read file ${entry.name}`}
                    >
                      {entry.type === 'dir' ? `📁 ${entry.name}${entry.name.endsWith('/') ? '' : '/'}` : `📄 ${entry.name}`}
                    </button>
                  )
                })}
              </div>
            )
          }
          if (item.type === 'dim') {
            return (
              <div key={idx} className={`${theme.textDim} text-xs sm:text-sm`}>
                {item.text}
              </div>
            )
          }
          return (
            <div key={idx} className={theme.text}>
              {item.text}
            </div>
          )
        })}

        {/* Live Input Prompt (16px minimum prevents iPad Safari auto-zoom) */}
        <div className="pt-2 flex items-center gap-1.5 text-base">
          <span className={`${theme.promptUser} font-bold shrink-0`}>{agentName.toLowerCase()}@cyber-hq</span>
          <span className={theme.promptHost}>:</span>
          <span className={`${theme.promptPath} font-semibold shrink-0`}>
            {formatPromptPath(currentPath)}
          </span>
          <span className={`${theme.promptSymbol} mr-1`}>$</span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_INPUT_LENGTH}
            className="flex-1 min-w-0 bg-transparent border-none outline-none font-mono text-base text-slate-100 p-0 focus:ring-0"
            style={{ caretColor: theme.inputCaret }}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            enterKeyHint="send"
            placeholder="Type a command (try 'help' or 'ls')..."
          />
        </div>
      </div>

      {/* iPad Tactile Command & Special Keys Bar (Tab, History Arrows, Ctrl+C + Scrollable Quick Commands) */}
      {showTactileKeypad && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`border-t ${theme.border} bg-black/80 px-3 pt-2.5 ${isFullscreen ? 'safe-bottom safe-x' : 'pb-2.5'} space-y-2 select-none shrink-0`}
        >
          {/* Row 1: Scrollable Quick Commands */}
          <div className="flex items-center gap-1.5 overflow-x-auto touch-scroll no-scrollbar pb-0.5">
            {[
              { label: 'ls', cmd: 'ls' },
              { label: 'pwd', cmd: 'pwd' },
              { label: 'tree', cmd: 'tree' },
              { label: 'cat welcome.txt', cmd: 'cat welcome.txt' },
              { label: 'cd hq_notes', cmd: 'cd hq_notes' },
              { label: 'cd logs', cmd: 'cd logs' },
              { label: 'scan', cmd: 'scan' },
              { label: 'ping', cmd: 'ping' },
              { label: 'firewall', cmd: 'firewall' },
              { label: 'say Hi!', cmd: `say Hello Agent ${agentName}!` },
              { label: '☕ coffee', cmd: 'coffee' },
              { label: 'matrix', cmd: 'matrix' },
              { label: 'whoami', cmd: 'whoami' },
              { label: 'history', cmd: 'history' },
              { label: 'help', cmd: 'help' },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => submitCommand(btn.cmd)}
                className="tactile-key px-3.5 py-2 min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-mono text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Row 2: iPad Special Keys (onPointerDown preventDefault preserves iPad software keyboard focus!) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                playKeyClick?.()
                handleTabCompletion()
              }}
              className="tactile-key px-3.5 min-h-[44px] rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-200 font-mono text-xs font-bold cursor-pointer shrink-0"
              title="Auto-complete command or file name"
            >
              Tab ↹
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={stepHistoryUp}
              aria-label="Previous command"
              title="Previous command"
              className="tactile-key w-11 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={stepHistoryDown}
              aria-label="Next command"
              title="Next command"
              className="tactile-key w-11 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => submitCommand('cd ..')}
              className="tactile-key px-3 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs font-bold cursor-pointer shrink-0"
            >
              cd ..
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={handleCancelLine}
              className="tactile-key px-3 min-h-[44px] rounded-xl bg-slate-900 hover:bg-red-950/50 border border-slate-700 text-slate-300 font-mono text-xs font-bold cursor-pointer shrink-0"
            >
              Ctrl+C
            </button>

            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                if (inputVal.trim()) submitCommand(inputVal)
                else submitCommand('help')
              }}
              className="tactile-key ml-auto px-4 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <CornerDownLeft className="w-4 h-4" />
              <span>Run</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-5">
      {isMatrixActive && <MatrixRain onClose={() => setIsMatrixActive(false)} />}

      {/* Header Bar (hidden in fullscreen) */}
      {!isFullscreen && (
        <>
          <div className="rounded-2xl border border-emerald-500/30 bg-[#0a1712]/95 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 shrink-0">
                <TerminalIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                    Terminal Quest
                  </h2>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                    {completedCount} / {TERMINAL_MISSIONS.length} Missions Done
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Practice real computer commands, explore secret folders, and unlock hidden badges!
                </p>
              </div>
            </div>

            {/* Clean Toolbar (44px+ Touch Targets) */}
            <div className="flex flex-wrap items-center gap-2 select-none">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
                {Object.keys(THEMES).map((tKey) => (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => {
                      setThemeName(tKey)
                      playKeyClick?.()
                    }}
                    className={`tactile-key px-3 py-2 min-h-[38px] rounded-lg capitalize cursor-pointer transition-colors ${
                      themeName === tKey
                        ? 'bg-slate-800 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tKey}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  playKeyClick?.()
                  setKeypadOverride(!showTactileKeypad)
                }}
                className={`tactile-key flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold border cursor-pointer ${
                  showTactileKeypad
                    ? 'bg-purple-500/20 border-purple-400/50 text-purple-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <Keyboard className="w-4 h-4" />
                <span>Quick Keys</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playKeyClick?.()
                  setShowMissionList((p) => !p)
                }}
                className={`tactile-key flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold border cursor-pointer ${
                  showMissionList
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                <span>Missions</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="tactile-key flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
                title="Expand terminal to fullscreen"
              >
                <Maximize2 className="w-4 h-4 text-emerald-400" />
                <span>Fullscreen</span>
              </button>
            </div>
          </div>

          <MissionGuide
            accent="emerald"
            lessonId="terminal"
            title="How to Use Terminal Quest"
            steps={[
              'Tap inside the terminal box and type "help" to discover all the commands you can run!',
              'Stuck on a Terminal Mission? Tap "Clue" for hints first — and if you still can\'t figure it out, you can reveal the answer!',
              'Pro tip: Tap "Tab ↹" to auto-finish commands and filenames, or tap any folder/file badge to open it!',
            ]}
          />
        </>
      )}

      {/* Main Terminal + Guided Missions Grid */}
      <div className={isFullscreen ? '' : `grid grid-cols-1 ${showMissionList ? 'lg:grid-cols-12' : ''} gap-4 lg:gap-5`}>
        {/* Terminal Console Window (Portaled to document.body in fullscreen so fixed positioning is always relative to the viewport) */}
        {isFullscreen && typeof document !== 'undefined'
          ? createPortal(terminalConsole, document.body)
          : terminalConsole}

        {/* Guided Mission Checklist Sidebar */}
        {!isFullscreen && showMissionList && (
          <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0d1322]/95 p-4 sm:p-5 flex flex-col gap-3 lg:max-h-[640px]">
            <div className="space-y-2.5 pb-2.5 border-b border-slate-800 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-cyber font-bold text-base text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Terminal Missions</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Solve each quest yourself — tap &quot;Clue&quot; if you get stuck!
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30 shrink-0">
                  {completedCount}/{TERMINAL_MISSIONS.length}
                </span>
              </div>

              {/* Overall Quest Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${missionProgressPct}%` }}
                />
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {TERMINAL_MISSION_CATEGORIES.map((cat) => {
                  const catMissions =
                    cat.id === 'all'
                      ? TERMINAL_MISSIONS
                      : TERMINAL_MISSIONS.filter((m) => m.category === cat.id)
                  const catDone = catMissions.filter((m) =>
                    completedTerminalMissions?.includes(m.id)
                  ).length
                  const active = questCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setQuestCategory(cat.id)
                      }}
                      className={`tactile-key px-2.5 py-1.5 min-h-[34px] rounded-lg font-mono text-[11px] font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                          : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      {cat.label} <span className="opacity-75">{catDone}/{catMissions.length}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {completedCount === TERMINAL_MISSIONS.length && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/35 px-3 py-2.5 text-xs text-emerald-200 font-semibold shrink-0">
                🎉 Amazing work! You mastered all {TERMINAL_MISSIONS.length} Terminal Quests!
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-2.5 overflow-y-auto touch-scroll pr-0.5 flex-1">
              {visibleMissions.map((mission) => {
                const done = completedTerminalMissions?.includes(mission.id)
                const hintState = getMissionHintState(mission, missionHintStages[mission.id] || 0)

                return (
                  <div
                    key={mission.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      done
                        ? 'border-emerald-500/35 bg-emerald-950/20'
                        : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-bold ${
                              done ? 'text-emerald-200 line-through decoration-emerald-500/60' : 'text-white'
                            }`}
                          >
                            {mission.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">{mission.desc}</div>
                        </div>
                      </div>

                      {done ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold shrink-0">
                          Done
                        </span>
                      ) : hintState.stage === 0 ? (
                        <button
                          type="button"
                          onClick={() => advanceMissionHint(mission)}
                          className="tactile-key px-3 py-2 min-h-[40px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                          title="Get a clue for this mission"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>Clue</span>
                        </button>
                      ) : null}
                    </div>

                    {!done && hintState.stage > 0 && (
                      <div className="mt-2.5 pl-6 space-y-2 animate-fade-in">
                        {hintState.revealedClues.map((clueText, clueIdx) => (
                          <div
                            key={clueIdx}
                            className="rounded-lg border border-amber-500/25 bg-amber-950/20 px-2.5 py-2 text-xs text-amber-100/95 leading-snug"
                          >
                            <span className="font-mono font-bold text-amber-300 mr-1.5">
                              Clue {clueIdx + 1}:
                            </span>
                            <span>{clueText}</span>
                          </div>
                        ))}

                        {hintState.isAnswerRevealed && (
                          <div className="rounded-lg border border-cyan-500/35 bg-cyan-950/25 px-2.5 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0 text-xs font-mono text-slate-300 leading-relaxed">
                              <span className="text-cyan-300 font-bold">Answer: </span>
                              <code className="text-cyan-200 bg-slate-950/90 px-1.5 py-0.5 rounded break-all">
                                {mission.sampleCmd}
                              </code>
                              {mission.altCmd && (
                                <span className="text-slate-400">
                                  {' '}or{' '}
                                  <code className="text-cyan-200 bg-slate-950/90 px-1.5 py-0.5 rounded break-all">
                                    {mission.altCmd}
                                  </code>
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => submitCommand(mission.sampleCmd)}
                              className="tactile-key px-3 py-1.5 min-h-[38px] rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                              title={`Run: ${mission.sampleCmd}`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>Try</span>
                            </button>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {hintState.hasMoreClues && (
                            <button
                              type="button"
                              onClick={() => advanceMissionHint(mission)}
                              className="tactile-key px-3 py-1.5 min-h-[38px] rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Lightbulb className="w-3.5 h-3.5" />
                              <span>
                                Next Clue ({hintState.revealedClues.length + 1}/{hintState.totalClues})
                              </span>
                            </button>
                          )}

                          {hintState.canRevealAnswer && (
                            <button
                              type="button"
                              onClick={() => advanceMissionHint(mission)}
                              className="tactile-key px-3 py-1.5 min-h-[38px] rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>Still stuck? Show Answer</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => resetMissionHint(mission.id)}
                            className="tactile-key ml-auto px-2.5 py-1.5 min-h-[38px] rounded-lg bg-slate-950/60 hover:bg-slate-800 border border-slate-700/70 text-slate-400 hover:text-slate-200 font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            title="Hide clues"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Hide</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
