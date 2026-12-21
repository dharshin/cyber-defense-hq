export const TERMINAL_MISSION_CATEGORIES = [
  { id: 'all', label: 'All Quests' },
  { id: 'basics', label: 'Basics' },
  { id: 'ops', label: 'Ops' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'detective', label: 'Detective' },
]

export const TERMINAL_MISSIONS = [
  // === BASICS ===
  {
    id: 'explore',
    category: 'basics',
    title: 'Explore Your Files',
    desc: 'See what folders and files are in your home folder, or read welcome.txt',
    clues: [
      "Type 'help' in the terminal to see your commands. Look for a 2-letter command that lists folders and files.",
      "Shorten the word 'LiSt' to 2 letters (starts with 'l') — or use the 3-letter pet-named command to read welcome.txt!",
    ],
    sampleCmd: 'ls',
    altCmd: 'cat welcome.txt',
  },
  {
    id: 'hq_notes',
    category: 'basics',
    title: 'Find the Secret HQ Note',
    desc: 'Open the secret HQ notes folder and read a note inside',
    clues: [
      "List your files first to find the hq_notes folder, then check 'help' for the 2-letter command that moves into a folder.",
      "'Change Directory' uses 2 letters starting with 'c', followed by a space and hq_notes (or read a file inside it directly!).",
    ],
    sampleCmd: 'cat ~/hq_notes/best_helper.txt',
    altCmd: 'cd ~/hq_notes',
  },
  {
    id: 'where_am_i',
    category: 'basics',
    title: 'Check Your Exact Location',
    desc: 'Ask the terminal to print the full path of your current folder',
    clues: [
      "Check 'tools/detective.info' or type 'help' to find the 3-letter shortcut for 'Print Working Directory'.",
      "Take the first letter of Print, Working, and Directory (3 letters, starts with 'p')!",
    ],
    sampleCmd: 'pwd',
  },
  {
    id: 'map_folders',
    category: 'basics',
    title: 'Map the File System',
    desc: 'Draw a branching diagram showing every folder and file in HQ',
    clues: [
      "Read 'tools/detective.info' or type 'help' to find the 4-letter nature-named command that draws folder branches.",
      "What tall plant has a trunk and branches? Type that 4-letter word (starts with 't')!",
    ],
    sampleCmd: 'tree',
    altCmd: 'tree ~',
  },
  {
    id: 'check_dossier',
    category: 'basics',
    title: 'Check Your Agent Dossier',
    desc: 'View your operative profile, current rank, XP, and active folder',
    clues: [
      "Type 'help' and look for a 6-letter command that asks a question about your identity.",
      "Squish the three words 'Who Am I' together into one lowercase command!",
    ],
    sampleCmd: 'whoami',
  },

  // === OPS & DEFENSE ===
  {
    id: 'scan',
    category: 'ops',
    title: 'Check Home Network',
    desc: 'Sweep the home server for security bugs and open ports',
    clues: [
      "Check the 'tools' folder (read scanner.info!) or type 'help' to find the radar sweep command.",
      "It's a 4-letter word starting with 's' — like what a radar or barcode reader does!",
    ],
    sampleCmd: 'scan',
  },
  {
    id: 'ping_server',
    category: 'ops',
    title: 'Test Server Heartbeat',
    desc: 'Send a quick network echo pulse to check if the home server is healthy',
    clues: [
      "Think of the sonar sound a submarine makes — or the first word in '___ Pong'!",
      "Type the 4-letter network health command starting with 'p' to check server latency.",
    ],
    sampleCmd: 'ping',
  },
  {
    id: 'shield_check',
    category: 'ops',
    title: 'Inspect Defense Shields',
    desc: "Check HQ's protective network barrier status or toggle it on and off",
    clues: [
      "Type 'help' to spot the 8-letter security wall that blocks malicious network traffic.",
      "Combine 'fire' + 'wall' into one word (you can also add 'on' after it to arm the shields)!",
    ],
    sampleCmd: 'firewall on',
    altCmd: 'firewall',
  },
  {
    id: 'style_terminal',
    category: 'ops',
    title: 'Customize Console Colors',
    desc: 'Switch your terminal to a brand-new neon color palette (cyber, amber, or blue)',
    clues: [
      "Type 'help' and look for the 5-letter command that changes your console's color scheme.",
      "Type the 5-letter word starting with 'th...', a space, and a color name like cyber, amber, or blue!",
    ],
    sampleCmd: 'theme cyber',
    altCmd: 'theme amber',
  },
  {
    id: 'command_trail',
    category: 'ops',
    title: 'Review Your Command Trail',
    desc: 'Display a numbered list of every command you have run in this session',
    clues: [
      "Type 'help' and look for a 7-letter command that remembers the commands you typed earlier.",
      "It's the same word as the school subject about the past (7 letters, starts with 'h')!",
    ],
    sampleCmd: 'history',
  },

  // === CRYPTO LAB ===
  {
    id: 'decrypt',
    category: 'crypto',
    title: 'Crack a Secret Code',
    desc: 'Unscramble this ROT-13 message: synt{plore_pber}',
    clues: [
      "Look inside the 'tools' folder (read decoder.info!) or type 'help' to find the cipher-cracking command.",
      "Type the 7-letter command starting with 'dec...' followed by a space and synt{plore_pber}.",
    ],
    sampleCmd: 'decrypt synt{plore_pber}',
  },
  {
    id: 'morse_radio',
    category: 'crypto',
    title: 'Decode the Distress Signal',
    desc: 'Translate this radio dot-dash message into letters: ... --- ...',
    clues: [
      "Read 'tools/crypto_lab.info' or type 'help' to find the 5-letter radio telegraph command.",
      "It's named after Samuel M____ (5 letters, starts with 'm') — follow it with a space and ... --- ...!",
    ],
    sampleCmd: 'morse ... --- ...',
    altCmd: 'morse HELLO',
  },
  {
    id: 'binary_decode',
    category: 'crypto',
    title: 'Translate Robot 1s and 0s',
    desc: 'Turn these two 8-bit computer bytes into text: 01001000 01001001',
    clues: [
      "Read 'tools/crypto_lab.info' or type 'help' to find the 6-letter command for base-2 computer digits.",
      "Type the 6-letter word starting with 'bi...' followed by 01001000 01001001 (or any word you want to encode)!",
    ],
    sampleCmd: 'binary 01001000 01001001',
    altCmd: 'binary CYBER',
  },
  {
    id: 'base64_vault',
    category: 'crypto',
    title: 'Unlock the Web Packet',
    desc: 'Reveal the hidden message inside this encoded web string: U1VQRVIgQUdFTlQ=',
    clues: [
      "Notice the '=' padding at the end? Check 'tools/crypto_lab.info' for the encoding command with a number in its name!",
      "Combine 'base' + '64', then add a space and U1VQRVIgQUdFTlQ=!",
    ],
    sampleCmd: 'base64 U1VQRVIgQUdFTlQ=',
  },
  {
    id: 'mirror_cipher',
    category: 'crypto',
    title: 'Flip the Mirror Code',
    desc: 'Use the ancient A↔Z alphabet mirror to reveal this word: XBYVI',
    clues: [
      "Check 'tools/crypto_lab.info' or type 'help' for the 6-letter mirror cipher that swaps A with Z and B with Y.",
      "Type the 6-letter ancient cipher starting with 'at...' followed by a space and XBYVI!",
    ],
    sampleCmd: 'atbash XBYVI',
  },
  {
    id: 'hash_avalanche',
    category: 'crypto',
    title: 'Create a Digital Fingerprint',
    desc: 'Generate a unique tamper-proof code for any word and test the Avalanche Effect',
    clues: [
      "Read 'vault/checksum.txt' or 'tools/crypto_lab.info' to find the 4-letter Digital Fingerprint command.",
      "Type the 4-letter word starting with 'h' (rhymes with 'flash'), a space, and any word like CYBER!",
    ],
    sampleCmd: 'hash CYBER',
    altCmd: 'hash CYBER!',
  },

  // === DETECTIVE & FUN ===
  {
    id: 'grep_intruder',
    category: 'detective',
    title: 'Hunt the Intruder in Logs',
    desc: 'Search inside logs/firewall.log to find every line marked ALERT',
    clues: [
      "Read 'tools/detective.info' or type 'help' to find the 4-letter search command analysts use to filter log lines.",
      "Type the 4-letter command starting with 'gr...', then ALERT, then logs/firewall.log!",
    ],
    sampleCmd: 'grep ALERT logs/firewall.log',
    altCmd: 'grep ALERT logs',
  },
  {
    id: 'find_hidden',
    category: 'detective',
    title: 'Locate the Missing Blueprint',
    desc: 'Search across every folder to track down a file with blueprint in its name',
    clues: [
      "Read 'tools/detective.info' or type 'help' to spot the 4-letter command that hunts down files by name.",
      "Type the 4-letter word starting with 'fi...' (like in hide-and-seek!), a space, and blueprint!",
    ],
    sampleCmd: 'find blueprint',
  },
  {
    id: 'voice',
    category: 'detective',
    title: 'Make the Robot Talk',
    desc: 'Make the computer talk out loud with your own message',
    clues: [
      "Type 'help' and look for a short 3-letter command that makes the computer talk out loud.",
      "Type a 3-letter word starting with 's' (meaning 'talk'), a space, and whatever message you want!",
    ],
    sampleCmd: 'say hello cyber agent',
  },
  {
    id: 'easter_egg',
    category: 'detective',
    title: 'Discover a Surprise',
    desc: 'Unlock a fun secret for Mission Control or trigger a hidden visual effect!',
    clues: [
      "Read the secret recipe inside hq_notes, or type 'help' to spot a fun drink or falling-code command!",
      "Try HQ's favorite hot morning drink (6 letters, starts with 'c'), or the famous falling green code movie (starts with 'm')!",
    ],
    sampleCmd: 'coffee',
    altCmd: 'matrix',
  },
]

/**
 * Computes the progressive reveal state for a mission given its current hint stage.
 * - stage 0: no clues or answer shown
 * - stage 1..clues.length: progressive clues shown, answer still hidden
 * - stage > clues.length: all clues + answer command revealed
 */
export function getMissionHintState(mission, stage = 0) {
  const clues = Array.isArray(mission?.clues) ? mission.clues : []
  const maxStage = clues.length + 1
  const clampedStage = Math.max(0, Math.min(stage, maxStage))
  const revealedClues = clues.slice(0, Math.min(clampedStage, clues.length))
  const hasMoreClues = clampedStage < clues.length
  const canRevealAnswer = clampedStage === clues.length
  const isAnswerRevealed = clampedStage > clues.length

  return {
    stage: clampedStage,
    totalClues: clues.length,
    revealedClues,
    hasMoreClues,
    canRevealAnswer,
    isAnswerRevealed,
  }
}

export function getNextHintStage(mission, currentStage = 0) {
  const clues = Array.isArray(mission?.clues) ? mission.clues : []
  const maxStage = clues.length + 1
  return Math.min(Math.max(0, currentStage) + 1, maxStage)
}
