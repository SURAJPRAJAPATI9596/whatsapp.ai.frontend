import {
  Activity,
  AlertCircle,
  Bot,
  Check,
  FileText,
  LoaderCircle,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useBlocker } from 'react-router-dom'
import { PageHeader } from '../../../components/common/PageHeader'
import { LoadingDots } from '../../../components/common/LoadingDots'
import { useWhatsapp } from '../../auth/hooks/useWhatsapp'
import { fetchContacts } from '../../contacts/services/contactService'
import {
  createEmptyAiProfile,
  createProfileId,
  normalizeAiProfile,
} from '../services/aiProfile'
import {
  PersonalizationField,
  PersonalizationSection,
  TagInput,
} from '../components/PersonalizationFields'

const tones = [
  'Auto',
  'Friendly',
  'Professional',
  'Casual',
  'Polite',
  'Confident',
  'Warm and Personal',
]
const replyLengths = ['Auto', 'Very Short', 'Short', 'Balanced', 'Detailed']
const languagePreferences = [
  'English',
  'Hindi',
  'Hinglish',
  "Match Sender's Language",
  'Custom',
]
const emojiOptions = ['Auto', 'Never', 'Occasionally', 'Frequently']
const formalityOptions = ['Casual', 'Balanced', 'Formal']
const relationshipOptions = [
  'Friend',
  'Family',
  'Recruiter',
  'Colleague',
  'Classmate',
  'Teacher / Professor',
  'Client',
  'Other',
]
const projectStatuses = ['Planning', 'In Progress', 'Completed']
const unknownAnswerOptions = [
  {
    value: 'respond_honestly',
    label: 'Respond honestly that the information is unavailable',
  },
  { value: 'ask_me', label: 'Ask me before replying' },
  { value: 'cautious_response', label: 'Give a cautious response based on context' },
]
const lookingForOptions = [
  'Internship',
  'Job opportunities',
  'Clients',
  'Collaboration',
  'Mentorship',
  'Learning resources',
  'Other',
]
const quickInstructions = [
  {
    label: 'Friendly but professional',
    tone: 'Friendly',
    instruction: 'Be friendly while staying professional.',
  },
  {
    label: 'Short and confident',
    tone: 'Confident',
    instruction: 'Keep replies concise and confident.',
  },
  {
    label: 'Concise summaries',
    tone: 'Professional',
    instruction: 'Summarize clearly and avoid unnecessary detail.',
  },
  {
    label: 'Warm and personal',
    tone: 'Warm and Personal',
    instruction: 'Use a warm, personal tone where appropriate.',
  },
]
const templates = [
  {
    icon: FileText,
    title: 'Follow-up after onboarding',
    instruction: 'Send a polite, concise follow-up and make the next step clear.',
  },
  {
    icon: Sparkles,
    title: 'Warm reminder with clear CTA',
    instruction: 'Keep reminders friendly and include a clear, respectful next step.',
  },
  {
    icon: ShieldCheck,
    title: 'Scheduling changes',
    instruction: 'Confirm scheduling details before promising a time or change.',
  },
]

const textControl = 'personalization-control'
const textareaControl = 'personalization-control personalization-control--textarea'

function TextInput({ autoComplete, onChange, placeholder, type = 'text', value }) {
  return (
    <input
      autoComplete={autoComplete}
      className={textControl}
      onChange={onChange}
      placeholder={placeholder}
      type={type}
      value={value}
    />
  )
}

function TextArea({ onChange, placeholder, rows = 3, value }) {
  return (
    <textarea
      className={textareaControl}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      value={value}
    />
  )
}

