/**
 * Kid-Friendly Animated Lessons Curriculum for Cyber Defense HQ
 *
 * Covers every subject in the Defense SOC, Crypto Lab, and Terminal Quest
 * with 3 animated story slides + 2 interactive quick-check questions per lesson,
 * paired with pre-generated neural AI voice tracks in public/audio/lessons/.
 */

export const CYBER_LESSONS = [
  {
    id: 'phishing',
    title: 'Spotting Phishing Traps',
    shortTitle: 'Phishing Traps',
    category: 'defense',
    categoryLabel: 'Defense Ops',
    emoji: '🎣',
    duration: '2 min',
    accent: 'cyan',
    xpReward: 75,
    tagline: 'Learn how tricky emails use fake prizes and sneaky links to fool people — and how to catch them!',
    targetTab: 'soc',
    targetModule: 'radar',
    targetLabel: 'Try Incident Radar',
    slides: [
      {
        id: 'phish-1',
        badge: 'Step 1 of 3',
        heading: 'What is "Phishing"?',
        story:
          'Phishing sounds just like "fishing"! Instead of using a worm to catch fish, sneaky hackers cast out a fake email or message offering something exciting — like "FREE 10,000 STAR COINS!" — hoping you will click the hook.',
        narration:
          'What is phishing? Phishing sounds just like fishing! Instead of using a worm to catch fish, sneaky hackers cast out a fake email or message offering something super exciting, like free ten thousand Star Coins, hoping you will click the hook! Fun Cyber Fact: Real websites and teachers will never ask for your secret password in a surprise prize email!',
        audioFile: 'audio/lessons/phish-1.mp3',
        funFact:
          'Real websites and teachers will NEVER ask for your secret password in a surprise prize email!',
      },
      {
        id: 'phish-2',
        badge: 'Step 2 of 3',
        heading: 'Use Your Magnifying Glass on Links',
        story:
          'Hackers love to use look-alike web addresses! Look closely at the sender: "bank-of-candyyy-free.xyz" has extra Ys and a weird ending. Safe school or family emails have clean, familiar endings like ".edu" or a trusted family address.',
        narration:
          'Use your magnifying glass on links! Hackers love to use look-alike web addresses. Look closely at the sender: bank of candy with extra Ys, dot X Y Z, has weird extra letters and a sketchy ending! Safe school or family emails have clean, familiar endings like dot E D U, or a trusted family address. Fun Cyber Fact: Checking the last part of a website address is one of the fastest ways real cyber defenders spot fakes!',
        audioFile: 'audio/lessons/phish-2.mp3',
        funFact:
          'Checking the last part of a website address (the domain) is one of the fastest ways real cyber defenders spot fakes!',
      },
      {
        id: 'phish-3',
        badge: 'Step 3 of 3',
        heading: 'The 3-Step Cyber Shield Rule',
        story:
          'Whenever a message feels super urgent ("ACT NOW!" or "YOU WON!"), use the 3-Step Cyber Shield: 1. PAUSE (don’t click!). 2. CHECK the sender and link. 3. ASK a trusted adult or tap QUARANTINE to lock the bad message away safely!',
        narration:
          'The Three-Step Cyber Shield Rule! Whenever a message feels super urgent, like Act Now or You Won, use the three-step Cyber Shield: One, pause and don’t click! Two, check the sender and link carefully. And three, ask a trusted adult or tap Quarantine to lock the bad message away safely! Fun Cyber Fact: Quarantining a bad email puts it inside a locked digital bubble so it cannot hurt your computer.',
        audioFile: 'audio/lessons/phish-3.mp3',
        funFact:
          'Quarantining a bad email puts it inside a locked digital bubble so it cannot hurt your computer.',
      },
    ],
    quiz: [
      {
        question: 'You get an email from "free-prizeee@super-win.xyz" saying "Click fast for 10,000 free coins!" What should you do?',
        narration:
          'Question one! You get an email from free prize at super win dot X Y Z saying, Click fast for ten thousand free coins! What should you do? Option A: Click it right away before the prize disappears! Option B: Pause, spot the fake address, and Quarantine it or ask a trusted adult! Or Option C: Reply with your secret password so they know it is you.',
        audioFile: 'audio/lessons/phishing-quiz-1.mp3',
        options: [
          'Click it right away before the prize disappears!',
          'Pause, spot the fake address, and Quarantine it or ask a trusted adult!',
          'Reply with your secret password so they know it is you.',
        ],
        correctIndex: 1,
        successFeedback: 'Bullseye, Detective! You spotted the fake prize bait and weird .xyz address!',
        tryAgainHint: 'Look closely at that weird address and big prize promise — remember our 3-Step Cyber Shield!',
      },
      {
        question: 'Which sender looks like a real, trustworthy message from school?',
        narration:
          'Question two! Which sender looks like a real, trustworthy message from school? Option A: mrs dot smith at school dot E D U. Option B: free games at totally not a virus dot X Y Z. Or Option C: winner 999 at bank of candy dot click.',
        audioFile: 'audio/lessons/phishing-quiz-2.mp3',
        options: [
          'mrs.smith@school.edu',
          'freegames@totally-not-a-virus.xyz',
          'winner999@bank-of-candyyy.click',
        ],
        correctIndex: 0,
        successFeedback: 'Awesome job! A clean ".edu" address from your real teacher is safe to allow.',
        tryAgainHint: 'Hint: Real schools usually end in ".edu" and do not have silly extra letters!',
      },
    ],
  },

  {
    id: 'firewall',
    title: 'How Firewalls Guard Networks',
    shortTitle: 'Firewalls',
    category: 'defense',
    categoryLabel: 'Defense Ops',
    emoji: '🛡️',
    duration: '2 min',
    accent: 'emerald',
    xpReward: 75,
    tagline: 'See how internet data zooms in tiny packets and how a Firewall Shield blocks bad viruses!',
    targetTab: 'soc',
    targetModule: 'firewall',
    targetLabel: 'Play Packet Firewall',
    slides: [
      {
        id: 'fw-1',
        badge: 'Step 1 of 3',
        heading: 'Internet Data Travels in Packets!',
        story:
          'When you watch a video, play a game, or send a photo to a friend, the computer chops it into tiny digital envelopes called "Packets". Millions of packets zoom across fiber-optic cables every second!',
        narration:
          'Internet data travels in packets! When you watch a video, play a game, or send a photo to a friend, the computer chops it into tiny digital envelopes called packets. Millions of packets zoom across fiber-optic cables every single second! Fun Cyber Fact: Each packet carries a From address and a To address, just like a real postcard in the mail!',
        audioFile: 'audio/lessons/fw-1.mp3',
        funFact:
          'Each packet carries a "From" address and a "To" address, just like a real postcard in the mail!',
      },
      {
        id: 'fw-2',
        badge: 'Step 2 of 3',
        heading: 'Meet the Firewall Gatekeeper',
        story:
          'A Firewall sits right at the front door of your home network like a super-smart security guard! It scans every packet: safe green packets get a thumbs-up to enter, while spiky red virus packets get zapped and blocked!',
        narration:
          'Meet the Firewall Gatekeeper! A firewall sits right at the front door of your home network like a super-smart security guard. It scans every packet: safe green packets get a thumbs-up to enter, while spiky red virus packets get zapped and blocked! Fun Cyber Fact: The word firewall comes from real fireproof walls in buildings that stop flames from spreading!',
        audioFile: 'audio/lessons/fw-2.mp3',
        funFact:
          'The word "firewall" comes from real fireproof walls in buildings that stop flames from spreading!',
      },
      {
        id: 'fw-3',
        badge: 'Step 3 of 3',
        heading: 'Locking Secret Doors (Ports)',
        story:
          'Computers have numbered doors called "Ports" — like Port 443 for safe web pages. A good firewall keeps unused doors locked tight so sneaky hackers doing a "Port Scan" cannot peek inside!',
        narration:
          'Locking secret doors called Ports! Computers have numbered doors called ports, like Port 443 for safe web pages. A good firewall keeps unused doors locked tight so sneaky hackers doing a port scan cannot peek inside! Fun Cyber Fact: Tap the numbered Port Doors in the animation above to lock and unlock them like a real defender!',
        audioFile: 'audio/lessons/fw-3.mp3',
        funFact:
          'Tap the numbered Port Doors in the animation above to lock and unlock them like a real SOC defender!',
      },
    ],
    quiz: [
      {
        question: 'What are the tiny digital envelopes that carry photos, games, and messages across the internet?',
        narration:
          'Question one! What are the tiny digital envelopes that carry photos, games, and messages across the internet? Option A: Packets. Option B: Pickles. Or Option C: Pencils.',
        audioFile: 'audio/lessons/firewall-quiz-1.mp3',
        options: [
          'Packets',
          'Pickles',
          'Pencils',
        ],
        correctIndex: 0,
        successFeedback: 'Yes! Data is split into tiny Packets that zip across the network!',
        tryAgainHint: 'Think of little packages of data traveling through internet cables!',
      },
      {
        question: 'What is a Firewall’s main superpower?',
        narration:
          'Question two! What is a firewall’s main superpower? Option A: Making the computer screen brighter. Option B: Checking network traffic so safe packets get in and bad ones stay out. Or Option C: Deleting all your homework files.',
        audioFile: 'audio/lessons/firewall-quiz-2.mp3',
        options: [
          'Making the computer screen brighter',
          'Checking network traffic so safe packets get in and bad ones stay out',
          'Deleting all your homework files',
        ],
        correctIndex: 1,
        successFeedback: 'Spot on, Firewall Guardian! It acts like a smart laser shield at your network gate!',
        tryAgainHint: 'Remember the glowing shield watching packets come toward the Home Server!',
      },
    ],
  },

  {
    id: 'passwords',
    title: 'Super-Strong Password Armor',
    shortTitle: 'Passwords',
    category: 'defense',
    categoryLabel: 'Defense Ops',
    emoji: '🔐',
    duration: '2 min',
    accent: 'amber',
    xpReward: 75,
    tagline: 'Discover why Hacker Bots crush tiny passwords in 1 second — and how to forge Iron Fortress passwords!',
    targetTab: 'soc',
    targetModule: 'armor',
    targetLabel: 'Open Password Armor',
    slides: [
      {
        id: 'pw-1',
        badge: 'Step 1 of 3',
        heading: 'How Fast Can a Hacker Bot Guess?',
        story:
          'A Hacker Bot does not get tired! It can guess thousands of short passwords like "1234", "cat", or "password" in less than ONE second. Short, common words are like locking a vault with a cardboard door!',
        narration:
          'How fast can a Hacker Bot guess? A Hacker Bot never gets tired! It can guess thousands of short passwords like one two three four, cat, or password in less than one second! Short, common words are like locking a treasure vault with a cardboard door. Fun Cyber Fact: One two three four five six, and the word password, are the two most guessed passwords in the entire world!',
        audioFile: 'audio/lessons/pw-1.mp3',
        funFact:
          '"123456" and "password" are the two most guessed passwords in the entire world!',
      },
      {
        id: 'pw-2',
        badge: 'Step 2 of 3',
        heading: 'The 4 Armor Superpowers',
        story:
          'To stop a Hacker Bot cold, mix all 4 Password Armor ingredients: 1) Make it LONG (8 to 12+ letters), 2) Add UPPERCASE letters, 3) Add Numbers, and 4) Add Symbols like ! or #. Each extra layer makes it millions of times harder to crack!',
        narration:
          'The four armor superpowers! To stop a Hacker Bot cold, mix all four Password Armor ingredients: One, make it long, at least eight to twelve letters! Two, add uppercase letters! Three, add numbers! And four, add symbols like an exclamation mark or hashtag! Fun Cyber Fact: Adding just four extra characters to a password can turn one day to crack into hundreds of years!',
        audioFile: 'audio/lessons/pw-2.mp3',
        funFact:
          'Adding just 4 extra characters to a password can turn "1 day to crack" into "hundreds of years"!',
      },
      {
        id: 'pw-3',
        badge: 'Step 3 of 3',
        heading: 'The Silly Passphrase Trick!',
        story:
          'Want a super-strong password that is actually EASY for your brain to remember? Snap 2 or 3 silly words together with a number and symbol — like "PurpleRocket42!" or "DancingOwl!99". Try shuffling bricks above!',
        narration:
          'The Silly Passphrase Trick! Want a super-strong password that is actually easy for your brain to remember? Snap two or three silly words together with a number and symbol, like Purple Rocket 42 exclamation mark, or Dancing Owl 99! Try tapping the shuffle button above! Fun Cyber Fact: Never reuse the same password everywhere, and never share passwords with strangers online!',
        audioFile: 'audio/lessons/pw-3.mp3',
        funFact:
          'Never reuse the same password everywhere — and never share passwords with strangers online!',
      },
    ],
    quiz: [
      {
        question: 'Which password gives your Defender Robot the STRONGEST armor?',
        narration:
          'Question one! Which password gives your Defender Robot the strongest armor? Option A: one two three four five six. Option B: cat. Or Option C: Cosmic Tiger exclamation mark 48.',
        audioFile: 'audio/lessons/passwords-quiz-1.mp3',
        options: [
          '123456',
          'cat',
          'CosmicTiger!48',
        ],
        correctIndex: 2,
        successFeedback: 'Boom! "CosmicTiger!48" is long AND has uppercase, lowercase, numbers, and a symbol!',
        tryAgainHint: 'Look for the password that is long and mixes UPPERCASE, numbers, and a symbol!',
      },
      {
        question: 'What is a "Passphrase"?',
        narration:
          'Question two! What is a passphrase? Option A: Snapping fun, easy-to-remember words together with numbers and symbols. Option B: Writing your password on a giant billboard. Or Option C: Using a two-letter password so you type faster.',
        audioFile: 'audio/lessons/passwords-quiz-2.mp3',
        options: [
          'Snapping fun, easy-to-remember words together with numbers and symbols',
          'Writing your password on a giant billboard',
          'Using a 2-letter password so you type faster',
        ],
        correctIndex: 0,
        successFeedback: 'You nailed it! A fun passphrase is super easy for humans and super tough for Hacker Bots!',
        tryAgainHint: 'Think about snapping colorful word bricks like Purple + Rocket + 42 + ! together!',
      },
    ],
  },

  {
    id: 'ciphers',
    title: "Secret Ciphers & Caesar's Wheel",
    shortTitle: 'Secret Ciphers',
    category: 'crypto',
    categoryLabel: 'Crypto Lab',
    emoji: '🎡',
    duration: '2 min',
    accent: 'pink',
    xpReward: 75,
    tagline: 'Spin the ancient Caesar Wheel and discover how spies scramble secret messages using letter shifts & symbols!',
    targetTab: 'soc',
    targetModule: 'cipher',
    targetLabel: 'Spin Cipher Wheel',
    slides: [
      {
        id: 'cip-1',
        badge: 'Step 1 of 3',
        heading: 'Why Do Spies Encrypt Messages?',
        story:
          'If you send a plain note saying "HELLO", any snooping Spy Drone can read it! "Encryption" uses a secret rule (called a Key) to scramble your words into gibberish like "KHOOR". Only friends with the key can unscramble it!',
        narration:
          'Why do spies encrypt messages? If you send a plain note saying Hello, any snooping Spy Drone can read it! Encryption uses a secret rule called a Key to scramble your words into total gibberish! Only friends who know the secret key can unscramble it back. Fun Cyber Fact: Every time you see the little padlock icon in a web browser, encryption is protecting your data!',
        audioFile: 'audio/lessons/cip-1.mp3',
        funFact:
          'Every time you see the little padlock icon 🔒 in a web browser, encryption is protecting your data!',
      },
      {
        id: 'cip-2',
        badge: 'Step 2 of 3',
        heading: 'Julius Caesar’s Spinning Shift Wheel',
        story:
          'Over 2,000 years ago, Julius Caesar hid battle messages by shifting every letter forward in the alphabet! With a Shift of +3, A hops 3 steps to D, B becomes E, and "CAT" becomes "FDW"! Tap the Shift buttons above to spin it live!',
        narration:
          'Julius Caesar’s Spinning Shift Wheel! Over two thousand years ago, Julius Caesar hid secret messages by shifting every letter forward in the alphabet. With a shift of plus three, A hops three steps to D, B becomes E, and C A T becomes F D W! Tap the shift buttons above to spin the wheel live! Fun Cyber Fact: If you shift past Z, the alphabet wraps right back around to A, just like a circle!',
        audioFile: 'audio/lessons/cip-2.mp3',
        funFact:
          'If you shift past Z, the alphabet wraps right back around to A — just like a circle!',
      },
      {
        id: 'cip-3',
        badge: 'Step 3 of 3',
        heading: 'Emoji & Symbol Substitution Codes',
        story:
          'Another cool cipher swaps every letter for a secret emoji or symbol — like 🚀 for A and ⭐ for M! Codebreakers crack these by looking for repeating clues (like double letters in "HELLO" or "WOW")!',
        narration:
          'Emoji and Symbol Substitution Codes! Another super cool cipher swaps every letter for a secret emoji or symbol, like a rocket for A and a star for M! Codebreakers crack these like detectives by looking for repeating clues, like the matching owl emojis in the word Wow. Fun Cyber Fact: The letter E is the most common letter in English, so real codebreakers always hunt for it first!',
        audioFile: 'audio/lessons/cip-3.mp3',
        funFact:
          'The letter "E" is the most common letter in English — real codebreakers always hunt for it first!',
      },
    ],
    quiz: [
      {
        question: 'In a Caesar Cipher with Shift +1 (every letter moves forward 1 step), what does "CAT" become?',
        narration:
          'Question one! In a Caesar Cipher with shift plus one, where every letter moves forward one step in the alphabet, what does the word CAT become? Option A: D B U. Option B: D O G. Or Option C: B Z S.',
        audioFile: 'audio/lessons/ciphers-quiz-1.mp3',
        options: [
          'DBU',
          'DOG',
          'BZS',
        ],
        correctIndex: 0,
        successFeedback: 'Master Decryptor! C→D, A→B, T→U gives you DBU!',
        tryAgainHint: 'Move each letter forward by 1 step in the alphabet: C → D, A → B, T → ...?',
      },
      {
        question: 'What do you need to unscramble an encrypted message?',
        narration:
          'Question two! What do you need to unscramble an encrypted message? Option A: A flashlight. Option B: The secret Key, like the Caesar shift number. Or Option C: A bigger keyboard.',
        audioFile: 'audio/lessons/ciphers-quiz-2.mp3',
        options: [
          'A flashlight',
          'The secret Key (like the Caesar shift number)',
          'A bigger keyboard',
        ],
        correctIndex: 1,
        successFeedback: 'Correct! Without the secret key, encrypted messages look like total gibberish to spies!',
        tryAgainHint: 'Think about what unlocks a secret cipher wheel so scrambled letters turn back into words!',
      },
    ],
  },

  {
    id: 'morse',
    title: 'Morse Code: Dots & Dashes',
    shortTitle: 'Morse Code',
    category: 'crypto',
    categoryLabel: 'Crypto Lab',
    emoji: '📡',
    duration: '2 min',
    accent: 'indigo',
    xpReward: 75,
    tagline: 'Tap into spy radio waves! Learn how short "dits" and long "dahs" send secret words with light and sound!',
    targetTab: 'soc',
    targetModule: 'morse',
    targetLabel: 'Open Morse Telegraph',
    slides: [
      {
        id: 'morse-1',
        badge: 'Step 1 of 3',
        heading: 'Talking With Beeps & Flashes!',
        story:
          'Before phones and Wi-Fi existed, people sent messages across oceans using Morse Code! Every letter of the alphabet is made from just two tiny signals: a short beep called a Dot (· "dit") and a long beep called a Dash (− "dah").',
        narration:
          'Talking with beeps and flashes! Before phones and Wi-Fi existed, people sent messages across oceans using Morse Code. Every letter of the alphabet is made from just two tiny signals: a short beep called a Dot, or dit, and a long beep called a Dash, or dah! Fun Cyber Fact: Samuel Morse helped invent Morse Code in the 1830s, and pilots and radio fans still love it today!',
        audioFile: 'audio/lessons/morse-1.mp3',
        funFact:
          'Samuel Morse helped invent Morse Code in the 1830s — and pilots and ham-radio fans still love it today!',
      },
      {
        id: 'morse-2',
        badge: 'Step 2 of 3',
        heading: 'The World’s Most Famous Signal: S-O-S',
        story:
          'The easiest and most famous Morse signal in history is S-O-S: 3 short dots (· · · = S), 3 long dashes (− − − = O), and 3 short dots (· · · = S). Tap the glowing "Beep S-O-S!" button above to hear and see it flash!',
        narration:
          'The world’s most famous signal: S O S! The easiest and most famous Morse signal in history is S O S: three short dots for S, three long dashes for O, and three short dots for S! Tap the glowing Beep S O S button above to hear and see it flash! Fun Cyber Fact: S O S was chosen because three dots, three dashes, three dots is super easy to spot even in a storm!',
        audioFile: 'audio/lessons/morse-2.mp3',
        funFact:
          'S-O-S was chosen because · · ·  − − −  · · · is super easy to remember and spot even in a storm!',
      },
      {
        id: 'morse-3',
        badge: 'Step 3 of 3',
        heading: 'Rhythm & Pauses Separate Words',
        story:
          'A Dash lasts 3 times longer than a Dot! Radio spies leave a tiny pause between letters and a slash ( / ) between words so "HI BOT" never gets mashed together into one giant mystery beep!',
        narration:
          'Rhythm and pauses separate words! A dash lasts three times longer than a dot. Radio spies leave a tiny pause between letters and a slash between words so Hi Bot never gets mashed together into one giant mystery beep! Fun Cyber Fact: The most common letter E is just one single dot, making messages super fast to tap out!',
        audioFile: 'audio/lessons/morse-3.mp3',
        funFact:
          'The most common letter "E" is just one single dot (·), making messages super fast to tap out!',
      },
    ],
    quiz: [
      {
        question: 'What are the two building blocks of Morse Code?',
        narration:
          'Question one! What are the two building blocks of Morse Code? Option A: Triangles and Squares. Option B: Short Dots and Long Dashes. Or Option C: Red and Blue Paint.',
        audioFile: 'audio/lessons/morse-quiz-1.mp3',
        options: [
          'Triangles and Squares',
          'Short Dots (·) and Long Dashes (−)',
          'Red and Blue Paint',
        ],
        correctIndex: 1,
        successFeedback: 'Beep-beep-boop! Dots (dits) and Dashes (dahs) can spell ANY word in the world!',
        tryAgainHint: 'Listen to the radio signals — one is a short "dit" and the other is a long "dah"!',
      },
      {
        question: 'Which famous rescue signal is spelled "· · ·   − − −   · · ·"?',
        narration:
          'Question two! Which famous rescue signal is spelled dot dot dot, dash dash dash, dot dot dot? Option A: CAT. Option B: S O S. Or Option C: WOW.',
        audioFile: 'audio/lessons/morse-quiz-2.mp3',
        options: [
          'CAT',
          'SOS',
          'WOW',
        ],
        correctIndex: 1,
        successFeedback: 'Radio Spy Certified! Three dots (S), three dashes (O), three dots (S) spells SOS!',
        tryAgainHint: 'Remember: S is 3 dots, and O is 3 dashes!',
      },
    ],
  },

  {
    id: 'binary',
    title: 'Binary: Computer 1s & 0s',
    shortTitle: 'Binary 1s & 0s',
    category: 'crypto',
    categoryLabel: 'Crypto Lab',
    emoji: '💡',
    duration: '2 min',
    accent: 'sky',
    xpReward: 75,
    tagline: 'Peek inside a computer’s brain! Flip glowing ON/OFF light switches to build numbers and secret letters!',
    targetTab: 'soc',
    targetModule: 'binary',
    targetLabel: 'Open Binary Bit Lab',
    slides: [
      {
        id: 'bin-1',
        badge: 'Step 1 of 3',
        heading: 'Computers Speak in Light Switches!',
        story:
          'Humans have 10 fingers, so we count 0 to 9. Computers are made of billions of tiny electronic switches that can only be ON (1 💡) or OFF (0 ⚫)! One single switch is called a "Bit", and 8 switches together make a "Byte".',
        narration:
          'Computers speak in light switches! Humans have ten fingers, so we count from zero to nine. Computers are made of billions of tiny electronic switches that can only be ON for one, or OFF for zero! One single switch is called a Bit, and eight switches together make a Byte! Fun Cyber Fact: Every single video game, song, and emoji on your iPad is secretly stored as millions of ones and zeros!',
        audioFile: 'audio/lessons/bin-1.mp3',
        funFact:
          'Every single video game, song, and emoji on your iPad is secretly stored as millions of 1s and 0s!',
      },
      {
        id: 'bin-2',
        badge: 'Step 2 of 3',
        heading: 'The Magic Doubling Cards: 1, 2, 4, 8!',
        story:
          'Each switch is worth DOUBLE the one to its right: 1, 2, 4, 8 (and then 16, 32, 64, 128!). Turn a switch ON and add its number to the total! Try tapping the 4 glowing bulbs above right now to build any number from 0 to 15!',
        narration:
          'The Magic Doubling Cards: one, two, four, eight! Each binary switch is worth double the one to its right: one, two, four, eight, and then sixteen, thirty-two, sixty-four, and one hundred twenty-eight! Turn a switch ON and add its number to the total. Try tapping the four glowing bulbs above right now! Fun Cyber Fact: With just eight switches, a computer can count all the way from zero up to two hundred fifty-five!',
        audioFile: 'audio/lessons/bin-2.mp3',
        funFact:
          'With just 8 switches (1 Byte), a computer can count all the way from 0 up to 255!',
      },
      {
        id: 'bin-3',
        badge: 'Step 3 of 3',
        heading: 'How Numbers Become Letters (ASCII)!',
        story:
          'How does a computer write "ACE" using only numbers? It uses a secret codebook called ASCII! In ASCII, 65 means "A", 66 means "B", and 67 means "C". So binary 01000001 (64 + 1 = 65) pops out as the letter "A"!',
        narration:
          'How numbers become letters with ASCII! How does a computer write Ace using only numbers? It uses a secret codebook called ASCII! In ASCII, sixty-five means A, sixty-six means B, and sixty-seven means C. So sixty-four plus one equals sixty-five, which pops out as the letter A! Fun Cyber Fact: Computer scientists also use Hex, like 41 for A, as a cool shortcut so eight binary bits fit in just two characters!',
        audioFile: 'audio/lessons/bin-3.mp3',
        funFact:
          'Computer scientists also use "Hex" (like 41 for A) as a cool shortcut so 8 binary bits fit in just 2 characters!',
      },
    ],
    quiz: [
      {
        question: 'In Binary, what does a "1" mean and what does a "0" mean?',
        narration:
          'Question one! In Binary, what does a one mean and what does a zero mean? Option A: One means ON, and zero means OFF. Option B: One means Happy, and zero means Sleepy. Or Option C: One means Big, and zero means Tiny.',
        audioFile: 'audio/lessons/binary-quiz-1.mp3',
        options: [
          '1 means ON 💡 and 0 means OFF ⚫',
          '1 means Happy and 0 means Sleepy',
          '1 means Big and 0 means Tiny',
        ],
        correctIndex: 0,
        successFeedback: 'Bit Wizard! Computers use 1 for ON and 0 for OFF across billions of tiny switches!',
        tryAgainHint: 'Think of flipping a glowing light bulb switch ON or OFF!',
      },
      {
        question: 'If the "4" bulb and the "1" bulb are switched ON (0101), what number did you build?',
        narration:
          'Question two! If the four bulb and the one bulb are switched ON, making zero one zero one, what number did you build? Option A: 41. Option B: 5. Or Option C: 3.',
        audioFile: 'audio/lessons/binary-quiz-2.mp3',
        options: [
          '41',
          '5',
          '3',
        ],
        correctIndex: 1,
        successFeedback: 'Awesome math! 4 + 1 = 5! You just read real computer binary!',
        tryAgainHint: 'Just add up the values of the bulbs that are ON: 4 + 1 = ...?',
      },
    ],
  },

  {
    id: 'hashing',
    title: 'Encodings & Digital Fingerprints',
    shortTitle: 'Hashes & Vault',
    category: 'crypto',
    categoryLabel: 'Crypto Lab',
    emoji: '🧬',
    duration: '2 min',
    accent: 'teal',
    xpReward: 75,
    tagline: 'Compare two-way disguises (Base64) with one-way Digital Fingerprints (Hashes) that catch file tampering!',
    targetTab: 'soc',
    targetModule: 'vault',
    targetLabel: 'Open Encoding Vault',
    slides: [
      {
        id: 'hash-1',
        badge: 'Step 1 of 3',
        heading: 'Encoding: A Two-Way Costume!',
        story:
          'Encodings like Base64, Atbash (mirror alphabet), or A1Z26 (A=1, B=2) put text into a neat costume so computers can pack and send it safely. The big rule: Encoding is TWO-WAY — anyone with the decoder can turn it right back!',
        narration:
          'Encoding is a two-way costume! Encodings like Base 64, Atbash mirror alphabet, or A 1 Z 26 put text into a neat disguise so computers can pack and send it safely. The big rule: Encoding is two-way, so anyone with the decoder can turn it right back! Fun Cyber Fact: Base 64 is used behind the scenes to send images inside emails every single day!',
        audioFile: 'audio/lessons/hash-1.mp3',
        funFact:
          'Base64 is used behind the scenes to send images inside emails every single day!',
      },
      {
        id: 'hash-2',
        badge: 'Step 2 of 3',
        heading: 'Hashing: A One-Way Digital Fingerprint',
        story:
          'A Hash is totally different — it is like a cyber smoothie blender! Drop a whole file in, and out pops a short, unique Digital Fingerprint (like A4F9-21C0). You can NEVER un-blend a smoothie back into fruit, which makes hashes super secure!',
        narration:
          'Hashing is a one-way digital fingerprint! A hash is like a cyber smoothie blender! Drop a whole file in, and out pops a short, unique digital fingerprint. Just like you can never un-blend a strawberry smoothie back into fruit, a hash only goes one way! Fun Cyber Fact: Websites store the hash of your password instead of your real password, so even hackers peeking inside cannot read it!',
        audioFile: 'audio/lessons/hash-2.mp3',
        funFact:
          'Websites store the HASH of your password instead of your real password, so even hackers peeking inside cannot read it!',
      },
      {
        id: 'hash-3',
        badge: 'Step 3 of 3',
        heading: 'The Avalanche Effect Catches Tampering!',
        story:
          'If Hacker Bot sneaks in and changes even ONE tiny letter in a file, the hash goes wild and turns into a completely different fingerprint! That is called the Avalanche Effect. Tap the button above to test changing just 1 letter!',
        narration:
          'The Avalanche Effect catches tampering! If Hacker Bot sneaks in and changes even one tiny letter in a file, the hash goes wild and turns into a completely different fingerprint! That is called the Avalanche Effect. Tap the button above to flip just one letter and watch! Fun Cyber Fact: Game updates and apps check hashes automatically so you know your download was not altered!',
        audioFile: 'audio/lessons/hash-3.mp3',
        funFact:
          'Game updates and apps check hashes automatically so you know your download was not altered!',
      },
    ],
    quiz: [
      {
        question: 'Can you reverse a Hash back into the original file like you can with Base64 encoding?',
        narration:
          'Question one! Can you reverse a Hash back into the original file like you can with Base 64 encoding? Option A: Yes, easily! Option B: No, a Hash is a one-way digital fingerprint, like a smoothie! Or Option C: Only on Tuesdays.',
        audioFile: 'audio/lessons/hashing-quiz-1.mp3',
        options: [
          'Yes, easily!',
          'No — a Hash is a one-way digital fingerprint (like a smoothie)!',
          'Only on Tuesdays',
        ],
        correctIndex: 1,
        successFeedback: 'Vault Inspector certified! Encoding is two-way, while Hashing is a one-way fingerprint!',
        tryAgainHint: 'Remember the cyber smoothie blender — can you un-blend a strawberry smoothie?',
      },
      {
        question: 'What happens to a file’s Hash if Hacker Bot changes just ONE single letter inside it?',
        narration:
          'Question two! What happens to a file’s hash if Hacker Bot changes just one single letter inside it? Option A: The hash stays almost exactly the same. Option B: The hash disappears completely. Or Option C: The Avalanche Effect makes the whole hash completely change!',
        audioFile: 'audio/lessons/hashing-quiz-2.mp3',
        options: [
          'The hash stays almost exactly the same',
          'The hash disappears completely',
          'The Avalanche Effect makes the whole hash completely change!',
        ],
        correctIndex: 2,
        successFeedback: 'Boom! Even a 1-letter edit makes the fingerprint change completely — Hacker Bot is caught!',
        tryAgainHint: 'Think about the snowy Avalanche Effect you saw when flipping 1 letter!',
      },
    ],
  },

  {
    id: 'terminal',
    title: 'Terminal Command Superpowers',
    shortTitle: 'Terminal Skills',
    category: 'terminal',
    categoryLabel: 'Terminal Quest',
    emoji: '💻',
    duration: '2 min',
    accent: 'violet',
    xpReward: 75,
    tagline: 'Talk directly to the computer like a movie hacker! Learn ls, cd, cat, and cyber radar commands!',
    targetTab: 'terminal',
    targetModule: null,
    targetLabel: 'Launch Terminal Quest',
    slides: [
      {
        id: 'term-1',
        badge: 'Step 1 of 3',
        heading: 'Talking Directly to the Computer',
        story:
          'Normally we tap icons with our finger or mouse. In a Terminal (Command Line), you type short magic words called Commands — and the computer obeys super fast! Real cybersecurity pros love terminals because they give you superpowers.',
        narration:
          'Talking directly to the computer! Normally we tap icons with our finger or mouse. In a Terminal, also called the Command Line, you type short magic words called Commands, and the computer obeys super fast! Real cybersecurity pros love terminals because they give you superpowers. Fun Cyber Fact: Pressing the Tab key in a terminal auto-completes filenames for you like magic!',
        audioFile: 'audio/lessons/term-1.mp3',
        funFact:
          'Pressing the TAB key in a terminal auto-completes filenames for you like magic!',
      },
      {
        id: 'term-2',
        badge: 'Step 2 of 3',
        heading: 'The 3 Explorer Commands: ls, cd, cat',
        story:
          'Exploring folders in a terminal takes just 3 tiny words! "ls" (LiSt) shows what is inside your current folder. "cd" (Change Directory) walks you into another folder like hq_notes. And "cat" opens and reads a text file out loud on screen!',
        narration:
          'The three explorer commands: L S, C D, and cat! Exploring folders in a terminal takes just three tiny words. L S lists what is inside your current folder. C D means Change Directory, and walks you into another folder like H Q notes. And cat opens and reads a text file right on your screen! Fun Cyber Fact: Why is it called cat? It is short for concatenate, and it is super easy to remember because it sounds like a cyber kitty!',
        audioFile: 'audio/lessons/term-2.mp3',
        funFact:
          'Why is it called "cat"? It is short for "concatenate" — and it is super easy to remember because it sounds like a cyber kitty! 🐱',
      },
      {
        id: 'term-3',
        badge: 'Step 3 of 3',
        heading: 'Defender Tools & Hidden Secrets!',
        story:
          'Once you know the basics, you can run awesome tools right from the prompt: type "scan" to sweep the Home Server, "say" to make the robot talk, "decrypt" to crack codes — and even secret Easter eggs like "coffee" or "matrix"!',
        narration:
          'Defender tools and hidden secrets! Once you know the basics, you can run awesome tools right from the prompt: type scan to sweep the Home Server, say to make the robot talk, decrypt to crack secret codes, and even discover hidden Easter eggs like coffee or matrix! Fun Cyber Fact: Forgot a command? Typing help in almost any terminal shows you the full list of commands!',
        audioFile: 'audio/lessons/term-3.mp3',
        funFact:
          'Forgot a command? Typing "help" in almost any terminal shows you the full list of commands!',
      },
    ],
    quiz: [
      {
        question: 'Which short 2-letter terminal command lists all the files and folders where you are standing?',
        narration:
          'Question one! Which short two-letter terminal command lists all the files and folders where you are standing? Option A: L S. Option B: G O. Or Option C: H I.',
        audioFile: 'audio/lessons/terminal-quiz-1.mp3',
        options: [
          'ls',
          'go',
          'hi',
        ],
        correctIndex: 0,
        successFeedback: 'Terminal Pro! "ls" (short for LiSt) shows every file and folder right away!',
        tryAgainHint: 'Think of shortening the word "LiSt" to just 2 letters!',
      },
      {
        question: 'You want to read HQ’s secret note "best_helper.txt" in the terminal. Which command opens and displays it?',
        narration:
          'Question two! You want to read H Q’s secret note best helper dot T X T in the terminal. Which command opens and displays it? Option A: dog best helper. Option B: cat best helper. Or Option C: jump best helper.',
        audioFile: 'audio/lessons/terminal-quiz-2.mp3',
        options: [
          'dog best_helper.txt',
          'cat best_helper.txt',
          'jump best_helper.txt',
        ],
        correctIndex: 1,
        successFeedback: 'Meow! "cat best_helper.txt" prints the whole secret file right to your screen!',
        tryAgainHint: 'It is named after a purring 3-letter house pet! 🐱',
      },
    ],
  },
]

export function getLessonById(id) {
  return CYBER_LESSONS.find((lesson) => lesson.id === id) || null
}

export function getLessonsByCategory(category) {
  if (!category || category === 'all') return CYBER_LESSONS
  return CYBER_LESSONS.filter((lesson) => lesson.category === category)
}
