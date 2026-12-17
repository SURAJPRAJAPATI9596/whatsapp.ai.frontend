import {
  BellRing,
  Bot,
  Check,
  FileText,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { PageHeader } from '../../../components/common/PageHeader'

const instructionOptions = ['Friendly but professional', 'Short and confident', 'Concise summaries', 'Warm and personal']

const automationToggles = [
  { label: 'Auto-reply when no direct answer is available', enabled: true },
  { label: 'Summarize long WhatsApp threads', enabled: true },
  { label: 'Use safe defaults before sending billing info', enabled: false },
]

export function AiInstructionsPage() {
  return (
    <>
      <PageHeader
        description="Shape how your assistant communicates."
        title="AI Instructions"
      />

      <div className="instructions-layout">
        <section className="card panel-card instructions-editor-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Behavior profile</p>
              <h3 className="card-title">Assistant tone</h3>
            </div>
            <div className="status-pill status-pill--success">Enabled</div>
          </div>

          <label className="field">
            <span>System instructions</span>
            <textarea
              className="textarea"
              rows={7}
              defaultValue="You are Conversa, a helpful, warm, and professional WhatsApp assistant. Reply with short, clear messages, confirm details when needed, and keep a natural tone without sounding robotic. Prioritize clarity, privacy, and process safety."
            />
          </label>

          <div className="chip-row">
            {instructionOptions.map((option) => (
              <button className="chip" key={option} type="button">
                {option}
              </button>
            ))}
          </div>

          <div className="inline-actions">
            <button className="button button--primary" type="button">
              <Check size={14} /> Save instructions
            </button>
            <button className="button button--secondary" type="button">
              <Wand2 size={14} /> Preview
            </button>
          </div>
        </section>

        <section className="card panel-card instruction-settings-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Guardrails</p>
              <h3 className="card-title">Safety rules</h3>
            </div>
            <span className="badge badge--neutral">2 active</span>
          </div>

          <div className="toggle-list">
            {automationToggles.map(({ enabled, label }) => (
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

        <section className="card panel-card instruction-summary-card">
          <div className="card-header">
            <div>
              <p className="section-label">Live checks</p>
              <h3 className="card-title">Assistant health</h3>
            </div>
          </div>

          <div className="status-stack">
            <div className="status-item">
              <div className="mini-icon mini-icon--green"><Bot size={15} /></div>
              <div>
                <strong>Reply quality</strong>
                <span>High confidence — context-aware suggestions enabled.</span>
              </div>
            </div>
            <div className="status-item">
              <div className="mini-icon"><ShieldCheck size={15} /></div>
              <div>
                <strong>Privacy guard</strong>
                <span>Private info filtering is active before sending.</span>
              </div>
            </div>
            <div className="status-item">
              <div className="mini-icon"><BellRing size={15} /></div>
              <div>
                <strong>Notifications</strong>
                <span>Urgent requests are flagged before automated replies.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card panel-card instruction-template-card">
          <div className="card-header">
            <div>
              <p className="section-label">Prompt templates</p>
              <h3 className="card-title">Quick start library</h3>
            </div>
          </div>

          <div className="template-list">
            <div className="template-item">
              <FileText size={15} />
              <span>Follow-up after onboarding</span>
            </div>
            <div className="template-item">
              <Sparkles size={15} />
              <span>Warm reminder with clear CTA</span>
            </div>
            <div className="template-item">
              <ShieldCheck size={15} />
              <span>Confirmation for scheduling changes</span>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
