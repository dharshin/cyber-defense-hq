import { Shield, Radio, Rocket, Bot, Terminal, Lock, Zap, Star } from 'lucide-react'
import { getLogoPreset } from '../../config/brandConfig'

const ICON_COMPONENTS = {
  shield: Shield,
  radar: Radio,
  rocket: Rocket,
  bot: Bot,
  terminal: Terminal,
  lock: Lock,
  zap: Zap,
  star: Star,
}

export default function BrandLogo({
  logoId = 'shield',
  customLogoUrl = '',
  size = 'md',
  showStatusDot = false,
  className = '',
}) {
  const preset = getLogoPreset(logoId)
  const Icon = ICON_COMPONENTS[preset.id] || Shield

  const sizeClasses =
    size === 'lg'
      ? { box: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7', dot: 'w-3 h-3' }
      : size === 'sm'
      ? { box: 'w-8 h-8 rounded-lg', icon: 'w-4 h-4', dot: 'w-2 h-2' }
      : { box: 'w-10 h-10 rounded-xl', icon: 'w-5 h-5', dot: 'w-2.5 h-2.5' }

  const safeCustomLogoUrl =
    typeof customLogoUrl === 'string' &&
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(customLogoUrl)
      ? customLogoUrl
      : ''

  return (
    <div
      className={`relative flex items-center justify-center bg-gradient-to-br ${preset.accentFrom} ${preset.accentTo} border ${preset.border} overflow-hidden shrink-0 ${sizeClasses.box} ${className}`}
    >
      {safeCustomLogoUrl ? (
        <img
          src={safeCustomLogoUrl}
          alt="HQ Logo"
          className="w-full h-full object-cover"
        />
      ) : (
        <Icon className={`${sizeClasses.icon} ${preset.iconColor}`} />
      )}
      {showStatusDot && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 ${sizeClasses.dot} rounded-full bg-emerald-400 ring-2 ring-[#090e1a]`}
        />
      )}
    </div>
  )
}
