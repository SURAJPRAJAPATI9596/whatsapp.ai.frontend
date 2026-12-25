import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  ContactRound,
  MessageCircle,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { useWhatsapp } from '../../auth/hooks/useWhatsapp'
import {
  createReview,
  deleteReview,
  fetchReviews,
  updateReview,
} from '../services/reviewService'
import { HOME_DEMO_DATA } from '../data/homeDemoData'
import { HOME_SOCIAL_LINKS } from '../data/homeFooterConfig'
import { HOME_LEGAL_DOCUMENTS } from '../data/homeLegalDrafts'
import { LoadingDots } from '../../../components/common/LoadingDots'
import './HomePage.css'

const currentYear = new Date().getFullYear()

const workflowSteps = [
  {
    icon: MessageCircle,
    title: 'Message arrives',
    description: 'A contact sends a WhatsApp message.',
  },
  {
    icon: MessagesSquare,
    title: 'Context is read',
    description: 'The conversation helps shape a relevant response.',
  },
  {
    icon: ShieldCheck,
    title: 'Your preferences apply',
    description: 'Tone and contact-specific instructions guide the reply.',
  },
  {
    icon: Sparkles,
    title: 'A reply is generated',
    description: 'The assistant prepares a response in your chosen style.',
  },
  {
    icon: Check,
    title: 'Reply or hand off',
    description: 'AI responds in its mode or hands the chat back to you.',
  },
]

const featureItems = [
  {
    icon: MessagesSquare,
    title: 'One inbox for WhatsApp chats',
    description:
      'Search conversations, view message history, and see which chats are handled by AI or need your attention.',
  },
  {
    icon: Bot,
    title: 'Replies shaped by your instructions',
    description:
      'Set your preferred tone, language, response length, and personal context for AI-assisted replies.',
  },
  {
    icon: ContactRound,
    title: 'Different preferences by contact',
    description:
      'Add individual rules for contacts or groups when one communication style does not fit every chat.',
  },
  {
    icon: UserRound,
    title: 'A clear path back to you',
    description:
      'Switch a chat to manual replies or take over when the assistant hands off a conversation.',
  },
]

const faqs = [
  {
    question: 'How do I connect WhatsApp?',
    answer:
      'Open the connection screen, scan its QR code with WhatsApp Linked Devices, then return to your inbox.',
  },
  {
    question: 'Can I control how replies are handled?',
    answer:
      'Yes. The inbox shows AI-response and handoff modes, and supports manual replies when AI-response is not handling the chat.',
  },
  {
    question: 'Can I set different reply preferences for a contact?',
    answer:
      'Yes. AI Personalization includes contact-specific rules for a selected contact or WhatsApp group.',
  },
]

const socialIcons = {
  x: X,
}

function HomeSectionHeading({ children, description, eyebrow, id, title }) {
  return (
    <div className="home-section-heading">
      <p className="home-section-kicker">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
      {children}
    </div>
  )
}

