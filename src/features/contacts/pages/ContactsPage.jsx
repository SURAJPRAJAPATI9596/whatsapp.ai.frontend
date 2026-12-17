import {
  BriefcaseBusiness,
  Mail,
  MessageSquareText,
  Phone,
  Plus,
  ShieldCheck,
} from 'lucide-react'
import { PageHeader } from '../../../components/common/PageHeader'

const contacts = [
  { name: 'Rina Patel', role: 'Operations Lead', phone: '+1 (415) 555-0192', email: 'rina@conversa.ai', tags: ['Priority', 'VIP'], status: 'Ready' },
  { name: 'Maya Gomez', role: 'Client Success', phone: '+1 (212) 555-0147', email: 'maya@conversa.ai', tags: ['Warm lead'], status: 'Follow up' },
  { name: 'David Chen', role: 'Product Manager', phone: '+1 (646) 555-0165', email: 'david@conversa.ai', tags: ['Team'], status: 'Active' },
  { name: 'Kaitlyn Ross', role: 'Advisor', phone: '+1 (310) 555-0198', email: 'kaitlyn@conversa.ai', tags: ['Partner'], status: 'Syncing' },
]

export function ContactsPage() {
  return (
    <>
      <PageHeader
        description="Keep the people you connect with organized."
        title="Contacts"
      />

      <div className="contacts-grid">
        <section className="card panel-card contact-summary-card">
          <div className="card-header spacing-row">
            <div>
              <p className="section-label">Contacts</p>
              <h3 className="card-title">People overview</h3>
            </div>
            <button className="button button--primary button--small" type="button">
              <Plus size={14} /> Add contact
            </button>
          </div>

          <div className="summary-metrics">
            <div className="metric-box">
              <span>327</span>
              <small>Total</small>
            </div>
            <div className="metric-box">
              <span>19</span>
              <small>New this month</small>
            </div>
            <div className="metric-box">
              <span>104</span>
              <small>VIPs</small>
            </div>
          </div>
        </section>

        <section className="card panel-card contacts-list-card">
          <div className="card-header">
            <div>
              <p className="section-label">Directory</p>
              <h3 className="card-title">Recently active</h3>
            </div>
          </div>

          <div className="contacts-list">
            {contacts.map(({ email, name, phone, role, status, tags }) => (
              <article className="contact-card" key={name}>
                <div className="contact-card-top">
                  <div className="avatar avatar--large">{name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
                  <div>
                    <h4>{name}</h4>
                    <p>{role}</p>
                  </div>
                  <span className="status-pill status-pill--neutral">{status}</span>
                </div>

                <div className="contact-details">
                  <span><Phone size={14} /> {phone}</span>
                  <span><Mail size={14} /> {email}</span>
                </div>

                <div className="tag-row">
                  {tags.map((tag) => (
                    <span className="tag" key={tag}>{tag}</span>
                  ))}
                </div>

                <div className="contact-actions">
                  <button className="button button--secondary button--small" type="button">
                    <MessageSquareText size={14} /> Message
                  </button>
                  <button className="button button--secondary button--small" type="button">
                    <ShieldCheck size={14} /> Safe
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card panel-card contacts-brief-card">
          <div className="card-header">
            <div>
              <p className="section-label">Workflows</p>
              <h3 className="card-title">Contact automations</h3>
            </div>
          </div>

          <div className="workflow-list">
            <div className="workflow-item">
              <div className="mini-icon"><BriefcaseBusiness size={15} /></div>
              <div>
                <strong>Client follow-up</strong>
                <span>Auto-send a friendly check-in 24 hours after a meeting.</span>
              </div>
            </div>
            <div className="workflow-item">
              <div className="mini-icon"><ShieldCheck size={15} /></div>
              <div>
                <strong>Safe replies</strong>
                <span>Require review before sending financial or sensitive updates.</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
