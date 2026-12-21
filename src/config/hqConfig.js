/**
 * HQ Customization Configuration File
 *
 * Easily edit this file to customize:
 * - Welcome message for the Cyber Defense Terminal & Agent HQ
 * - Secret notes & commendations mounted in the virtual filesystem (/home/agent/hq_notes/)
 * - Custom Caesar cipher messages for the Cipher Decoder Wheel
 * - Custom Morse Code radio signals for the Morse Code Telegraph
 */

export const HQ_CONFIG = {
  welcomeMessage: 'Welcome back, Agent! All Cyber Defense HQ servers are running smoothly.',
  hqNotes: [
    {
      id: 'note1',
      filename: 'best_helper.txt',
      title: 'HQ Official Commendation',
      content:
        'You are officially Cyber Defense HQ’s #1 co-pilot and junior cybersecurity defender! Thank you for helping keep our computers and networks safe.',
    },
    {
      id: 'note2',
      filename: 'coffee_recipe.txt',
      title: 'Top Secret HQ Coffee Recipe',
      content:
        '1. Grab your favorite Mission Control mug\n2. Pour fresh hot cocoa or coffee\n3. Add a big high-five for awesome cyber defense!',
    },
    {
      id: 'note3',
      filename: 'secret_recipe.txt',
      title: 'HQ Energy Formula',
      content: 'HQ Energy Formula: 1 Mug + Hot Brew + Extra Smile :)',
    },
  ],
  customCiphers: [
    {
      id: 'hq_secret_1',
      title: 'HQ Extra Secret Note',
      cipherText: 'CSY EVI EAIWSQI',
      shift: 4,
      plainText: 'YOU ARE AWESOME',
      hint: 'A special secret message from Mission Control! Spin the rotor to Shift +4.',
    },
  ],
  customMorse: [
    {
      id: 'hq_morse_1',
      title: 'HQ Spy Radio Shoutout',
      sender: 'HQ Command',
      answer: 'HERO',
      hint: 'A 4-letter word HQ calls its #1 Cyber Defender! Starts with H (....).',
      story: 'A special secret radio signal from Mission Control!',
    },
  ],
}
