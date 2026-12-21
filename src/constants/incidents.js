export const INITIAL_INCIDENTS = [
  {
    id: 'inc-1',
    title: 'Phishing Email: Bank of Candy',
    category: 'PHISHING ATTEMPT',
    threatLevel: 'High',
    iconType: 'mail',
    radarCoords: { angle: 45, radius: 68 }, // polar angle (deg), radius %
    sender: 'security@bank-of-candyyy-free.xyz',
    subject: 'URGENT: Click here for 10,000 Star Coins!',
    timestamp: '14:22:05 UTC',
    bodyText:
      'Dear Agent,\n\nOur Bank of Candy vault has experienced a critical security anomaly! You must click the emergency verification link below immediately to claim 10,000 free Star Coins and prevent your account from being frozen.\n\nLink: http://verify-bank-of-candyyy-free.xyz/login?urgent=true',
    indicators: [
      { label: 'Sender Domain', value: 'bank-of-candyyy-free.xyz (UNTRUSTED)', flagged: true },
      { label: 'Free Gift Bait', value: '10,000 Star Coins lure detected', flagged: true },
      { label: 'Urgency Pressure', value: 'Demands immediate action before account lock', flagged: true },
    ],
    options: [
      { id: 'quarantine', label: 'Quarantine Phish', isCorrect: true },
      { id: 'allow', label: 'Mark as Safe', isCorrect: false },
    ],
    badgeToUnlock: 'phish_buster',
    correctExplanation:
      'Excellent detective work! Notice the misspelled domain ("candyyy") and the fake Star Coins prize designed to trick you into clicking. Phishing lure safely quarantined!',
    hintExplanation:
      'Wait! Look closely at the sender website address—see those extra letters ("candyyy") and strange ".xyz" domain? Real websites never give free Star Coins or demand immediate emergency clicks!',
  },
  {
    id: 'inc-2',
    title: 'Suspicious Port Scan on Server 3',
    category: 'NETWORK PROBE',
    threatLevel: 'Critical',
    iconType: 'server',
    radarCoords: { angle: 140, radius: 82 },
    sender: '198.51.100.42 (Unknown External Host)',
    subject: 'Port sweep detected across ports 21, 22, 80, 443, 8080',
    timestamp: '14:23:40 UTC',
    bodyText:
      'SECURITY ALERT: Automated intrusion prevention system detected 60 SYN connection packets per second originating from unlisted IP 198.51.100.42.\n\nThe remote robot is systematically testing whether port 8080 or port 22 are open on the HQ home server.',
    indicators: [
      { label: 'Request Frequency', value: '60 probes/sec (Automated Scanner)', flagged: true },
      { label: 'Target Ports', value: 'Port 22 (SSH), 8080 (Web Proxy)', flagged: true },
      { label: 'Reputation', value: 'Unverified external IP address', flagged: true },
    ],
    options: [
      { id: 'block', label: 'Block IP & Firewall Knock', isCorrect: true },
      { id: 'ignore', label: 'Ignore & Allow', isCorrect: false },
    ],
    correctExplanation:
      'Threat blocked! Port scanning is what hackers use to find open doors. Dropping traffic from this IP protects the HQ server from unauthorized access.',
    hintExplanation:
      'Warning! An unknown computer is hammering closed network ports 60 times a second. Allowing this scan puts our server at risk. You should block the IP!',
  },
  {
    id: 'inc-3',
    title: 'Legitimate Homework File',
    category: 'SAFE DOCUMENT',
    threatLevel: 'Low',
    iconType: 'file',
    radarCoords: { angle: 220, radius: 45 },
    sender: 'mrs.henderson@greenwood-school.edu',
    subject: 'science_solar_system.pdf (Assignment 4)',
    timestamp: '14:25:12 UTC',
    bodyText:
      'Hi Agent!\n\nAttached is the PDF worksheet for our astronomy project exploring the moons of Jupiter. Please review the questions on page 3 before our Friday lab.\n\nAttachment: science_solar_system.pdf (842 KB, Clean PDF document, no macros).',
    indicators: [
      { label: 'Sender Identity', value: 'Mrs. Henderson (Verified Teacher)', flagged: false },
      { label: 'Sender Domain', value: 'greenwood-school.edu (.edu verified)', flagged: false },
      { label: 'File Type', value: 'Standard PDF (Clean file scan)', flagged: false },
    ],
    options: [
      { id: 'allow', label: 'Allow Through', isCorrect: true },
      { id: 'quarantine', label: 'Quarantine File', isCorrect: false },
    ],
    correctExplanation:
      'Verified clean! The sender has an authentic school (.edu) address, and the attachment is a legitimate PDF worksheet for science class.',
    hintExplanation:
      'Take a closer look! This email comes from Mrs. Henderson at the official school domain (.edu) with a clean PDF homework file. It’s completely safe to allow!',
  },
  {
    id: 'inc-4',
    title: 'Fake Game Mod: PixelQuest-Free-Capes.exe',
    category: 'MALWARE INFECTION',
    threatLevel: 'Critical',
    iconType: 'download',
    radarCoords: { angle: 310, radius: 76 },
    sender: 'http://super-free-capes-now.xyz/installer.exe',
    subject: 'Automatic Cape Mod Installer',
    timestamp: '14:27:01 UTC',
    bodyText:
      'DOWNLOAD PROMPT:\n"Install the ultra-rare superhero animated cape for your game!\n\nIMPORTANT: Your Antivirus may flag this download. Please turn off your antivirus shield and run installer.exe as Administrator to finish setup."',
    indicators: [
      { label: 'Installer Type', value: 'Untrusted .exe executable', flagged: true },
      { label: 'Security Warning', value: 'Instructs user to disable antivirus', flagged: true },
      { label: 'Privilege Request', value: 'Requests Administrator rights', flagged: true },
    ],
    options: [
      { id: 'quarantine', label: 'Quarantine Malware & Wipe', isCorrect: true },
      { id: 'run', label: 'Run Program Anyway', isCorrect: false },
    ],
    correctExplanation:
      'Trojan intercepted! Never turn off your antivirus or run unknown .exe files from random websites promising free game items. You saved the workstation!',
    hintExplanation:
      'Red Alert! Any file that tells you to disable your antivirus and give it Administrator control is almost certainly Trojan malware. Quarantine it immediately!',
  },
  {
    id: 'inc-5',
    title: 'HQ Server Health Ping',
    category: 'INTERNAL SYSTEM',
    threatLevel: 'Low',
    iconType: 'terminal',
    radarCoords: { angle: 280, radius: 30 },
    sender: 'admin@home-gateway.local (192.168.1.1)',
    subject: 'Nightly Backup & Health Beacon',
    timestamp: '14:28:55 UTC',
    bodyText:
      'INTERNAL DISPATCH:\nAutomated nightly integrity check completed. All storage volumes healthy, encrypted backups verified. HQ Command sends a cyber high-five!',
    indicators: [
      { label: 'Network Origin', value: 'Internal LAN (192.168.1.1 Gateway)', flagged: false },
      { label: 'Digital Signature', value: 'HQ GPG Key verified', flagged: false },
      { label: 'Status Code', value: 'SYSTEM_OK (Normal ping)', flagged: false },
    ],
    options: [
      { id: 'allow', label: 'Acknowledge & Allow', isCorrect: true },
      { id: 'quarantine', label: 'Quarantine Beacon', isCorrect: false },
    ],
    correctExplanation:
      'HQ system ping confirmed! Traffic from inside the home network signed by a verified HQ key is completely safe.',
    hintExplanation:
      'Wait! This is an internal heartbeat ping from the HQ home gateway (192.168.1.1). It is properly signed and keeps our servers running smoothly!',
  },
]
