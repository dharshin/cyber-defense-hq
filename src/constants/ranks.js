export const RANKS = [
  { level: 1, title: 'Cadet Operative', minXp: 0, nextXp: 150, color: 'text-cyan-400', badge: '🔰' },
  { level: 2, title: 'Junior Cyber Guard', minXp: 150, nextXp: 350, color: 'text-emerald-400', badge: '🛡️' },
  { level: 3, title: 'System Defender', minXp: 350, nextXp: 600, color: 'text-amber-400', badge: '⚡' },
  { level: 4, title: 'Lead Terminal Hacker', minXp: 600, nextXp: 1000, color: 'text-pink-400', badge: '💻' },
  { level: 5, title: 'Master of Cyber Defense', minXp: 1000, nextXp: Infinity, color: 'text-purple-400', badge: '👑' },
]

export function getRankForXp(xp) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXp) {
      return RANKS[i]
    }
  }
  return RANKS[0]
}
