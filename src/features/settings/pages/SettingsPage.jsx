import {
  BellRing,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { PageHeader } from '../../../components/common/PageHeader'

const settingGroups = [
  { title: 'Automation', summary: 'Control how quickly AI can reply, escalate, or take action.', icon: Zap },
  { title: 'Privacy', summary: 'Protect personal data and sensitive information.', icon: Lock },
  { title: 'Notifications', summary: 'Choose how and when you are alerted.', icon: BellRing },
]

const toggles = [
  { label: 'AI reply assistant enabled', enabled: true },
  { label: 'Daily summary emails', enabled: true },
  { label: 'Prompt before sending sensitive updates', enabled: false },
  { label: 'Auto-create contact summaries', enabled: true },
]

export function SettingsPage() {
  return (
    <>
      <PageHeader
        description="Manage your workspace preferences."
        title="Settings"
      />

      <div className="settings-layout">
        <section className="card panel-card settings-overview-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Workspace</p>
              <h3 className="card-title">Preferences</h3>
            </div>
            <span className="badge badge--success">All synced</span>
          </div>

          <div className="settings-grid">
            {settingGroups.map(({ icon: Icon, summary, title }) => (
              <div className="setting-card" key={title}>
                <div className="mini-icon mini-icon--green"><Icon size={15} /></div>
                <div>
                  <strong>{title}</strong>
                  <span>{summary}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card panel-card settings-toggles-card">
          <div className="card-header">
            <div>
              <p className="section-label">Behavior</p>
              <h3 className="card-title">Your workspace settings</h3>
            </div>
          </div>

          <div className="toggle-list">
            {toggles.map(({ enabled, label }) => (
              <div className="toggle-row" key={label}>
                <div>
                  <strong>{label}</strong>
                </div>
                <button className={`toggle${enabled ? ' toggle--checked' : ''}`} type="button" aria-label={label}>
                  <span className="toggle-thumb" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card panel-card settings-security-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Security</p>
              <h3 className="card-title">Privacy check</h3>
            </div>
            <div className="mini-icon mini-icon--green"><ShieldCheck size={15} /></div>
          </div>

          <div className="security-status">
            <div>
              <strong>Safe by default</strong>
              <span>Private details are filtered before AI drafts are sent.</span>
            </div>
            <button className="button button--secondary button--small" type="button">
              <Sparkles size={14} /> Review policy
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