export function DashboardPage() {
  const [openFaq, setOpenFaq] = useState(0)
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsError, setReviewsError] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [isEditingReview, setIsEditingReview] = useState(false)
  const [isSavingReview, setIsSavingReview] = useState(false)
  const {
    activeUsersCount,
    isLoggedIn,
    socketConnected,
  } = useWhatsapp()
  const myReview = reviews.find((review) => review.isMine)
  const loadReviews = async (showLoading = true) => {
    if (showLoading) {
      setReviewsLoading(true)
      setReviewsError('')
    }
    try {
      setReviews(await fetchReviews())
    } catch (error) {
      setReviewsError(error.message || 'Unable to load reviews.')
    } finally {
      setReviewsLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    fetchReviews(controller.signal)
      .then((result) => setReviews(result))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setReviewsError(error.message || 'Unable to load reviews.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setReviewsLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const handleEditReview = () => {
    setReviewRating(myReview.rating)
    setReviewText(myReview.text)
    setIsEditingReview(true)
  }

  const handleSaveReview = async (event) => {
    event.preventDefault()
    setIsSavingReview(true)
    setReviewsError('')
    try {
      if (myReview) {
        await updateReview(myReview.id, { rating: reviewRating, text: reviewText })
        toast.success('Review updated.')
      } else {
        await createReview({ rating: reviewRating, text: reviewText })
        toast.success('Review submitted.')
      }
      setIsEditingReview(false)
      setReviewText('')
      setReviewRating(5)
      await loadReviews()
    } catch (error) {
      setReviewsError(error.message || 'Unable to save your review.')
    } finally {
      setIsSavingReview(false)
    }
  }

  const handleDeleteReview = async () => {
    if (!myReview || !window.confirm('Delete your review?')) {
      return
    }
    setReviewsError('')
    try {
      await deleteReview(myReview.id)
      setReviewText('')
      setReviewRating(5)
      setIsEditingReview(false)
      toast.success('Review deleted.')
      await loadReviews()
    } catch (error) {
      setReviewsError(error.message || 'Unable to delete your review.')
    }
  }

  return (
    <div className="home-page">
      <section
        aria-labelledby="home-title"
        className="home-hero"
        id="home-about"
      >
        <div className="home-hero-copy">
          <p className="home-kicker">Conversa · WhatsApp assistant</p>
          <h1 id="home-title">Thoughtful replies, right in your WhatsApp workflow.</h1>
          <p className="home-hero-description">
            Connect your account, set the way you want to communicate, and manage
            AI-assisted replies alongside your WhatsApp conversations.
          </p>
          <div className="home-hero-actions">
            <Link
              className="button button--primary"
              to={isLoggedIn ? '/inbox' : '/whatsapp/connect'}
            >
              {isLoggedIn ? 'Open inbox' : 'Connect WhatsApp'}
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
            <a className="button button--secondary" href="#home-workflow">
              See how it works
            </a>
          </div>
        </div>

        <aside
          aria-label="Illustrative example conversation, not a live chat"
          className="home-chat-preview"
        >
          <div className="home-preview-topbar">
            <div className="home-preview-contact">
              <span aria-hidden="true" className="home-preview-avatar">
                <UserRound size={16} />
              </span>
              <span className="home-preview-contact-copy">
                <strong>{HOME_DEMO_DATA.conversation.contact}</strong>
                <span>Example conversation</span>
              </span>
            </div>
            <span className="home-demo-label">Demo</span>
          </div>
          <div className="home-preview-messages">
            <div className="home-preview-bubble home-preview-bubble--incoming">
              {HOME_DEMO_DATA.conversation.incoming}
            </div>
            <span className="home-preview-ai-note">
              <Sparkles aria-hidden="true" size={13} />
              Example AI reply
            </span>
            <div className="home-preview-bubble home-preview-bubble--outgoing">
              {HOME_DEMO_DATA.conversation.response}
            </div>
          </div>
          <p className="home-preview-caption">
            Illustrative sample only. This is not a real chat or generated response.
          </p>
        </aside>
      </section>

      <section
        aria-labelledby="home-workflow-title"
        className="home-section"
        id="home-workflow"
      >
        <HomeSectionHeading
          description="Each stage is shaped by the conversation and your saved preferences."
          eyebrow="The reply flow"
          id="home-workflow-title"
          title="From incoming message to considered response"
        />
        <ol aria-labelledby="home-workflow-title" className="home-workflow-list">
          {workflowSteps.map(({ description, icon: Icon, title }) => (
            <li className="home-workflow-step" key={title}>
              <span aria-hidden="true" className="home-workflow-icon">
                <Icon size={18} />
              </span>
              <span className="home-workflow-step-copy">
                <strong>{title}</strong>
                <span>{description}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="home-features-title"
        className="home-section"
        id="home-features"
      >
        <HomeSectionHeading
          description="Tools already available in Conversa."
          eyebrow="In the workspace"
          id="home-features-title"
          title="Made for everyday WhatsApp conversations"
        />
        <div className="home-features-grid">
          {featureItems.map(({ description, icon: Icon, title }) => (
            <article className="home-feature" key={title}>
              <span aria-hidden="true" className="home-feature-icon">
                <Icon size={16} />
              </span>
              <div className="home-feature-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="home-reviews-title"
        className="home-section"
        id="home-reviews"
      >
        <div className="home-section-heading home-section-heading--reviews">
          <HomeSectionHeading
            description="Reviews shared by Conversa users."
            eyebrow="Reviews"
            id="home-reviews-title"
            title="What users think"
          />
          <span className="home-review-auth-note">One review per account</span>
        </div>
        {reviewsError && (
          <p className="home-review-error" role="alert">
            {reviewsError}
          </p>
        )}
        {reviewsLoading ? (
          <div className="home-review-empty" role="status">
            <LoadingDots />
            <span>Loading reviews…</span>
          </div>
        ) : (
          <div className="home-reviews-grid">
            {reviews.length ? (
              reviews.map(({ id, isMine, rating, reviewer, text }) => (
                <article className="home-review" key={id}>
                  <div className="home-review-meta">
                    <span aria-hidden="true" className="home-review-avatar">
                      {reviewer.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="home-review-person">
                      <strong>{reviewer}</strong>
                      <span>{isMine ? 'Your review' : 'Conversa user'}</span>
                    </span>
                  </div>
                  <div
                    aria-label={`${rating} out of 5 stars`}
                    className="home-review-stars"
                    role="img"
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        aria-hidden="true"
                        className={index < rating ? '' : 'home-review-star--empty'}
                        fill={index < rating ? 'currentColor' : 'none'}
                        key={index}
                        size={13}
                      />
                    ))}
                  </div>
                  <blockquote>{text}</blockquote>
                </article>
              ))
            ) : (
              <p className="home-review-empty">
                No reviews yet. Be the first to share your experience.
              </p>
            )}
          </div>
        )}
        <div className="home-review-editor">
          {myReview && !isEditingReview ? (
            <div className="home-review-actions">
              <span>You’ve already shared a review.</span>
              <button className="button button--secondary button--small" onClick={handleEditReview} type="button">
                Edit review
              </button>
              <button className="button button--secondary button--small" onClick={handleDeleteReview} type="button">
                Delete review
              </button>
            </div>
          ) : (
            <form className="home-review-form" onSubmit={handleSaveReview}>
              <label>
                <span>Rating</span>
                <select
                  onChange={(event) => setReviewRating(Number(event.target.value))}
                  value={reviewRating}
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} {rating === 1 ? 'star' : 'stars'}
                    </option>
                  ))}
                </select>
              </label>
              <label className="home-review-form-text">
                <span>{myReview ? 'Edit your review' : 'Write a review'}</span>
                <textarea
                  maxLength={1500}
                  minLength={1}
                  onChange={(event) => setReviewText(event.target.value)}
                  placeholder="Share your experience with Conversa"
                  required
                  rows={3}
                  value={reviewText}
                />
              </label>
              <div className="home-review-form-actions">
                {myReview && (
                  <button
                    className="button button--secondary button--small"
                    onClick={() => setIsEditingReview(false)}
                    type="button"
                  >
                    Cancel
                  </button>
                )}
                <button
                  className="button button--primary button--small"
                  disabled={isSavingReview}
                  type="submit"
                >
                  {isSavingReview ? 'Saving…' : myReview ? 'Save changes' : 'Submit review'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section
        aria-labelledby="home-active-users-title"
        className="home-section"
        id="home-active-users"
      >
        <div className="home-active-users">
          <strong className="home-active-users-count">
            {socketConnected && activeUsersCount !== null ? activeUsersCount : '—'}
          </strong>
          <span className="home-active-users-copy">
            <strong id="home-active-users-title">Active users</strong>
            <span>
              {socketConnected
                ? 'Currently connected Conversa accounts.'
                : 'Live count will appear when the secure connection is available.'}
            </span>
          </span>
          <span
            aria-label={socketConnected ? 'Live count' : 'Count unavailable'}
            className="home-counter-status"
          >
            <span
              aria-hidden="true"
              className={`home-counter-indicator${socketConnected ? ' home-counter-indicator--live' : ''}`}
            />
            {socketConnected ? 'Live' : 'Unavailable'}
          </span>
        </div>
      </section>

      <section
        aria-labelledby="home-faq-title"
        className="home-section"
        id="home-faq"
      >
        <HomeSectionHeading
          description="A few practical details before you connect."
          eyebrow="Questions"
          id="home-faq-title"
          title="Frequently asked"
        />
        <div className="home-faq-list">
          {faqs.map(({ answer, question }, index) => (
            <details
              className="home-faq-item"
              key={question}
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  setOpenFaq(index)
                } else if (openFaq === index) {
                  setOpenFaq(-1)
                }
              }}
              open={openFaq === index}
            >
              <summary>
                {question}
                <ChevronDown aria-hidden="true" size={16} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-footer-brand">
          <div className="footer-brand-mark" aria-hidden="true">
            <img
              alt=""
              className="footer-logo-image"
              src="/brandLogo.png"
            />
          </div>
          <div>
            <strong>Conversa</strong>
            <p>
              Your AI WhatsApp assistant workspace. Connect your account, set
              your communication preferences, and manage AI-assisted replies
              alongside your WhatsApp conversations.
            </p>
          </div>
        </div>
        <nav aria-label="Home page links" className="home-footer-links">
          <div className="footer-link-group">
            <span className="footer-link-heading">Product</span>
            <a href="/dashboard">Home</a>
            <a href="#home-workflow">Features</a>
            <a href="/contacts">Contacts</a>
          </div>
          <div className="footer-link-group">
            <span className="footer-link-heading">Company</span>
            <a href="#home-about">About</a>
            <a href="#home-faq">Contact</a>
            <a href="/settings">Settings</a>
          </div>
          <div className="footer-link-group">
            <span className="footer-link-heading">Legal</span>
            <a href="#privacy-policy">Privacy Policy</a>
            <a href="#terms-and-conditions">Terms and Conditions</a>
          </div>
        </nav>
        <div className="home-footer-social">
          <span className="footer-social-heading">Follow us</span>
          <div className="footer-social-icons">
            {Object.entries(HOME_SOCIAL_LINKS).map(([key, url]) => {
              if (!url) return null
              const Icon = socialIcons[key]
              if (!Icon) return null
              return (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={key}
                  className="footer-social-link"
                >
                  <Icon aria-hidden="true" size={16} />
                </a>
              )
            })}
          </div>
        </div>
        <div className="home-footer-copyright">
          <p>
            &copy; {currentYear} Conversa. All rights reserved.
          </p>
        </div>
      </footer>
      <section aria-label="Legal drafts" className="home-legal-disclosures">
        {Object.entries(HOME_LEGAL_DOCUMENTS).map(([key, document]) => (
          <details
            className="home-legal-disclosure"
            key={key}
            id={key === 'privacy' ? 'privacy-policy' : 'terms-and-conditions'}
          >
            <summary>
              {document.title} · draft
              <ChevronDown aria-hidden="true" size={14} />
            </summary>
            <div className="home-legal-content">
              <p className="home-legal-status">{document.status}</p>
              {document.sections.map(({ text, title }) => (
                <section key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </section>
              ))}
            </div>
          </details>
        ))}
      </section>
    </div>
  )
}
