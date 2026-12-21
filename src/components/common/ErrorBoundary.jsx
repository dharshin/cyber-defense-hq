import { Component } from 'react'
import { STORAGE_KEY } from '../../context/AgentContext'
import { IPAD_STORAGE_OVERRIDE_KEY } from '../../utils/deviceDetection'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Application render error:', error, info)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(IPAD_STORAGE_OVERRIDE_KEY)
    } catch {
      // ignore storage errors
    }
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#070b14] text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full rounded-3xl border border-cyan-500/30 bg-[#0d1322] p-6 text-center space-y-4 shadow-2xl">
            <div className="text-4xl">🛡️</div>
            <h1 className="text-xl font-cyber font-bold text-white">
              HQ System Glitch Detected
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Something went wrong while loading your dashboard. You can reload the page, or reset saved browser data if the issue persists.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold cursor-pointer"
              >
                Reload HQ
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-xs font-bold cursor-pointer"
              >
                Reset Saved Data &amp; Reload
              </button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
