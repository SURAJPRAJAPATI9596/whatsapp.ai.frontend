import {
  Bot,
  Check,
  ChevronDown,
  ContactRound,
  Lock,
  MessageSquareText,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { useState } from 'react'

const featureItems = [
  {
    icon: Sparkles,
    title: 'AI-Powered Replies',
    description: 'Generate relevant, natural responses based on message context and recent conversation signals.',
  },
  {
    icon: MessagesSquare,
    title: 'Smart Inbox',
    description: 'View and manage your WhatsApp conversations from one clean, centralized workspace.',
  },
  {
    icon: ContactRound,
    title: 'Contact Management',
    description: 'Organize contacts and keep individual preferences, relationships and communication habits in view.',
  },
  {
    icon: Bot,
    title: 'Custom AI Instructions',
    description: 'Define how your assistant speaks, what tone it uses and how it responds to different situations.',
  },
  {
    icon: Wand2,
    title: 'Message Studio',
    description: 'Draft tailored messages for follow-ups, confirmations, onboarding and other common workflows.',
  },
  {
    icon: ShieldCheck,
    title: 'Automation Controls',
    description: 'Decide when AI helps, when to pause it and when manual control is the better option.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Connect WhatsApp',
    description: 'Open the connection section, generate the QR code and scan it using WhatsApp’s Linked Devices option.',
  },
  {
    number: '02',
    title: 'Configure Your Assistant',
    description: 'Set your preferred tone, add personal context where helpful and define AI instructions for your workflow.',
  },
  {
    number: '03',
    title: 'Manage Conversations',
    description: 'Open the Inbox, review incoming messages and generate AI suggestions before sending or editing them.',
  },
  {
    number: '04',
    title: 'Take Control',
    description: 'Turn AI on or off, manage contact-specific preferences and switch to manual replies whenever needed.',
  },
]

const faqs = [
  {
    question: 'What is Conversa?',
    answer: 'Conversa is a personal WhatsApp AI assistant designed to help you manage conversations, generate natural replies and keep messaging organized from one workspace.',
  },
  {
    question: 'How do I connect my WhatsApp account?',
    answer: 'Use the WhatsApp connection flow in the app, generate the QR code and scan it with WhatsApp from the Linked Devices section on your phone.',
  },
  {
    question: 'Does Conversa automatically send replies?',
    answer: 'Not by default. AI support can be enabled or disabled by the user, and generated responses should be reviewed before sending when appropriate.',
  },
  {
    question: 'Can I edit AI-generated replies?',
    answer: 'Yes. The interface is designed so you can review, adjust and send the final message yourself.',
  },
  {
    question: 'Can I disable AI for specific contacts?',
    answer: 'This is part of the intended workflow. Contact-specific preferences and manual control are part of the product experience.',
  },
  {
    question: 'Does Conversa require an internet connection?',
    answer: 'Yes, it depends on the WhatsApp and AI service connectivity available in your environment, so an active internet connection is typically required.',
  },
  {
    question: 'Is Conversa an official WhatsApp product?',
    answer: 'No. Conversa uses an unofficial WhatsApp Web integration through whatsapp-web.js and is therefore subject to WhatsApp’s terms and applicable platform policies.',
  },
  {
    question: 'Can I disconnect my WhatsApp account?',
    answer: 'Yes. The app is designed to support reconnecting or disconnecting your linked WhatsApp account as needed.',
  },
]

const terms = [
  {
    title: 'Acceptance of Terms',
    content: 'By using Conversa, you agree to the terms described here for personal messaging assistance and workflow support.',
  },
  {
    title: 'WhatsApp Account Connection',
    content: 'Users are responsible for their own WhatsApp account access, device pairing and compliance with WhatsApp policies.' ,
  },
  {
    title: 'Responsible Use',
    content: 'Conversa must not be used for spam, harassment, misleading messages or unlawful communications.',
  },
  {
    title: 'AI-Generated Content',
    content: 'AI-generated messages may be useful but can contain mistakes, missing context or awkward phrasing. Review before sending when appropriate.',
  },
  {
    title: 'User Responsibility',
    content: 'You remain responsible for the final content you send, the contact list you manage and the decisions you make with AI suggestions.',
  },
  {
    title: 'Privacy and Personal Data',
    content: 'Conversa should only use personal information when relevant to the task at hand, and users are expected to review and manage content carefully.',
  },
  {
    title: 'Third-Party Services',
    content: 'WhatsApp and AI service availability depend on third-party providers, platform rules and connectivity conditions.',
  },
  {
    title: 'Service Availability and Limitations',
    content: 'The app may be affected by changes in WhatsApp integrations, platform restrictions, service outages or other external conditions.',
  },
  {
    title: 'Changes to Terms',
    content: 'The application may update these terms over time. This draft is informational and not a legal certification.',
  },
  {
    title: 'Contact Information',
    content: 'For questions, contact the developer listed on the Home page. Use the information provided here as a placeholder for future follow-up.',
  },
]

const techStack = ['React', 'Node.js', 'Express.js', 'MongoDB', 'WhatsApp Web integration', 'AI integration']

const footerLinks = [
  { label: 'About the Developer', href: '#developer' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Terms and Conditions', href: '#terms' },
]

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

export function DashboardPage() {
  const [openFaq, setOpenFaq] = useState(0)
  const [showTerms, setShowTerms] = useState(false)

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <span className="hero-badge">Personal AI WhatsApp assistant</span>
          <h1>Your WhatsApp. Your Assistant. Your Control.</h1>
          <p>
            Conversa is your personal AI-powered WhatsApp assistant that helps you
            manage conversations, generate natural replies and automate everyday
            messaging while keeping you in control.
          </p>

          <div className="hero-actions">
            <a className="button button--primary" href="#features">
              Explore Features
            </a>
            <a className="button button--secondary" href="#how-it-works">
              Get Started
            </a>
          </div>

          <div className="hero-meta">
            <span><Check size={14} /> WhatsApp-ready</span>
            <span><Check size={14} /> AI-assisted</span>
            <span><Check size={14} /> User-controlled</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Conversa messaging preview">
          <div className="mockup-card">
            <div className="mockup-header">
              <span className="mockup-dot" />
              <span className="mockup-dot" />
              <span className="mockup-dot" />
            </div>

            <div className="mockup-body">
              <aside className="mockup-sidebar">
                <div className="mockup-avatar">C</div>
                <div className="mockup-thread active">
                  <span>Rina</span>
                  <small>2 new</small>
                </div>
                <div className="mockup-thread">
                  <span>Maya</span>
                </div>
              </aside>

              <div className="mockup-chat">
                <div className="chat-header-row">
                  <strong>Rina Patel</strong>
                  <span>Online</span>
                </div>

                <div className="chat-bubble-row">
                  <div className="chat-bubble them">Hi! I wanted to follow up on the design notes.</div>
                </div>
                <div className="chat-bubble-row self">
                  <div className="chat-bubble me">Absolutely — I’ll send an updated version soon.</div>
                </div>
                <div className="ai-suggestion">
                  <Sparkles size={14} /> AI suggested reply
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section" id="about">
        <SectionHeading
          description="Conversa is built to make everyday communication easier without removing your control."
          eyebrow="About Conversa"
          title="What is Conversa?"
        />

        <div className="about-grid">
          <div className="about-copy">
            <p>
              Conversa is a personal WhatsApp AI assistant designed to make everyday
              communication easier. It connects with your WhatsApp account and helps you
              understand incoming messages, generate context-aware replies and manage
              conversations from one centralized workspace.
            </p>
          </div>

          <div className="about-points">
            {[
              'Personal AI assistant',
              'Context-aware message generation',
              'Natural human-like replies',
              'Centralized conversation management',
              'User-controlled automation',
            ].map((item) => (
              <div className="point-pill" key={item}>
                <Check size={14} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section" id="features">
        <SectionHeading
          description="Everything you need to manage conversations with clarity and confidence."
          eyebrow="Features"
          title="Everything you need to manage conversations"
        />

        <div className="feature-grid">
          {featureItems.map(({ description, icon: Icon, title }) => (
            <article className="feature-card" key={title}>
              <div className="feature-icon">
                <Icon aria-hidden="true" size={18} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="how-it-works">
        <SectionHeading
          description="A simple flow that keeps you in charge from day one."
          eyebrow="How it works"
          title="Get started in a few simple steps"
        />

        <div className="steps-grid">
          {steps.map(({ description, number, title }) => (
            <div className="step-card" key={number}>
              <div className="step-badge">{number}</div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section" id="developer">
        <SectionHeading
          description="Built with practical software thinking and a focus on everyday user control."
          eyebrow="About the Developer"
          title="Built by a Developer, for Smarter Communication"
        />

        <div className="developer-card">
          <div className="developer-avatar">SP</div>
          <div className="developer-copy">
            <p className="developer-intro">Name: Suraj Prajapati</p>
            <p>
              I&apos;m a BCA student and aspiring Full-Stack Developer with a strong
              interest in backend development and building practical software
              applications.
            </p>
            <p>
              I created Conversa to explore how AI can make everyday communication more
              convenient while keeping users in control.
            </p>
            <div className="tech-stack">
              {techStack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="developer-links">
              <span className="placeholder-link">GitHub placeholder</span>
              <span className="placeholder-link">LinkedIn placeholder</span>
              <span className="placeholder-link">Portfolio placeholder</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section" id="privacy">
        <SectionHeading
          description="Your messaging workflow should stay useful, transparent and under your control."
          eyebrow="Privacy and safety"
          title="Your Account, Your Control"
        />

        <div className="privacy-grid">
          <div className="privacy-copy">
            <ul>
              <li>Users connect their own WhatsApp account.</li>
              <li>Users control when AI assistance is enabled.</li>
              <li>Users can review and edit AI-generated responses.</li>
              <li>Users can exclude specific contacts.</li>
              <li>Users can switch to manual messaging.</li>
              <li>Personal information should only be used when relevant.</li>
            </ul>
          </div>
          <div className="privacy-note">
            <Lock size={18} />
            <p>
              This application uses an unofficial WhatsApp Web integration through
              whatsapp-web.js and is subject to WhatsApp&apos;s terms and applicable policies.
              It does not claim formal security certifications or privacy guarantees beyond
              the product&apos;s intended workflow and user controls.
            </p>
          </div>
        </div>
      </section>

      <section className="home-section" id="terms">
        <SectionHeading
          description="A readable informational draft designed to be clear and easy to review."
          eyebrow="Terms and Conditions"
          title="Terms and Conditions"
        />

        <div className="terms-summary">
          <div>
            <p>Effective date: TBD</p>
            <p>
              This is an informational draft, not a guarantee of legal compliance. Please
              review and update language before production use.
            </p>
          </div>
          <button className="button button--primary" onClick={() => setShowTerms(true)} type="button">
            View complete terms
          </button>
        </div>
      </section>

      <section className="home-section" id="faq">
        <SectionHeading
          description="Simple answers for common questions about how the experience works."
          eyebrow="FAQ"
          title="Frequently Asked Questions"
        />

        <div className="faq-list">
          {faqs.map(({ answer, question }, index) => (
            <div
              className={`faq-item${openFaq === index ? ' faq-item--open' : ''}`}
              key={question}
            >
              <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} type="button">
                <span>{question}</span>
                <ChevronDown size={16} />
              </button>
              {openFaq === index && <p>{answer}</p>}
            </div>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <div className="footer-brand">
          <div className="brand-mark brand-mark--footer">
            <MessageSquareText size={18} />
          </div>
          <div>
            <strong>Conversa</strong>
            <p>Your WhatsApp. Your Assistant. Your Control.</p>
          </div>
        </div>

        <div className="footer-links">
          {footerLinks.map(({ href, label }) => (
            <a href={href} key={label}>{label}</a>
          ))}
        </div>

        <div className="footer-meta">
          <span>Privacy information placeholder</span>
          <span>GitHub placeholder</span>
          <span>© 2026 Conversa. Built with curiosity and code.</span>
        </div>
      </footer>

      {showTerms && (
        <div className="modal-backdrop" onClick={() => setShowTerms(false)} role="dialog" aria-modal="true">
          <div className="modal terms-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2>Terms and Conditions</h2>
              <button className="icon-button" onClick={() => setShowTerms(false)} type="button" aria-label="Close terms and conditions">
                ×
              </button>
            </div>
            <div className="modal-body terms-modal-body">
              {terms.map(({ content, title }) => (
                <div className="terms-block" key={title}>
                  <h3>{title}</h3>
                  <p>{content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
