import { ArrowRight, Check, Copy, Sparkles, Wand2 } from 'lucide-react'
import { PageHeader } from '../../../components/common/PageHeader'

const promptTemplates = ['Quick follow-up', 'Friendly reminder', 'Milestone update', 'Appointment confirmation']

export function MessageStudioPage() {
  return (
    <>
      <PageHeader
        description="A focused workspace for preparing messages."
        title="Message Studio"
      />

      <div className="studio-layout">
        <section className="card panel-card studio-editor-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Composer</p>
              <h3 className="card-title">Create new message</h3>
            </div>
            <span className="badge badge--neutral">Draft</span>
          </div>

          <div className="field set-spacing">
            <label htmlFor="recipient">Recipient</label>
            <select className="input select" id="recipient" name="recipient">
              <option>Rina Patel</option>
              <option>Maya Gomez</option>
              <option>David Chen</option>
            </select>
          </div>

          <div className="field set-spacing">
            <label htmlFor="prompt">Message prompt</label>
            <textarea
              className="textarea"
              id="prompt"
              rows={6}
              defaultValue="Draft a warm but concise follow-up after a successful onboarding call. Mention the updated timeline and invite the next step."
            />
          </div>

          <div className="chip-row">
            {promptTemplates.map((template) => (
              <button className="chip" key={template} type="button">
                {template}
              </button>
            ))}
          </div>

          <div className="inline-actions">
            <button className="button button--primary" type="button">
              <Sparkles size={14} /> Generate reply
            </button>
            <button className="button button--secondary" type="button">
              <Wand2 size={14} /> Use template
            </button>
          </div>
        </section>

        <section className="card panel-card studio-preview-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Preview</p>
              <h3 className="card-title">AI-generated draft</h3>
            </div>
            <div className="header-actions-inline">
              <button className="icon-button" type="button" aria-label="Copy draft">
                <Copy size={15} />
              </button>
            </div>
          </div>

          <div className="message-preview-card">
            <div className="message-preview-header">
              <span className="badge badge--success">Ready</span>
              <span className="preview-signal">2 min ago</span>
            </div>
            <p>
              Hi Rina, thanks again for the call. I’ve updated the timeline and shared the revised notes with the team. Please let me know if you want to lock in the next milestone for Friday afternoon.
            </p>
            <div className="preview-footer">
              <span><Check size={14} /> Personalized</span>
              <button className="link-button" type="button">
                Send now <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