function SelectInput({ onChange, options, placeholder = 'Choose an option', value }) {
  return (
    <select className={textControl} onChange={onChange} value={value}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

function PermissionField({
  checked,
  label,
  onChange,
  description,
  disabled = false,
}) {
  return (
    <label className={`personalization-permission${disabled ? ' personalization-permission--disabled' : ''}`}>
      <input checked={checked} disabled={disabled} onChange={onChange} type="checkbox" />
      <span>
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </label>
  )
}

function SectionGrid({ children }) {
  return <div className="personalization-grid">{children}</div>
}

const copyProfile = (profile) => JSON.parse(JSON.stringify(profile))

const isValidContactRule = (rule) =>
  rule.enabled !== false &&
  Boolean(rule.contactId && rule.relationship && rule.preferredTone && rule.replyLength) &&
  (rule.relationship !== 'Other' || Boolean(rule.otherRelationship?.trim()))

export function AiInstructionsPage({
  initialProfile,
  onLoadProfile,
  onSaveProfile,
  onGeneratePreview,
}) {
  const { isLoggedIn } = useWhatsapp()
  const [profile, setProfile] = useState(() =>
    normalizeAiProfile(initialProfile || createEmptyAiProfile()),
  )
  const [hasSavedProfile, setHasSavedProfile] = useState(Boolean(initialProfile))
  const [isDirty, setIsDirty] = useState(false)
  const [isLoadingProfile, setIsLoadingProfile] = useState(Boolean(onLoadProfile))
  const [loadError, setLoadError] = useState('')
  const [contacts, setContacts] = useState([])
  const [areContactsLoading, setAreContactsLoading] = useState(false)
  const [contactsError, setContactsError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [personalizedRepliesEnabled, setPersonalizedRepliesEnabled] = useState(false)
  const [activationMessage, setActivationMessage] = useState('')
  const [sampleMessage, setSampleMessage] = useState('')
  const [previewReply, setPreviewReply] = useState('')
  const [previewError, setPreviewError] = useState('')
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false)
  const blocker = useBlocker(isDirty)

  const aboutComplete = useMemo(() => {
    const about = profile.profile
    return Boolean(
      about.fullName.trim() &&
        about.preferredName.trim() &&
        about.role.trim() &&
        about.languages.length > 0 &&
        about.aboutMe.trim(),
    )
  }, [profile.profile])

  const communicationComplete = useMemo(() => {
    const communication = profile.communication
    return Boolean(
      communication.preferredTone &&
        communication.replyLength &&
        communication.languagePreference &&
        communication.emojiUsage &&
        communication.formality,
    )
  }, [profile.communication])

  const hasValidContactRule = profile.contactSettings.rules.some(isValidContactRule)
  const contactSettingsComplete =
    profile.contactSettings.useDefaultForAllContacts || hasValidContactRule
  const mandatorySectionsComplete =
    aboutComplete && communicationComplete && contactSettingsComplete

  const completionCount = [
    aboutComplete,
    communicationComplete,
    contactSettingsComplete,
  ].filter(Boolean).length

  const updateProfile = useCallback((updater) => {
    setProfile((current) =>
      typeof updater === 'function' ? updater(current) : updater,
    )
    setIsDirty(true)
    setSaveMessage('')
    setPreviewReply('')
    setPreviewError('')
  }, [])

  const updateSection = (section, field, value) => {
    updateProfile((current) => ({
      ...current,
      [section]: { ...current[section], [field]: value },
    }))
  }

  const updateArrayItem = (section, field, id, updates) => {
    updateProfile((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: current[section][field].map((item) =>
          item.id === id ? { ...item, ...updates } : item,
        ),
      },
    }))
  }

  const removeArrayItem = (section, field, id) => {
    updateProfile((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: current[section][field].filter((item) => item.id !== id),
      },
    }))
  }

  const loadContacts = useCallback(async (signal) => {
    if (signal?.aborted) {
      return
    }

    if (!isLoggedIn) {
      setContacts([])
      setContactsError('')
      setAreContactsLoading(false)
      return
    }

    setAreContactsLoading(true)
    setContactsError('')
    try {
      const result = await fetchContacts(signal)
      if (!signal?.aborted) {
        setContacts(result)
      }
    } catch (error) {
      if (!signal?.aborted) {
        setContactsError(error.message)
      }
    } finally {
      if (!signal?.aborted) {
        setAreContactsLoading(false)
      }
    }
  }, [isLoggedIn])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        return loadContacts(controller.signal)
      }
      return undefined
    })
    return () => controller.abort()
  }, [loadContacts])

  useEffect(() => {
    if (!onLoadProfile) {
      return undefined
    }

    const controller = new AbortController()
    Promise.resolve()
      .then(() => {
        if (!controller.signal.aborted) {
          setIsLoadingProfile(true)
          setLoadError('')
          return onLoadProfile(controller.signal)
        }
        return undefined
      })
      .then((savedProfile) => {
        if (!controller.signal.aborted) {
          if (savedProfile !== undefined) {
            setProfile(normalizeAiProfile(savedProfile))
            setHasSavedProfile(savedProfile !== null)
            setIsDirty(false)
          }
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(error.message || 'Unable to load your personalization profile.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingProfile(false)
        }
      })

    return () => controller.abort()
  }, [onLoadProfile])

  useEffect(() => {
    if (!isDirty) {
      return undefined
    }

    const warnBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [isDirty])

  const validateProfile = () => {
    const errors = {
      profile: {},
      communication: {},
      contactSettings: {},
      rules: {},
    }
    const about = profile.profile
    const communication = profile.communication

    if (!about.fullName.trim()) errors.profile.fullName = 'Enter your full name.'
    if (!about.preferredName.trim()) errors.profile.preferredName = 'Enter the name your assistant should use.'
    if (!about.role.trim()) errors.profile.role = 'Add your current role or profession.'
    if (!about.languages.length) errors.profile.languages = 'Add at least one language.'
    if (!about.aboutMe.trim()) errors.profile.aboutMe = 'Add a short description about yourself.'

    if (!communication.preferredTone) errors.communication.preferredTone = 'Choose a preferred tone.'
    if (!communication.replyLength) errors.communication.replyLength = 'Choose a reply length.'
    if (!communication.languagePreference) errors.communication.languagePreference = 'Choose a language preference.'
    if (!communication.emojiUsage) errors.communication.emojiUsage = 'Choose how often to use emojis.'
    if (!communication.formality) errors.communication.formality = 'Choose a formality level.'

    if (
      !profile.contactSettings.useDefaultForAllContacts &&
      !profile.contactSettings.rules.some(isValidContactRule)
    ) {
      errors.contactSettings.general =
        'Add and enable one complete contact rule, or choose default communication settings for all contacts.'

      for (const rule of profile.contactSettings.rules) {
        const ruleErrors = {}
        if (rule.enabled === false) continue
        if (!rule.contactId) ruleErrors.contactId = 'Select a contact or group.'
        if (!rule.relationship) ruleErrors.relationship = 'Choose the relationship.'
        if (!rule.preferredTone) ruleErrors.preferredTone = 'Choose a tone for this contact.'
        if (!rule.replyLength) ruleErrors.replyLength = 'Choose a reply length.'
        if (rule.relationship === 'Other' && !rule.otherRelationship?.trim()) {
          ruleErrors.otherRelationship = 'Describe the relationship.'
        }
        if (Object.keys(ruleErrors).length) errors.rules[rule.id] = ruleErrors
      }
    }

    setFieldErrors(errors)
    return {
      errors,
      valid: aboutComplete && communicationComplete && contactSettingsComplete,
    }
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setHasAttemptedSave(true)
    setSaveMessage('')
    const result = validateProfile()

    if (!result.valid) {
      const firstIncomplete = !aboutComplete
        ? 'about-me'
        : !communicationComplete
          ? 'communication-style'
          : 'contact-settings'
      document.getElementById(firstIncomplete)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
      return
    }

    setIsSaving(true)
    try {
      const profileObject = copyProfile(profile)
      if (onSaveProfile) {
        await onSaveProfile(profileObject, { create: !hasSavedProfile })
        setHasSavedProfile(true)
        setIsDirty(false)
        setSaveMessage('Your personalization profile was saved.')
      } else {
        setSaveMessage(
          'Your profile is complete. Connect onSaveProfile to persist this object in your backend.',
        )
      }
    } catch (error) {
      setSaveMessage(error.message || 'Unable to save your profile.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleGeneratePreview = async (event) => {
    event.preventDefault()
    setPreviewError('')
    setPreviewReply('')

    if (!sampleMessage.trim()) {
      setPreviewError('Enter a sample incoming message to preview a reply.')
      return
    }

    if (!onGeneratePreview) {
      setPreviewError(
        'AI preview generation is not connected yet. Provide an onGeneratePreview handler to connect it to your backend.',
      )
      return
    }

    setIsGeneratingPreview(true)
    try {
      const result = await onGeneratePreview({
        profile: copyProfile(profile),
        sampleMessage: sampleMessage.trim(),
        contactId: null,
      })
      if (typeof result !== 'string' || !result.trim()) {
        throw new Error('The preview handler did not return a reply.')
      }
      setPreviewReply(result.trim())
    } catch (error) {
      setPreviewError(error.message || 'Unable to generate a preview reply.')
    } finally {
      setIsGeneratingPreview(false)
    }
  }

  const togglePersonalizedReplies = () => {
    if (!mandatorySectionsComplete) {
      setActivationMessage(
        'Complete About Me, Communication Style, and Contact-Specific Settings first.',
      )
      setHasAttemptedSave(true)
      validateProfile()
      return
    }

    setPersonalizedRepliesEnabled((enabled) => !enabled)
    setActivationMessage('')
  }

  const applyQuickInstruction = (option) => {
    updateProfile((current) => ({
      ...current,
      communication: {
        ...current.communication,
        preferredTone: option.tone,
        additionalInstructions: [
          current.communication.additionalInstructions.trim(),
          option.instruction,
        ].filter(Boolean).join('\n'),
      },
    }))
  }

  const appendTemplate = (instruction) => {
    updateSection(
      'communication',
      'additionalInstructions',
      [
        profile.communication.additionalInstructions.trim(),
        instruction,
      ].filter(Boolean).join('\n'),
    )
  }

  const addProject = () => {
    updateSection('professional', 'projects', [
      ...profile.professional.projects,
      {
        id: createProfileId(),
        projectName: '',
        description: '',
        technologies: [],
        status: 'Planning',
      },
    ])
  }

  const addActivity = () => {
    updateSection('recentActivity', 'recentActivities', [
      ...profile.recentActivity.recentActivities,
      { id: createProfileId(), title: '', details: '' },
    ])
  }

  const addContactRule = () => {
    updateSection('contactSettings', 'rules', [
      ...profile.contactSettings.rules,
      {
        id: createProfileId(),
        contactId: '',
        relationship: '',
        otherRelationship: '',
        preferredTone: '',
        replyLength: '',
        customInstructions: '',
        enabled: true,
      },
    ])
  }

  const contactOptions = useMemo(() => {
    const seenContactIds = new Set()
    return contacts
      .filter((contact) => {
        if (!contact.id || seenContactIds.has(contact.id)) {
          return false
        }
        seenContactIds.add(contact.id)
        return true
      })
      .map((contact) => ({
        id: contact.id,
        label:
          contact.name ||
          contact.pushname ||
          contact.phoneNumber ||
          contact.id,
        isGroup: Boolean(contact.isGroup),
      }))
  }, [contacts])

  return (
    <>
      <PageHeader
        description="Teach your assistant about you, how you communicate, and how to interact with different contacts."
        title="AI Personalization"
      />

      {loadError && (
        <div className="personalization-alert personalization-alert--error" role="alert">
          <AlertCircle aria-hidden="true" size={17} />
          <span>{loadError}</span>
        </div>
      )}

      <form className="ai-personalization-page" onSubmit={handleSave}>
        <section className="card personalization-overview">
          <div className="personalization-overview-copy">
            <span className="personalization-overview-icon">
              <Bot aria-hidden="true" size={20} />
            </span>
            <div>
              <h2>Personalization profile</h2>
              <p>
                Complete the three required sections. Optional details never block
                profile completion.
              </p>
            </div>
          </div>
          <div
            aria-label={`${completionCount} of 3 required sections complete`}
            className="personalization-progress"
            role="status"
          >
            <strong>{completionCount}/3</strong>
            <span>required sections complete</span>
            <div aria-hidden="true" className="personalization-progress-track">
              <span style={{ width: `${(completionCount / 3) * 100}%` }} />
            </div>
          </div>
          <div className="personalization-activation">
            <PermissionField
              checked={personalizedRepliesEnabled}
              description={
                mandatorySectionsComplete
                  ? 'Activation is held in this page until connected to your backend.'
                  : 'Complete all required sections before enabling personalized replies.'
              }
              disabled={!mandatorySectionsComplete}
              label="Enable personalized auto-replies"
              onChange={togglePersonalizedReplies}
            />
            <span
              className={`personalization-completion${mandatorySectionsComplete ? ' personalization-completion--complete' : ''}`}
            >
              {mandatorySectionsComplete ? 'Ready' : 'Locked'}
            </span>
          </div>
          {activationMessage && (
            <p className="personalization-error" role="alert">{activationMessage}</p>
          )}
        </section>

        {isLoadingProfile ? (
          <div className="card personalization-loading" role="status">
            <LoadingDots />
            <span>Loading your personalization profile…</span>
          </div>
        ) : (
          <>
            <div className="personalization-sections">
              <PersonalizationSection
                complete={aboutComplete}
                defaultOpen
                description="The essentials your assistant needs to understand who you are."
                id="about-me"
                number="01"
                required
                title="About Me"
              >
                <SectionGrid>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.profile?.fullName}
                    label="Full Name"
                    required
                  >
                    <TextInput
                      autoComplete="name"
                      onChange={(event) => updateSection('profile', 'fullName', event.target.value)}
                      placeholder="Your full name"
                      value={profile.profile.fullName}
                    />
                  </PersonalizationField>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.profile?.preferredName}
                    label="Preferred Name"
                    required
                  >
                    <TextInput
                      onChange={(event) => updateSection('profile', 'preferredName', event.target.value)}
                      placeholder="What should your assistant call you?"
                      value={profile.profile.preferredName}
                    />
                  </PersonalizationField>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.profile?.role}
                    label="Current Role / Profession"
                    required
                  >
                    <TextInput
                      onChange={(event) => updateSection('profile', 'role', event.target.value)}
                      placeholder="e.g. Student, Product Designer, Business Owner"
                      value={profile.profile.role}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Organization / College / Company">
                    <TextInput
                      onChange={(event) => updateSection('profile', 'organization', event.target.value)}
                      placeholder="Optional"
                      value={profile.profile.organization}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Location">
                    <TextInput
                      onChange={(event) => updateSection('profile', 'location', event.target.value)}
                      placeholder="City, region, or country"
                      value={profile.profile.location}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Education">
                    <TextInput
                      onChange={(event) => updateSection('profile', 'education', event.target.value)}
                      placeholder="Optional"
                      value={profile.profile.education}
                    />
                  </PersonalizationField>
                  <TagInput
                    error={hasAttemptedSave && fieldErrors.profile?.languages}
                    label="Languages I Speak"
                    onChange={(value) => updateSection('profile', 'languages', value)}
                    placeholder="Type a language and press Enter"
                    required
                    tags={profile.profile.languages}
                  />
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.profile?.aboutMe}
                    label="About Me"
                    required
                  >
                    <TextArea
                      onChange={(event) => updateSection('profile', 'aboutMe', event.target.value)}
                      placeholder="Tell your assistant about yourself, what you do, your background, interests, and other details that can help it understand you."
                      rows={5}
                      value={profile.profile.aboutMe}
                    />
                  </PersonalizationField>
                </SectionGrid>
              </PersonalizationSection>

              <PersonalizationSection
                complete
                description="Add useful background and keep projects easy to update."
                id="work-education-expertise"
                number="02"
                title="Work, Education & Expertise"
              >
                <SectionGrid>
                  <PersonalizationField label="Profession">
                    <TextInput
                      onChange={(event) => updateSection('professional', 'profession', event.target.value)}
                      placeholder="e.g. Software development"
                      value={profile.professional.profession}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Current Organization">
                    <TextInput
                      onChange={(event) => updateSection('professional', 'organization', event.target.value)}
                      placeholder="Optional"
                      value={profile.professional.organization}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Education">
                    <TextInput
                      onChange={(event) => updateSection('professional', 'education', event.target.value)}
                      placeholder="Degree, course, or qualification"
                      value={profile.professional.education}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Experience Level">
                    <SelectInput
                      onChange={(event) => updateSection('professional', 'experienceLevel', event.target.value)}
                      options={['Student', 'Entry level', 'Mid-level', 'Senior', 'Other']}
                      value={profile.professional.experienceLevel}
                    />
                  </PersonalizationField>
                  <TagInput
                    label="Technical / Professional Skills"
                    onChange={(value) => updateSection('professional', 'skills', value)}
                    placeholder="Type a skill and press Enter"
                    tags={profile.professional.skills}
                  />
                  <PersonalizationField label="Career Goals">
                    <TextArea
                      onChange={(event) => updateSection('professional', 'careerGoals', event.target.value)}
                      placeholder="What are you working toward?"
                      value={profile.professional.careerGoals}
                    />
                  </PersonalizationField>
                </SectionGrid>

                <div className="personalization-repeatable-header">
                  <div>
                    <h3>Projects</h3>
                    <p>Add as many projects as are useful. This section is optional.</p>
                  </div>
                  <button className="button button--secondary button--small" onClick={addProject} type="button">
                    <Plus aria-hidden="true" size={15} /> Add Project
                  </button>
                </div>
                {profile.professional.projects.length > 0 ? (
                  <div className="personalization-repeatable-list">
                    {profile.professional.projects.map((project, index) => (
                      <article className="personalization-repeatable-card" key={project.id}>
                        <div className="personalization-repeatable-title">
                          <strong>Project {index + 1}</strong>
                          <button
                            aria-label={`Remove project ${index + 1}`}
                            className="icon-button personalization-remove"
                            onClick={() => removeArrayItem('professional', 'projects', project.id)}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" size={15} />
                          </button>
                        </div>
                        <SectionGrid>
                          <PersonalizationField label="Project Name">
                            <TextInput
                              onChange={(event) => updateArrayItem('professional', 'projects', project.id, { projectName: event.target.value })}
                              placeholder="Project name"
                              value={project.projectName}
                            />
                          </PersonalizationField>
                          <PersonalizationField label="Project Status">
                            <SelectInput
                              onChange={(event) => updateArrayItem('professional', 'projects', project.id, { status: event.target.value })}
                              options={projectStatuses}
                              value={project.status}
                            />
                          </PersonalizationField>
                          <PersonalizationField label="Project Description">
                            <TextArea
                              onChange={(event) => updateArrayItem('professional', 'projects', project.id, { description: event.target.value })}
                              placeholder="What does it do?"
                              value={project.description}
                            />
                          </PersonalizationField>
                          <TagInput
                            label="Technologies / Skills Used"
                            onChange={(technologies) => updateArrayItem('professional', 'projects', project.id, { technologies })}
                            placeholder="Type a technology and press Enter"
                            tags={project.technologies || []}
                          />
                        </SectionGrid>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="personalization-empty-note">No projects added. You can add them whenever you’re ready.</p>
                )}
              </PersonalizationSection>

              <PersonalizationSection
                complete={communicationComplete}
                defaultOpen
                description="Set the tone, length, language, and boundaries for replies."
                id="communication-style"
                number="03"
                required
                title="Communication Style"
              >
                <SectionGrid>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.communication?.preferredTone}
                    label="Preferred Tone"
                    required
                  >
                    <SelectInput
                      onChange={(event) => updateSection('communication', 'preferredTone', event.target.value)}
                      options={tones}
                      value={profile.communication.preferredTone}
                    />
                  </PersonalizationField>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.communication?.replyLength}
                    label="Reply Length"
                    required
                  >
                    <SelectInput
                      onChange={(event) => updateSection('communication', 'replyLength', event.target.value)}
                      options={replyLengths}
                      value={profile.communication.replyLength}
                    />
                  </PersonalizationField>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.communication?.languagePreference}
                    label="Language Preference"
                    required
                  >
                    <SelectInput
                      onChange={(event) => updateSection('communication', 'languagePreference', event.target.value)}
                      options={languagePreferences}
                      value={profile.communication.languagePreference}
                    />
                  </PersonalizationField>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.communication?.emojiUsage}
                    label="Emoji Usage"
                    required
                  >
                    <SelectInput
                      onChange={(event) => updateSection('communication', 'emojiUsage', event.target.value)}
                      options={emojiOptions}
                      value={profile.communication.emojiUsage}
                    />
                  </PersonalizationField>
                  <PersonalizationField
                    error={hasAttemptedSave && fieldErrors.communication?.formality}
                    label="Formality"
                    required
                  >
                    <SelectInput
                      onChange={(event) => updateSection('communication', 'formality', event.target.value)}
                      options={formalityOptions}
                      value={profile.communication.formality}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="Additional Communication Instructions">
                    <TextArea
                      onChange={(event) => updateSection('communication', 'additionalInstructions', event.target.value)}
                      placeholder="Example: Keep replies short, avoid robotic language, don't use too many emojis, and sound natural."
                      rows={4}
                      value={profile.communication.additionalInstructions}
                    />
                  </PersonalizationField>
                </SectionGrid>

                <div className="personalization-subsection">
                  <h3>Quick style suggestions</h3>
                  <div className="personalization-chip-list">
                    {quickInstructions.map((option) => (
                      <button
                        className="personalization-chip"
                        key={option.label}
                        onClick={() => applyQuickInstruction(option)}
                        type="button"
                      >
                        <Sparkles aria-hidden="true" size={13} />
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <h3 className="personalization-template-heading">Instruction templates</h3>
                  <div className="personalization-template-list">
                    {templates.map(({ icon: Icon, instruction, title }) => (
                      <button
                        className="personalization-template"
                        key={title}
                        onClick={() => appendTemplate(instruction)}
                        type="button"
                      >
                        <Icon aria-hidden="true" size={15} />
                        {title}
                      </button>
                    ))}
                  </div>
                </div>
              </PersonalizationSection>

              <PersonalizationSection
                complete
                description="Keep private topics and commitments under your control."
                id="privacy-boundaries"
                number="04"
                title="Privacy & Personal Boundaries"
              >
                <p className="personalization-safety-note">
                  <ShieldCheck aria-hidden="true" size={17} />
                  Personal information and commitments are disallowed by default.
                  The assistant should never invent facts.
                </p>
                <SectionGrid>
                  <TagInput
                    label="Topics I Enjoy Discussing"
                    onChange={(value) => updateSection('privacy', 'topicsToDiscuss', value)}
                    placeholder="Add a topic"
                    tags={profile.privacy.topicsToDiscuss}
                  />
                  <TagInput
                    label="Topics I Prefer to Avoid"
                    onChange={(value) => updateSection('privacy', 'topicsToAvoid', value)}
                    placeholder="Add a topic"
                    tags={profile.privacy.topicsToAvoid}
                  />
                  <PersonalizationField label="Things My AI Should Never Say">
                    <TextArea
                      onChange={(event) => updateSection('privacy', 'thingsNeverToSay', event.target.value)}
                      placeholder="Add phrases, claims, or subjects the assistant must avoid."
                      value={profile.privacy.thingsNeverToSay}
                    />
                  </PersonalizationField>
                  <PersonalizationField label="When the assistant doesn't know an answer">
                    <select
                      className={textControl}
                      onChange={(event) => updateSection('privacy', 'unknownAnswerBehavior', event.target.value)}
                      value={profile.privacy.unknownAnswerBehavior}
                    >
                      {unknownAnswerOptions.map(({ label, value }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </PersonalizationField>
                  <PermissionField
                    checked={profile.privacy.canSharePersonalInformation}
                    description="Off by default. Only enable if you want the assistant to share relevant personal details."
                    label="Can AI share my personal information?"
                    onChange={(event) => updateSection('privacy', 'canSharePersonalInformation', event.target.checked)}
                  />
                  <PermissionField
                    checked={profile.privacy.canMakeCommitments}
                    description="Off by default. Keep this disabled to avoid promising dates, payments, or actions."
                    label="Can AI make commitments on my behalf?"
                    onChange={(event) => updateSection('privacy', 'canMakeCommitments', event.target.checked)}
                  />
                </SectionGrid>

                <div className="personalization-subsection">
                  <h3>Safety guardrails</h3>
                  <div className="personalization-guardrails">
                    <PermissionField
                      checked={profile.privacy.guardrails.autoReplyWhenUncertain}
                      description="Recommended off: hand conversations to you rather than guessing."
                      label="Auto-reply when no direct answer is available"
                      onChange={(event) => updateSection('privacy', 'guardrails', {
                        ...profile.privacy.guardrails,
                        autoReplyWhenUncertain: event.target.checked,
                      })}
                    />
                    <PermissionField
                      checked={profile.privacy.guardrails.summarizeLongThreads}
                      label="Summarize long WhatsApp threads"
                      onChange={(event) => updateSection('privacy', 'guardrails', {
                        ...profile.privacy.guardrails,
                        summarizeLongThreads: event.target.checked,
                      })}
                    />
                    <PermissionField
                      checked={profile.privacy.guardrails.confirmFinancialDetails}
                      label="Confirm financial details before sharing"
                      onChange={(event) => updateSection('privacy', 'guardrails', {
                        ...profile.privacy.guardrails,
                        confirmFinancialDetails: event.target.checked,
                      })}
                    />
                  </div>
                </div>
              </PersonalizationSection>

              <PersonalizationSection
                complete
                description="Keep these details current; they are not permanent profile facts."
                id="recent-activity"
                number="05"
                title="Recent Activity"
              >
                <SectionGrid>
                  <PersonalizationField label="Currently Working On">
                    <TextArea
                      onChange={(event) => updateSection('recentActivity', 'currentlyWorkingOn', event.target.value)}
                      placeholder="Currently working on a college project, learning backend development, and exploring internship opportunities."
                      rows={4}
                      value={profile.recentActivity.currentlyWorkingOn}
                    />
                  </PersonalizationField>
                  <TagInput
                    label="Current Priorities"
                    onChange={(value) => updateSection('recentActivity', 'priorities', value)}
                    placeholder="Add a priority"
                    tags={profile.recentActivity.priorities}
                  />
                  <TagInput
                    label="Currently Looking For"
                    onChange={(value) => updateSection('recentActivity', 'lookingFor', value)}
                    placeholder={`Choose or type: ${lookingForOptions.slice(0, 3).join(', ')}…`}
                    tags={profile.recentActivity.lookingFor}
                  />
                  <PersonalizationField label="Upcoming Plans">
                    <TextArea
                      onChange={(event) => updateSection('recentActivity', 'upcomingPlans', event.target.value)}
                      placeholder="Optional plans or upcoming events"
                      value={profile.recentActivity.upcomingPlans}
                    />
                  </PersonalizationField>
                </SectionGrid>

                <div className="personalization-repeatable-header">
                  <div>
                    <h3>Recent Projects / Activities</h3>
                    <p>These are temporary context and can be changed at any time.</p>
                  </div>
                  <button className="button button--secondary button--small" onClick={addActivity} type="button">
                    <Plus aria-hidden="true" size={15} /> Add Activity
                  </button>
                </div>
                {profile.recentActivity.recentActivities.length > 0 ? (
                  <div className="personalization-repeatable-list">
                    {profile.recentActivity.recentActivities.map((activity, index) => (
                      <article className="personalization-repeatable-card" key={activity.id}>
                        <div className="personalization-repeatable-title">
                          <strong>Activity {index + 1}</strong>
                          <button
                            aria-label={`Remove activity ${index + 1}`}
                            className="icon-button personalization-remove"
                            onClick={() => removeArrayItem('recentActivity', 'recentActivities', activity.id)}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" size={15} />
                          </button>
                        </div>
                        <SectionGrid>
                          <PersonalizationField label="Activity">
                            <TextInput
                              onChange={(event) => updateArrayItem('recentActivity', 'recentActivities', activity.id, { title: event.target.value })}
                              placeholder="What have you been involved in?"
                              value={activity.title}
                            />
                          </PersonalizationField>
                          <PersonalizationField label="Details">
                            <TextArea
                              onChange={(event) => updateArrayItem('recentActivity', 'recentActivities', activity.id, { details: event.target.value })}
                              placeholder="Optional details"
                              value={activity.details}
                            />
                          </PersonalizationField>
                        </SectionGrid>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="personalization-empty-note">No recent activities added.</p>
                )}
              </PersonalizationSection>

              <PersonalizationSection
                complete={contactSettingsComplete}
                description="Choose individual rules or explicitly use your default style for everyone."
                id="contact-settings"
                number="06"
                required
                title="Contact-Specific Settings"
              >
                <PermissionField
                  checked={profile.contactSettings.useDefaultForAllContacts}
                  description="Use your Communication Style settings for contacts without an individual rule."
                  label="Use default communication settings for all contacts"
                  onChange={(event) => updateSection(
                    'contactSettings',
                    'useDefaultForAllContacts',
                    event.target.checked,
                  )}
                />
                {hasAttemptedSave && fieldErrors.contactSettings?.general && (
                  <p className="personalization-error" role="alert">
                    {fieldErrors.contactSettings.general}
                  </p>
                )}

                <div className="personalization-contact-header">
                  <div>
                    <h3>Individual contact rules</h3>
                    <p>Rules are optional when default settings are enabled.</p>
                  </div>
                  <button
                    className="button button--secondary button--small"
                    disabled={!isLoggedIn || contacts.length === 0 || areContactsLoading}
                    onClick={addContactRule}
                    type="button"
                  >
                    <Plus aria-hidden="true" size={15} /> Add Contact Rule
                  </button>
                </div>

                {!isLoggedIn ? (
                  <div className="personalization-contact-empty">
                    <UsersRound aria-hidden="true" size={20} />
                    <div>
                      <strong>Connect WhatsApp to choose contacts or groups</strong>
                      <p>You can still complete this section by enabling default communication settings.</p>
                    </div>
                    <Link className="button button--secondary button--small" to="/whatsapp/connect">
                      Connect WhatsApp
                    </Link>
                  </div>
                ) : areContactsLoading ? (
                  <div className="personalization-contact-empty" role="status">
                    <LoadingDots />
                    <span>Loading contacts and groups…</span>
                  </div>
                ) : contactsError ? (
                  <div className="personalization-contact-empty personalization-contact-empty--error">
                    <AlertCircle aria-hidden="true" size={18} />
                    <span>{contactsError}</span>
                    <button
                      className="button button--secondary button--small"
                      onClick={() => loadContacts()}
                      type="button"
                    >
                      <RefreshCw aria-hidden="true" size={14} /> Retry
                    </button>
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="personalization-contact-empty">
                    <UsersRound aria-hidden="true" size={20} />
                    <div>
                      <strong>No WhatsApp contacts are available yet</strong>
                      <p>Retry after connecting WhatsApp, or use default settings for all contacts.</p>
                    </div>
                    <button
                      className="button button--secondary button--small"
                      onClick={() => loadContacts()}
                      type="button"
                    >
                      <RefreshCw aria-hidden="true" size={14} /> Retry
                    </button>
                  </div>
                ) : null}

                {profile.contactSettings.rules.length > 0 && (
                  <div className="personalization-repeatable-list">
                    {profile.contactSettings.rules.map((rule, index) => {
                      const errors = hasAttemptedSave ? fieldErrors.rules?.[rule.id] || {} : {}
                      return (
                        <article className="personalization-repeatable-card" key={rule.id}>
                          <div className="personalization-repeatable-title">
                            <strong>Contact rule {index + 1}</strong>
                            <div className="personalization-rule-actions">
                              <label className="personalization-rule-enabled">
                                <input
                                  checked={rule.enabled !== false}
                                  onChange={(event) => updateArrayItem(
                                    'contactSettings',
                                    'rules',
                                    rule.id,
                                    { enabled: event.target.checked },
                                  )}
                                  type="checkbox"
                                />
                                Enabled
                              </label>
                              <button
                                aria-label={`Delete contact rule ${index + 1}`}
                                className="icon-button personalization-remove"
                                onClick={() => removeArrayItem('contactSettings', 'rules', rule.id)}
                                type="button"
                              >
                                <Trash2 aria-hidden="true" size={15} />
                              </button>
                            </div>
                          </div>
                          <SectionGrid>
                            <PersonalizationField error={errors.contactId} label="Contact or WhatsApp Group" required>
                              <select
                                className={textControl}
                                onChange={(event) => updateArrayItem(
                                  'contactSettings',
                                  'rules',
                                  rule.id,
                                  { contactId: event.target.value },
                                )}
                                value={rule.contactId}
                              >
                                <option value="">Select a contact or group</option>
                                {contactOptions.map((contact) => (
                                  <option key={contact.id} value={contact.id}>
                                    {contact.isGroup ? 'Group · ' : ''}{contact.label}
                                  </option>
                                ))}
                              </select>
                            </PersonalizationField>
                            <PersonalizationField error={errors.relationship} label="Relationship" required>
                              <SelectInput
                                onChange={(event) => updateArrayItem(
                                  'contactSettings',
                                  'rules',
                                  rule.id,
                                  { relationship: event.target.value },
                                )}
                                options={relationshipOptions}
                                value={rule.relationship}
                              />
                            </PersonalizationField>
                            {rule.relationship === 'Other' && (
                              <PersonalizationField error={errors.otherRelationship} label="Describe the relationship" required>
                                <TextInput
                                  onChange={(event) => updateArrayItem(
                                    'contactSettings',
                                    'rules',
                                    rule.id,
                                    { otherRelationship: event.target.value },
                                  )}
                                  placeholder="e.g. Neighbor"
                                  value={rule.otherRelationship}
                                />
                              </PersonalizationField>
                            )}
                            <PersonalizationField error={errors.preferredTone} label="Preferred Tone" required>
                              <SelectInput
                                onChange={(event) => updateArrayItem(
                                  'contactSettings',
                                  'rules',
                                  rule.id,
                                  { preferredTone: event.target.value },
                                )}
                                options={tones}
                                value={rule.preferredTone}
                              />
                            </PersonalizationField>
                            <PersonalizationField error={errors.replyLength} label="Preferred Reply Length" required>
                              <SelectInput
                                onChange={(event) => updateArrayItem(
                                  'contactSettings',
                                  'rules',
                                  rule.id,
                                  { replyLength: event.target.value },
                                )}
                                options={replyLengths}
                                value={rule.replyLength}
                              />
                            </PersonalizationField>
                            <PersonalizationField label="Custom Instructions">
                              <TextArea
                                onChange={(event) => updateArrayItem(
                                  'contactSettings',
                                  'rules',
                                  rule.id,
                                  { customInstructions: event.target.value },
                                )}
                                placeholder="e.g. Keep replies professional and concise."
                                value={rule.customInstructions}
                              />
                            </PersonalizationField>
                          </SectionGrid>
                        </article>
                      )
                    })}
                  </div>
                )}
                {hasAttemptedSave && !contactSettingsComplete && !fieldErrors.contactSettings?.general && (
                  <p className="personalization-error" role="alert">
                    Enable a complete contact rule or use default communication settings.
                  </p>
                )}
              </PersonalizationSection>
            </div>

            {hasAttemptedSave && (
              <div className="personalization-integration-note" role="note">
                <Activity aria-hidden="true" size={16} />
                <span>
                  The form is structured as a profile object with
                  <code> profile</code>, <code>professional</code>,
                  <code> communication</code>, <code>privacy</code>,
                  <code> recentActivity</code>, and <code>contactSettings</code>.
                </span>
              </div>
            )}

            <section className="card personalization-preview-card" id="assistant-preview">
              <div className="personalization-card-heading">
                <span className="personalization-overview-icon">
                  <MessageCircle aria-hidden="true" size={19} />
                </span>
                <div>
                  <h2>Test Your Assistant</h2>
                  <p>Preview only—this will never send a WhatsApp message.</p>
                </div>
              </div>
              <div className="personalization-preview-grid">
                <div className="personalization-preview-form">
                  <PersonalizationField label="Sample incoming message">
                    <TextArea
                      onChange={(event) => {
                        setSampleMessage(event.target.value)
                        setPreviewReply('')
                        setPreviewError('')
                      }}
                      placeholder="Paste a message you want to test a reply for."
                      rows={4}
                      value={sampleMessage}
                    />
                  </PersonalizationField>
                  {previewError && <p className="personalization-error" role="alert">{previewError}</p>}
                  <button
                    className="button button--primary"
                    disabled={isGeneratingPreview}
                    onClick={handleGeneratePreview}
                    type="button"
                  >
                    {isGeneratingPreview ? (
                      <LoaderCircle aria-hidden="true" className="spin" size={15} />
                    ) : (
                      <Sparkles aria-hidden="true" size={15} />
                    )}
                    Generate preview
                  </button>
                </div>
                <div aria-live="polite" className="personalization-whatsapp-preview">
                  <div className="personalization-preview-contact">
                    <span className="personalization-preview-avatar">
                      <UsersRound aria-hidden="true" size={16} />
                    </span>
                    <div>
                      <strong>Sample conversation</strong>
                      <span>Preview only</span>
                    </div>
                  </div>
                  <div className="personalization-preview-messages">
                    {sampleMessage.trim() ? (
                      <div className="personalization-preview-bubble personalization-preview-bubble--incoming">
                        {sampleMessage}
                      </div>
                    ) : (
                      <p className="personalization-empty-note">
                        Enter a sample message to see the conversation preview.
                      </p>
                    )}
                    {previewReply && (
                      <div className="personalization-preview-bubble personalization-preview-bubble--outgoing">
                        {previewReply}
                      </div>
                    )}
                  </div>
                  <span className="personalization-preview-safety">
                    <ShieldCheck aria-hidden="true" size={13} /> Nothing is sent
                  </span>
                </div>
              </div>
            </section>

            <section className="personalization-save-bar">
              <div>
                {saveMessage && (
                  <p
                    className={`personalization-save-message${onSaveProfile && !isDirty ? ' personalization-save-message--success' : ''}`}
                    role="status"
                  >
                    {saveMessage}
                  </p>
                )}
                {isDirty && <span className="personalization-unsaved">Unsaved changes</span>}
              </div>
              <button
                className="button button--primary"
                disabled={isSaving || isLoadingProfile}
                type="submit"
              >
                {isSaving ? (
                  <LoaderCircle aria-hidden="true" className="spin" size={15} />
                ) : onSaveProfile ? (
                  <Save aria-hidden="true" size={15} />
                ) : (
                  <Check aria-hidden="true" size={15} />
                )}
                {isSaving ? 'Saving…' : 'Save Changes'}
              </button>
            </section>
          </>
        )}
      </form>

      {blocker.state === 'blocked' && (
        <div className="modal-backdrop" role="presentation">
          <section
            aria-labelledby="unsaved-profile-title"
            aria-modal="true"
            className="modal personalization-unsaved-modal"
            role="alertdialog"
          >
            <h2 id="unsaved-profile-title">Discard unsaved changes?</h2>
            <p>Your personalization changes have not been saved.</p>
            <div className="personalization-modal-actions">
              <button className="button button--secondary" onClick={() => blocker.reset()} type="button">
                Keep editing
              </button>
              <button className="button button--primary" onClick={() => blocker.proceed()} type="button">
                Discard changes
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
