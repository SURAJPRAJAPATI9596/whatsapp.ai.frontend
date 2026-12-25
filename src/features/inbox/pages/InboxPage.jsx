import {
  ArrowLeft,
  BellOff,
  Bot,
  LoaderCircle,
  MessageCircle,
  Pin,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  UsersRound,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '../../../components/common/EmptyState'
import { ErrorState } from '../../../components/common/ErrorState'
import { LoadingState } from '../../../components/common/LoadingState'
import { useWhatsapp } from '../../auth/hooks/useWhatsapp'
import {
  fetchChatMessages,
  fetchChats,
  requestReplySuggestion,
  sendChatMessage,
  updateChatAiMode,
} from '../services/chatService'
import { fetchContacts } from '../../contacts/services/contactService'

const getTimestamp = (value) => {
  if (value == null || value === '') {
    return 0
  }

  const numericValue = Number(value)
  if (Number.isFinite(numericValue)) {
    return numericValue < 1e12 ? numericValue * 1000 : numericValue
  }

  const parsedValue = Date.parse(value)
  return Number.isNaN(parsedValue) ? 0 : parsedValue
}

const formatTime = (value) => {
  const timestamp = getTimestamp(value)

  if (!timestamp) {
    return ''
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(timestamp)
}

const formatDate = (value) => {
  const timestamp = getTimestamp(value)

  if (!timestamp) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(timestamp)
}

const getChatName = (chat) => chat.name || chat.id

const getInitials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

const getMessagePreview = (message) => {
  if (!message) {
    return 'No messages yet'
  }

  if (message.body) {
    return message.body
  }

  if (message.type) {
    return `${message.type} message`
  }

  return 'Message'
}

const sortMessages = (messages) =>
  [...messages].sort(
    (first, second) =>
      getTimestamp(first.timestamp) - getTimestamp(second.timestamp),
  )

const mergeMessages = (...messageLists) => {
  const seenIds = new Set()
  const merged = []

  for (const messages of messageLists) {
    for (const message of messages || []) {
      if (message.id && seenIds.has(message.id)) {
        continue
      }
      if (message.id) {
        seenIds.add(message.id)
      }
      merged.push(message)
    }
  }

  return sortMessages(merged)
}

function MessageBubble({ message, isGroup }) {
  const mediaLabel = message.type
    ? `${message.type.charAt(0).toUpperCase()}${message.type.slice(1)} attachment`
    : 'Media attachment'
  const hasText = typeof message.body === 'string' && message.body.length > 0
  const senderName = message.fromMe
    ? 'You'
    : message.senderName ||
      (typeof message.sender === 'string'
        ? message.sender.split('@')[0]
        : 'Group participant')
  const timestamp = getTimestamp(message.timestamp)
  const dateTime =
    timestamp && Number.isFinite(new Date(timestamp).getTime())
      ? new Date(timestamp).toISOString()
      : undefined

  return (
    <div className={`message-row message-row--${message.fromMe ? 'me' : 'them'}`}>
      <article className="message-bubble">
        {isGroup && <span className="message-sender">{senderName}</span>}
        {message.hasMedia && (
          <div className="message-media">
            <MessageCircle aria-hidden="true" size={17} />
            <span>{mediaLabel}</span>
          </div>
        )}
        {hasText && <p>{message.body}</p>}
        {!hasText && !message.hasMedia && (
          <p className="message-unavailable">Message content unavailable</p>
        )}
        <div className="message-meta">
          <time dateTime={dateTime}>
            {formatTime(message.timestamp) || 'Time unavailable'}
          </time>
          {message.fromMe && <span className="message-status">Sent</span>}
        </div>
      </article>
    </div>
  )
}

function ConnectionBadge({ status, socketConnected }) {
  const isConnected = status === 'CONNECTED'
  const label = isConnected ? 'WhatsApp connected' : status.replaceAll('_', ' ')
  const statusClass = isConnected
    ? ' inbox-connection-badge--connected'
    : status === 'AUTH_FAILURE'
      ? ' inbox-connection-badge--error'
      : status === 'INITIALIZING' || status === 'AUTHENTICATED' || status === 'QR_REQUIRED'
        ? ' inbox-connection-badge--pending'
        : ' inbox-connection-badge--disconnected'

  return (
    <span
      className={`inbox-connection-badge${statusClass}`}
      title={`WhatsApp: ${label}${socketConnected ? ' · realtime socket connected' : ''}`}
    >
      <span aria-hidden="true" className="inbox-connection-dot" />
      {label}
    </span>
  )
}

export function InboxPage() {
  const {
    isLoggedIn,
    socketConnected,
    status,
    statusLoaded,
    subscribeToChatState,
    subscribeToWhatsappMessages,
  } = useWhatsapp()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedChatId = searchParams.get('chatId') || ''
  const [chats, setChats] = useState([])
  const [selectedId, setSelectedId] = useState(requestedChatId)
  const [searchTerm, setSearchTerm] = useState('')
  const [chatFilter, setChatFilter] = useState('ALL')
  const [composerDraft, setComposerDraft] = useState('')
  const [composerError, setComposerError] = useState('')
  const [pendingAiMode, setPendingAiMode] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [isUpdatingMode, setIsUpdatingMode] = useState(false)
  const [hasLoadedChats, setHasLoadedChats] = useState(false)
  const [isRefreshingChats, setIsRefreshingChats] = useState(false)
  const [chatError, setChatError] = useState('')
  const [chatReloadKey, setChatReloadKey] = useState(0)
  const [messageState, setMessageState] = useState({
    chatId: requestedChatId,
    items: [],
    loading: Boolean(requestedChatId),
    error: '',
  })
  const [messageReloadKey, setMessageReloadKey] = useState(0)
  const [showMobileChat, setShowMobileChat] = useState(Boolean(requestedChatId))
  const [inboxListWidth, setInboxListWidth] = useState(null)
  const [inboxMaxListWidth, setInboxMaxListWidth] = useState(null)
  const [isResizingInbox, setIsResizingInbox] = useState(false)
  const inboxShellRef = useRef(null)
  const resizeStartRef = useRef(null)
  const chatThreadRef = useRef(null)
  const messageCache = useRef(new Map())
  const loadedMessageChats = useRef(new Set())
  const selectedIdRef = useRef(requestedChatId)
  const chatLoading = isLoggedIn && (!hasLoadedChats || isRefreshingChats)

  useEffect(() => {
    if (!isLoggedIn) {
      return undefined
    }

    const controller = new AbortController()

    fetchChats(controller.signal)
      .then(async (result) => {
        const sortedChats = [...result].sort(
          (first, second) =>
            getTimestamp(second.timestamp ?? second.lastMessage?.timestamp) -
            getTimestamp(first.timestamp ?? first.lastMessage?.timestamp),
        )
        let visibleChats = sortedChats
        if (
          requestedChatId &&
          !sortedChats.some((chat) => chat.id === requestedChatId)
        ) {
          const contacts = await fetchContacts(controller.signal)
          const contact = contacts.find((item) => item.id === requestedChatId)
          if (contact) {
            const aiState = await updateChatAiMode(contact.id, 'MY_REPLY')
            visibleChats = [
              {
                id: contact.id,
                name:
                  contact.name ||
                  contact.pushname ||
                  contact.phoneNumber ||
                  'Unknown contact',
                isGroup: false,
                unreadCount: 0,
                lastMessage: null,
                timestamp: null,
                aiMode: aiState.mode,
                aiHandoff: aiState.handoff === true,
              },
              ...sortedChats,
            ]
          } else {
            throw new Error('The selected contact was not found in WhatsApp contacts.')
          }
        }
        setChats(visibleChats)
        if (!selectedIdRef.current) {
          const firstChatId = visibleChats[0]?.id || ''
          if (firstChatId) {
            selectedIdRef.current = firstChatId
            setSelectedId(firstChatId)
            const cachedMessages = messageCache.current.get(firstChatId)
            setMessageState({
              chatId: firstChatId,
              items: cachedMessages || [],
              loading: !loadedMessageChats.current.has(firstChatId),
              error: '',
            })
          }
        }
        setChatError('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setChatError(error.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setHasLoadedChats(true)
          setIsRefreshingChats(false)
        }
      })

    return () => controller.abort()
  }, [isLoggedIn, chatReloadKey, requestedChatId])

  useEffect(() => {
    if (!isLoggedIn) {
      messageCache.current.clear()
      loadedMessageChats.current.clear()
    }
  }, [isLoggedIn])

  useEffect(() => {
    if (!isLoggedIn || !socketConnected) {
      return undefined
    }

    return subscribeToChatState((payload) => {
      if (typeof payload?.chatId !== 'string') {
        return
      }

      setChats((current) =>
        current.map((chat) =>
          chat.id === payload.chatId
            ? {
                ...chat,
                aiMode: payload.mode,
                aiHandoff: payload.handoff === true,
              }
            : chat,
        ),
      )
    })
  }, [isLoggedIn, socketConnected, subscribeToChatState])

  useEffect(() => {
    if (!isLoggedIn || !socketConnected) {
      return undefined
    }

    return subscribeToWhatsappMessages((payload) => {
      const { chatId, message } = payload || {}
      if (
        typeof chatId !== 'string' ||
        !chatId ||
        !message ||
        typeof message.id !== 'string'
      ) {
        return
      }

      const cachedMessages = messageCache.current.get(chatId) || []
      const updatedMessages = mergeMessages(cachedMessages, [message])
      messageCache.current.set(chatId, updatedMessages)

      if (selectedIdRef.current === chatId) {
        setMessageState((current) => {
          if (current.chatId !== chatId) {
            return current
          }

          return {
            chatId,
            items: mergeMessages(current.items, [message]),
            loading: false,
            error: '',
          }
        })
      }

      const isChatVisible =
        selectedIdRef.current === chatId &&
        (window.innerWidth > 767 || showMobileChat)
      const timestamp = message.timestamp ?? Math.floor(Date.now() / 1000)

      setChats((current) => {
        const existingChat = current.find((chat) => chat.id === chatId)
        const incoming = message.fromMe !== true
        const updatedChat = existingChat
          ? {
              ...existingChat,
              lastMessage: message,
              timestamp,
              unreadCount:
                incoming && !isChatVisible
                  ? (existingChat.unreadCount || 0) + 1
                  : existingChat.unreadCount,
            }
          : {
              id: chatId,
              name: chatId,
              isGroup: chatId.endsWith('@g.us'),
              unreadCount: incoming && !isChatVisible ? 1 : 0,
              lastMessage: message,
              timestamp,
              archived: false,
              pinned: false,
              muted: false,
              aiMode: 'AI_RESPONSE',
              aiHandoff: false,
            }

        return [
          updatedChat,
          ...current.filter((chat) => chat.id !== chatId),
        ].sort(
          (first, second) =>
            getTimestamp(second.timestamp ?? second.lastMessage?.timestamp) -
            getTimestamp(first.timestamp ?? first.lastMessage?.timestamp),
        )
      })
    })
  }, [
    isLoggedIn,
    showMobileChat,
    socketConnected,
    subscribeToWhatsappMessages,
  ])

  useEffect(() => {
    if (
      !isLoggedIn ||
      !hasLoadedChats ||
      !selectedId
    ) {
      return undefined
    }

    if (loadedMessageChats.current.has(selectedId)) {
      return undefined
    }

    const controller = new AbortController()

    fetchChatMessages(selectedId, controller.signal)
      .then(sortMessages)
      .then((items) => {
        const mergedItems = mergeMessages(
          items,
          messageCache.current.get(selectedId),
        )
        messageCache.current.set(selectedId, mergedItems)
        loadedMessageChats.current.add(selectedId)
        setMessageState({
          chatId: selectedId,
          items: mergedItems,
          loading: false,
          error: '',
        })
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          const cachedMessages = messageCache.current.get(selectedId) || []
          setMessageState({
            chatId: selectedId,
            items: cachedMessages,
            loading: false,
            error: error.message,
          })
        }
      })

    return () => controller.abort()
  }, [hasLoadedChats, isLoggedIn, selectedId, messageReloadKey])

  useEffect(() => {
    if (chatThreadRef.current) {
      chatThreadRef.current.scrollTo({
        top: chatThreadRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messageState.items, selectedId])

  const filteredChats = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase()

    return chats.filter((chat) => {
      const matchesFilter =
        chatFilter === 'ALL' ||
        (chatFilter === 'AI_RESPONSE' &&
          chat.aiMode === 'AI_RESPONSE' &&
          !chat.aiHandoff) ||
        (chatFilter === 'AI_HANDOFF' && chat.aiHandoff)
      const matchesSearch =
        !query ||
        `${getChatName(chat)} ${getMessagePreview(chat.lastMessage)}`
          .toLocaleLowerCase()
          .includes(query)

      return matchesFilter && matchesSearch
    })
  }, [chatFilter, chats, searchTerm])

  const selectedChat = isLoggedIn
    ? chats.find((chat) => chat.id === selectedId)
    : undefined
  const selectedMessages =
    messageState.chatId === selectedId
      ? messageState
      : { items: [], loading: Boolean(selectedId && isLoggedIn), error: '' }

  const handleSelectChat = (chatId) => {
    selectedIdRef.current = chatId
    setSelectedId(chatId)
    setShowMobileChat(true)
    setComposerDraft('')
    setComposerError('')
    setPendingAiMode(null)
    const cachedMessages = messageCache.current.get(chatId)
    setMessageState({
      chatId,
      items: cachedMessages || [],
      loading: !loadedMessageChats.current.has(chatId),
      error: '',
    })
    setSearchParams((current) => {
      const next = new URLSearchParams(current || window.location.search)
      next.set('chatId', chatId)
      return next
    })
    setChats((current) =>
      current.map((chat) =>
        chat.id === chatId ? { ...chat, unreadCount: 0 } : chat,
      ),
    )
  }

  const handleResizeStart = (event) => {
    if (event.button !== 0 || !inboxShellRef.current) {
      return
    }

    const listPanel = inboxShellRef.current.querySelector('.inbox-list-panel')
    const shellWidth = inboxShellRef.current.getBoundingClientRect().width
    setInboxMaxListWidth(Math.max(240, shellWidth - 360))
    resizeStartRef.current = {
      width: listPanel?.getBoundingClientRect().width || 320,
      x: event.clientX,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsResizingInbox(true)
  }

  const handleResizeMove = (event) => {
    if (!resizeStartRef.current) {
      return
    }

    const shellWidth = inboxShellRef.current?.getBoundingClientRect().width || 0
    const maxWidth = Math.max(240, shellWidth - 360)
    const nextWidth = resizeStartRef.current.width + event.clientX - resizeStartRef.current.x
    setInboxListWidth(Math.max(240, Math.min(nextWidth, maxWidth)))
  }

  const handleResizeEnd = (event) => {
    resizeStartRef.current = null
    setIsResizingInbox(false)

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleResizeKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return
    }

    event.preventDefault()
    const shellWidth = inboxShellRef.current?.getBoundingClientRect().width || 0
    const listPanel = inboxShellRef.current?.querySelector('.inbox-list-panel')
    const currentWidth =
      inboxListWidth || listPanel?.getBoundingClientRect().width || shellWidth * 0.3
    const maxWidth = Math.max(240, shellWidth - 360)
    setInboxMaxListWidth(maxWidth)
    const direction = event.key === 'ArrowRight' ? 1 : -1
    setInboxListWidth(Math.max(240, Math.min(currentWidth + direction * 32, maxWidth)))
  }

  const retryMessages = () => {
    messageCache.current.delete(selectedId)
    loadedMessageChats.current.delete(selectedId)
    setMessageState({
      chatId: selectedId,
      items: [],
      loading: true,
      error: '',
    })
    setMessageReloadKey((key) => key + 1)
  }

  const handleRefreshChats = () => {
    setHasLoadedChats(false)
    setIsRefreshingChats(true)
    setChatError('')
    setChatReloadKey((key) => key + 1)
  }

  const handleAiModeChange = async (event) => {
    const mode = event.target.value
    if (!selectedChat || isUpdatingMode) {
      return
    }

    setIsUpdatingMode(true)
    setPendingAiMode(mode)
    setComposerError('')

    try {
      const state = await updateChatAiMode(selectedChat.id, mode)
      setChats((current) =>
        current.map((chat) =>
          chat.id === selectedChat.id
            ? {
                ...chat,
                aiMode: state.mode,
                aiHandoff: state.handoff === true,
              }
            : chat,
        ),
      )
    } catch (error) {
      setComposerError(error.message)
    } finally {
      setIsUpdatingMode(false)
      setPendingAiMode(null)
    }
  }

  const handleSendMessage = async (event) => {
    event.preventDefault()
    const body = composerDraft.trim()

    if (!selectedChat || !body || isSending || selectedChat.aiMode === 'AI_RESPONSE') {
      return
    }

    setIsSending(true)
    setComposerError('')

    try {
      const message = await sendChatMessage(selectedChat.id, body)
      const items = mergeMessages(
        messageCache.current.get(selectedChat.id) || selectedMessages.items,
        [message],
      )
      messageCache.current.set(selectedChat.id, items)
      setMessageState({
        chatId: selectedChat.id,
        items,
        loading: false,
        error: '',
      })
      setChats((current) =>
        current.map((chat) =>
          chat.id === selectedChat.id
            ? {
                ...chat,
                lastMessage: message,
                timestamp: message.timestamp,
              }
            : chat,
        ),
      )
      setComposerDraft('')
    } catch (error) {
      setComposerError(error.message)
    } finally {
      setIsSending(false)
    }
  }

  const handleSuggestReply = async () => {
    if (!selectedChat || isSuggesting) {
      return
    }

    setIsSuggesting(true)
    setComposerError('')

    try {
      const suggestion = await requestReplySuggestion(selectedChat.id)
      setComposerDraft(suggestion)
    } catch (error) {
      setComposerError(error.message)
    } finally {
      setIsSuggesting(false)
    }
  }

  const filterCounts = {
    ALL: chats.length,
    AI_RESPONSE: chats.filter(
      (chat) => chat.aiMode === 'AI_RESPONSE' && !chat.aiHandoff,
    ).length,
    AI_HANDOFF: chats.filter((chat) => chat.aiHandoff).length,
  }

  const handleChatFilterChange = (filter) => {
    setChatFilter(filter)
    const activeChat = chats.find((chat) => chat.id === selectedId)
    const activeChatMatches =
      !activeChat ||
      filter === 'ALL' ||
      (filter === 'AI_RESPONSE' &&
        activeChat.aiMode === 'AI_RESPONSE' &&
        !activeChat.aiHandoff) ||
      (filter === 'AI_HANDOFF' && activeChat.aiHandoff)

    if (!activeChatMatches) {
      selectedIdRef.current = ''
      setSelectedId('')
      setMessageState({ chatId: '', items: [], loading: false, error: '' })
      setComposerDraft('')
      setComposerError('')
      setShowMobileChat(false)
      setSearchParams((current) => {
        const next = new URLSearchParams(current)
        next.delete('chatId')
        return next
      })
    }
  }

  return (
    <div
      className={`inbox-page-shell${isResizingInbox ? ' inbox-page-shell--resizing' : ''}`}
      ref={inboxShellRef}
      style={inboxListWidth ? { '--inbox-list-width': `${inboxListWidth}px` } : undefined}
    >
      <aside className={`inbox-list-panel${showMobileChat ? ' inbox-list-panel--hidden' : ''}`}>
        <div className="inbox-toolbar">
          <div className="toolbar-header">
            <h2>Chats</h2>
            <button
              aria-label="Refresh chats"
              className="icon-button"
              disabled={!isLoggedIn || chatLoading}
              onClick={handleRefreshChats}
              title="Refresh chats"
              type="button"
            >
              {chatLoading ? (
                <LoaderCircle aria-hidden="true" className="spin" size={16} />
              ) : (
                <RefreshCw aria-hidden="true" size={16} />
              )}
            </button>
          </div>
          <label className="search-field" htmlFor="conversation-search">
            <Search aria-hidden="true" size={15} />
            <input
              id="conversation-search"
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search conversations"
              type="search"
              value={searchTerm}
            />
          </label>
          <div aria-label="Filter chats" className="chat-filter-list" role="group">
            {[
              ['ALL', 'All'],
              ['AI_RESPONSE', 'AI-responding'],
              ['AI_HANDOFF', 'AI handoff'],
            ].map(([filter, label]) => (
              <button
                aria-pressed={chatFilter === filter}
                className={`chat-filter-button${chatFilter === filter ? ' chat-filter-button--active' : ''}`}
                key={filter}
                onClick={() => handleChatFilterChange(filter)}
                type="button"
              >
                {label}
                <span>{filterCounts[filter]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="conversation-list">
          {!statusLoaded ? (
            <LoadingState label="Checking WhatsApp connection…" />
          ) : !isLoggedIn ? (
            <EmptyState
              title="WhatsApp is not connected"
              description="Connect WhatsApp to load conversations."
            />
          ) : chatLoading ? (
            <LoadingState label="Loading chats…" />
          ) : chatError ? (
            <div className="inbox-list-error">
              <ErrorState description={chatError} title="Could not load chats" />
              <button
                className="button button--secondary button--small"
                onClick={handleRefreshChats}
                type="button"
              >
                Try again
              </button>
            </div>
          ) : filteredChats.length === 0 ? (
            <EmptyState
              title={
                searchTerm
                  ? 'No matching chats'
                  : chatFilter === 'AI_RESPONSE'
                    ? 'No AI-responding chats'
                    : chatFilter === 'AI_HANDOFF'
                      ? 'No AI handoff chats'
                      : 'No WhatsApp chats found'
              }
              description={
                searchTerm
                  ? 'Try another chat name or message.'
                  : chatFilter === 'AI_RESPONSE'
                    ? 'Chats currently handled by AI will appear here.'
                    : chatFilter === 'AI_HANDOFF'
                      ? 'Chats handed off by AI because it could not answer will appear here.'
                      : 'The backend did not return any conversations.'
              }
            />
          ) : (
            filteredChats.map((chat) => {
              const name = getChatName(chat)
              const preview = getMessagePreview(chat.lastMessage)

              return (
                <button
                  aria-current={selectedId === chat.id ? 'true' : undefined}
                  className={`conversation-item${selectedId === chat.id ? ' conversation-item--active' : ''}`}
                  key={chat.id}
                  onClick={() => handleSelectChat(chat.id)}
                  type="button"
                >
                  <div aria-hidden="true" className="avatar">
                    {getInitials(name) || <MessageCircle size={16} />}
                  </div>
                  <div className="conversation-copy">
                    <div className="conversation-details">
                      <div className="conversation-topline">
                        <strong>{name}</strong>
                      </div>
                      <div className="conversation-preview-row">
                        <p>{preview}</p>
                        <span className="conversation-indicators">
                          {chat.pinned && <Pin aria-label="Pinned" size={12} />}
                          {chat.muted && <BellOff aria-label="Muted" size={12} />}
                          {chat.unreadCount > 0 && (
                            <span className="unread-badge">{chat.unreadCount}</span>
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="conversation-status-column">
                      <time className="conversation-time">
                        {formatTime(chat.timestamp ?? chat.lastMessage?.timestamp)}
                      </time>
                      <span className="conversation-ai-slot">
                        {(chat.aiHandoff || chat.aiMode === 'AI_RESPONSE') && (
                          <span
                            className={`chat-ai-indicator${chat.aiHandoff ? ' chat-ai-indicator--handoff' : ''}`}
                            title={
                              chat.aiHandoff
                                ? 'AI handed this conversation off'
                                : 'AI is responding'
                            }
                          >
                            {chat.aiHandoff ? 'Handoff' : 'AI'}
                          </span>
                        )}
                      </span>
                      <span
                        aria-label={chat.isGroup ? 'Group chat' : 'Personal chat'}
                        className="conversation-kind"
                        title={chat.isGroup ? 'Group chat' : 'Personal chat'}
                      >
                        {chat.isGroup ? (
                          <UsersRound aria-hidden="true" size={13} />
                        ) : (
                          <MessageCircle aria-hidden="true" size={13} />
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </aside>

      <div
        aria-label="Resize chat list width"
        aria-orientation="vertical"
        aria-valuemax={inboxMaxListWidth || undefined}
        aria-valuemin={240}
        aria-valuenow={inboxListWidth ? Math.round(inboxListWidth) : undefined}
        className="inbox-resize-handle"
        onKeyDown={handleResizeKeyDown}
        onPointerCancel={handleResizeEnd}
        onPointerDown={handleResizeStart}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeEnd}
        role="separator"
        tabIndex={0}
      />

      <section className={`chat-panel${showMobileChat ? ' chat-panel--visible' : ''}`}>
        {selectedChat ? (
          <>
            <header className="chat-header">
              <div className="chat-header-left">
                <button
                  aria-label="Back to conversations"
                  className="back-button mobile-only"
                  onClick={() => {
                    setShowMobileChat(false)
                    setSearchParams((current) => {
                      const next = new URLSearchParams(current)
                      next.delete('chatId')
                      return next
                    })
                  }}
                  type="button"
                >
                  <ArrowLeft aria-hidden="true" size={18} />
                </button>
                <div aria-hidden="true" className="avatar avatar--large">
                  {getInitials(getChatName(selectedChat)) || (
                    <UsersRound size={18} />
                  )}
                </div>
                <div className="chat-contact-copy">
                  <strong>{getChatName(selectedChat)}</strong>
                  <span>
                    {selectedChat.isGroup ? 'Group conversation' : 'Personal conversation'}
                  </span>
                </div>
              </div>
              <div className="chat-header-tools">
                <button
                  aria-label="Refresh conversation"
                  className="icon-button"
                  disabled={selectedMessages.loading}
                  onClick={retryMessages}
                  title="Refresh conversation"
                  type="button"
                >
                  {selectedMessages.loading ? (
                    <LoaderCircle aria-hidden="true" className="spin" size={16} />
                  ) : (
                    <RefreshCw aria-hidden="true" size={16} />
                  )}
                </button>
                <ConnectionBadge status={status} socketConnected={socketConnected} />
              </div>
            </header>

            <div aria-live="polite" className="chat-thread" ref={chatThreadRef}>
              {selectedMessages.loading ? (
                <LoadingState label="Loading conversation…" />
              ) : selectedMessages.error ? (
                <div className="chat-history-error">
                  <ErrorState
                    description={selectedMessages.error}
                    title="Could not load messages"
                  />
                  <button
                    className="button button--secondary button--small"
                    onClick={retryMessages}
                    type="button"
                  >
                    Try again
                  </button>
                </div>
              ) : selectedMessages.items.length === 0 ? (
                <EmptyState
                  title="No messages in this chat"
                  description="The backend returned no message history for this conversation."
                />
              ) : (
                selectedMessages.items.map((message, index, items) => {
                  const previousDate = index
                    ? formatDate(items[index - 1].timestamp)
                    : ''
                  const currentDate = formatDate(message.timestamp)

                  return (
                    <div key={message.id}>
                      {currentDate !== previousDate && (
                        <div className="date-separator">{currentDate}</div>
                      )}
                      <MessageBubble
                        isGroup={selectedChat.isGroup}
                        message={message}
                      />
                    </div>
                  )
                })
              )}
            </div>

            <form className="composer-panel" onSubmit={handleSendMessage}>
              {selectedChat.aiHandoff && (
                <div className="composer-handoff" role="status">
                  <Bot aria-hidden="true" size={16} />
                  <span>
                    AI handed off this chat because it couldn’t confidently answer.
                    You can reply or switch back to AI-response.
                  </span>
                </div>
              )}
              {composerError && (
                <p className="composer-error" role="alert">
                  {composerError}
                </p>
              )}
              <textarea
                aria-label="Type a message"
                className="composer-message-input"
                disabled={
                  selectedChat.aiMode === 'AI_RESPONSE' ||
                  isSending ||
                  isUpdatingMode
                }
                onChange={(event) => setComposerDraft(event.target.value)}
                maxLength={4096}
                placeholder={
                  selectedChat.aiMode === 'AI_RESPONSE'
                    ? 'AI-response is handling this chat'
                    : 'Type a message'
                }
                rows={2}
                value={composerDraft}
              />
              <div className="composer-controls">
                <label className="reply-mode-control">
                  <span className="sr-only">Reply mode</span>
                  <select
                    disabled={isUpdatingMode || isSending}
                    onChange={handleAiModeChange}
                    value={pendingAiMode || selectedChat.aiMode || 'AI_RESPONSE'}
                  >
                    <option value="MY_REPLY">My reply</option>
                    <option value="AI_RESPONSE">AI-response</option>
                    <option value="AI_SUGGESTION">AI-suggestion</option>
                  </select>
                </label>
                <span className="composer-control-spacer" />
                {selectedChat.aiMode === 'AI_SUGGESTION' && (
                  <button
                    className="button button--secondary button--small"
                    disabled={isSuggesting || selectedMessages.loading}
                    onClick={handleSuggestReply}
                    type="button"
                  >
                    {isSuggesting ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="spin"
                        size={15}
                      />
                    ) : (
                      <Sparkles aria-hidden="true" size={15} />
                    )}
                    Suggest reply
                  </button>
                )}
                {selectedChat.aiMode !== 'AI_RESPONSE' && (
                  <button
                    className="button button--primary button--small composer-send-button"
                    disabled={!composerDraft.trim() || isSending}
                    type="submit"
                  >
                    {isSending ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="spin"
                        size={15}
                      />
                    ) : (
                      <Send aria-hidden="true" size={15} />
                    )}
                    Send
                  </button>
                )}
              </div>
            </form>
          </>
        ) : chatLoading ? (
          <div className="chat-panel-empty">
            <LoadingState label="Loading chats…" />
          </div>
        ) : (
          <div className="chat-panel-empty">
            <EmptyState
              title={
                requestedChatId
                  ? 'No conversation found for this contact'
                  : 'Select a conversation'
              }
              description={
                requestedChatId
                  ? 'This contact is not present in the backend chat list.'
                  : 'Choose a WhatsApp chat to view its recent messages.'
              }
            />
          </div>
        )}
      </section>
    </div>
  )
}
