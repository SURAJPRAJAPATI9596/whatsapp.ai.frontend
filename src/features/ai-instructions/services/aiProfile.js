export const createEmptyAiProfile = () => ({
  profile: {
    fullName: '',
    preferredName: '',
    role: '',
    organization: '',
    location: '',
    education: '',
    languages: [],
    aboutMe: '',
  },
  professional: {
    profession: '',
    organization: '',
    education: '',
    skills: [],
    experienceLevel: '',
    careerGoals: '',
    projects: [],
  },
  communication: {
    preferredTone: '',
    replyLength: '',
    languagePreference: '',
    emojiUsage: '',
    formality: '',
    additionalInstructions: '',
  },
  privacy: {
    topicsToDiscuss: [],
    topicsToAvoid: [],
    thingsNeverToSay: '',
    canSharePersonalInformation: false,
    canMakeCommitments: false,
    unknownAnswerBehavior: 'respond_honestly',
    guardrails: {
      autoReplyWhenUncertain: false,
      summarizeLongThreads: true,
      confirmFinancialDetails: true,
    },
  },
  recentActivity: {
    currentlyWorkingOn: '',
    recentActivities: [],
    priorities: [],
    lookingFor: [],
    upcomingPlans: '',
  },
  contactSettings: {
    useDefaultForAllContacts: false,
    rules: [],
  },
})

const mergeSection = (defaults, saved) => {
  const source = saved && typeof saved === 'object' ? saved : {}

  return Object.fromEntries(
    Object.entries(defaults).map(([field, defaultValue]) => {
      const value = source[field]
      if (Array.isArray(defaultValue)) {
        return [field, Array.isArray(value) ? value : defaultValue]
      }
      if (typeof defaultValue === 'string') {
        return [field, typeof value === 'string' ? value : defaultValue]
      }
      if (typeof defaultValue === 'boolean') {
        return [field, typeof value === 'boolean' ? value : defaultValue]
      }
      return [field, value ?? defaultValue]
    }),
  )
}

const normalizeRows = (items, normalizeItem) =>
  items.map((item) => normalizeItem(item && typeof item === 'object' ? item : {}))

const normalizeTags = (items) =>
  Array.isArray(items)
    ? items.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
    : []

export const normalizeAiProfile = (savedProfile) => {
  const defaults = createEmptyAiProfile()
  const saved = savedProfile && typeof savedProfile === 'object' ? savedProfile : {}
  const privacy = mergeSection(defaults.privacy, saved.privacy)

  return {
    profile: {
      ...mergeSection(defaults.profile, saved.profile),
      languages: normalizeTags(saved.profile?.languages),
    },
    professional: {
      ...mergeSection(defaults.professional, saved.professional),
      skills: normalizeTags(saved.professional?.skills),
      projects: normalizeRows(
        Array.isArray(saved.professional?.projects) ? saved.professional.projects : [],
        (project) => ({
          id: typeof project.id === 'string' ? project.id : createProfileId(),
          projectName: typeof project.projectName === 'string' ? project.projectName : '',
          description: typeof project.description === 'string' ? project.description : '',
          technologies: normalizeTags(project.technologies),
          status: typeof project.status === 'string' ? project.status : 'Planning',
        }),
      ),
    },
    communication: mergeSection(defaults.communication, saved.communication),
    privacy: {
      ...privacy,
      unknownAnswerBehavior:
        privacy.unknownAnswerBehavior === 'ask_before_replying'
          ? 'ask_me'
          : privacy.unknownAnswerBehavior,
      topicsToDiscuss: normalizeTags(saved.privacy?.topicsToDiscuss),
      topicsToAvoid: normalizeTags(saved.privacy?.topicsToAvoid),
      guardrails: mergeSection(
        defaults.privacy.guardrails,
        saved.privacy?.guardrails,
      ),
    },
    recentActivity: {
      ...mergeSection(defaults.recentActivity, saved.recentActivity),
      recentActivities: normalizeRows(
        Array.isArray(saved.recentActivity?.recentActivities)
          ? saved.recentActivity.recentActivities
          : [],
        (activity) => ({
          id: typeof activity.id === 'string' ? activity.id : createProfileId(),
          title: typeof activity.title === 'string' ? activity.title : '',
          details: typeof activity.details === 'string' ? activity.details : '',
        }),
      ),
      priorities: normalizeTags(saved.recentActivity?.priorities),
      lookingFor: normalizeTags(saved.recentActivity?.lookingFor),
    },
    contactSettings: {
      ...mergeSection(defaults.contactSettings, saved.contactSettings),
      rules: normalizeRows(
        Array.isArray(saved.contactSettings?.rules) ? saved.contactSettings.rules : [],
        (rule) => ({
          id: typeof rule.id === 'string' ? rule.id : createProfileId(),
          contactId: typeof rule.contactId === 'string' ? rule.contactId : '',
          relationship: typeof rule.relationship === 'string' ? rule.relationship : '',
          otherRelationship: typeof rule.otherRelationship === 'string' ? rule.otherRelationship : '',
          preferredTone: typeof rule.preferredTone === 'string' ? rule.preferredTone : '',
          replyLength: typeof rule.replyLength === 'string' ? rule.replyLength : '',
          customInstructions: typeof rule.customInstructions === 'string' ? rule.customInstructions : '',
          enabled: rule.enabled !== false,
        }),
      ),
    },
  }
}

export const createProfileId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
