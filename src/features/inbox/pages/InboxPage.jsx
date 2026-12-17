import {
  ArrowLeft,
  Check,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Mic,
  Paperclip,
  Search,
  Send,
  Smile,
  Sparkles,
  Video,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { mockConversations } from '../services/conversationMock'

const escapeForSearch = (value = '') => value.toLowerCase().trim()

const getPreviewText = (message) => {
  if (!message) {
    return 'No messages yet'
  }

  if (message.type === 'text') {
    return message.text
  }

  if (message.type === 'image') {
    return 'Image attachment'
  }

  if (message.type === 'video') {
    return 'Video attachment'
  }

  if (message.type === 'voice') {
    return 'Voice note'
  }

  if (message.type === 'document') {
    return message.label || 'Document attachment'
  }

  return 'Shared content'
}

const getAIReply = (conversation) => {
  const latestIncoming = [...conversation.messages]
    .reverse()
    .find((message) => message.sender === 'them')

  const personalizedName = conversation.name.split(' ')[0]
  const promptText = latestIncoming?.text || 'Thanks for the update.'

  return `Hi ${personalizedName}, thanks for the note. I’ve reviewed the latest update and can help move this forward quickly. I’ll keep the response clear, warm, and aligned with your current plan. ${promptText}`
}

function MessageBubble({ message }) {
  const isMe = message.sender === 'me'

  const renderMedia = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="message-media message-media--image">
            <ImageIcon size={18} />
            <span>{message.imageLabel || 'Image'}</span>
          </div>
        )
      case 'video':
        return (
          <div className="message-media message-media--video">
            <Video size={18} />
            <span>{message.label || 'Video'}</span>
          </div>
        )
      case 'voice':
        return (
          <div className="message-media message-media--voice">
            <Mic size={18} />
            <span>Voice note · {message.duration || '0:30'}</span>
          </div>
        )
      case 'document':
        return (
          <div className="message-media message-media--document">
            <FileText size={18} />
            <span>{message.label || 'Document'}</span>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className={`message-row message-row--${isMe ? 'me' : 'them'}`}>
      <div className="message-bubble">
        {message.ai && <span className="ai-tag">AI</span>}
        {message.type === 'text' ? <p>{message.text}</p> : renderMedia()}
        <div className="message-meta">
          <time>{message.time}</time>
          {isMe && (
            <span className="message-status">
              {message.status === 'read' ? '✓✓' : message.status === 'sent' ? '✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export function InboxPage() {
  const [conversations, setConversations] = useState(mockConversations)
  const [selectedId, setSelectedId] = useState(mockConversations[0].id)
  const [searchTerm, setSearchTerm] = useState('')
  const [draftMessage, setDraftMessage] = useState('')
  const [aiEnabled, setAiEnabled] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedReply, setGeneratedReply] = useState('')
  const [showMobileChat, setShowMobileChat] = useState(false)
  const [inboxListWidth, setInboxListWidth] = useState(null)
  const [inboxMaxListWidth, setInboxMaxListWidth] = useState(null)
  const [isResizingInbox, setIsResizingInbox] = useState(false)
  const inboxShellRef = useRef(null)
  const resizeStartRef = useRef(null)
  const messagesEndRef = useRef(null)

  const filteredConversations = useMemo(() => {
    const normalizedQuery = escapeForSearch(searchTerm)

    return conversations.filter((conversation) => {
      const matchesName = escapeForSearch(conversation.name).includes(normalizedQuery)
      const matchesText = conversation.messages.some((message) => {
        const text = message.type === 'text' ? message.text : getPreviewText(message)
        return escapeForSearch(text).includes(normalizedQuery)
      })

      if (!normalizedQuery) {
        return true
      }

      return matchesName || matchesText
    })
  }, [conversations, searchTerm])

  const selectedConversation =
    conversations.find((conversation) => conversation.id === selectedId) || conversations[0]

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [selectedConversation?.messages.length, selectedId])

  const handleSelectConversation = (conversationId) => {
    setSelectedId(conversationId)
    setShowMobileChat(true)
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unread: 0 } : conversation,
      ),
    )
  }

  const addMessageToConversation = (newMessage) => {
    setConversations((current) =>
      current.map((conversation) => {
        if (conversation.id !== selectedId) {
          return conversation
        }

        return {
          ...conversation,
          messages: [...conversation.messages, newMessage],
          unread: 0,
        }
      }),
    )
  }

  const handleSendMessage = () => {
    const trimmed = draftMessage.trim()
    if (!trimmed) {
      return
    }

    const newMessage = {
      id: `message-${Date.now()}`,
      sender: 'me',
      type: 'text',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: 'Today',
      status: 'sent',
    }

    addMessageToConversation(newMessage)
    setDraftMessage('')
  }

  const handleGenerateReply = () => {
    if (!aiEnabled || isGenerating) {
      return
    }

    setIsGenerating(true)

    window.setTimeout(() => {
      setGeneratedReply(getAIReply(selectedConversation))
      setIsGenerating(false)
    }, 800)
  }

  const handleSendGeneratedReply = () => {
    const trimmed = generatedReply.trim()
    if (!trimmed) {
      return
    }

    addMessageToConversation({
      id: `ai-${Date.now()}`,
      sender: 'me',
      type: 'text',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: 'Today',
      status: 'sent',
      ai: true,
    })

    setGeneratedReply('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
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
    const currentWidth = inboxListWidth || listPanel?.getBoundingClientRect().width || shellWidth * 0.3
    const maxWidth = Math.max(240, shellWidth - 360)
    setInboxMaxListWidth(maxWidth)
    const direction = event.key === 'ArrowRight' ? 1 : -1
    setInboxListWidth(Math.max(240, Math.min(currentWidth + direction * 32, maxWidth)))
  }

  if (!selectedConversation) {
    return (
      <div className="inbox-empty-state card">
        <Search size={20} />
        <h3>No conversations available</h3>
        <p>Start a new message when your chat list is ready.</p>
      </div>
    )
  }

  return (
    <>
      <div
        className={`inbox-page-shell${isResizingInbox ? ' inbox-page-shell--resizing' : ''}`}
        ref={inboxShellRef}
        style={inboxListWidth ? { '--inbox-list-width': `${inboxListWidth}px` } : undefined}
      >
        <aside className={`inbox-list-panel${showMobileChat ? ' inbox-list-panel--hidden' : ''}`}>
          <div className="inbox-toolbar">
            <div className="toolbar-header">
              <h2>Chats</h2>
            </div>

            <label className="search-field" htmlFor="conversation-search">
              <Search aria-hidden="true" size={15} />
              <input
                id="conversation-search"
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search conversations"
                type="text"
                value={searchTerm}
              />
            </label>
          </div>

          <div className="conversation-list">
            {filteredConversations.length === 0 ? (
              <div className="empty-state-inline">
                <Search size={18} />
                <p>No conversations match your search.</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const lastMessage = conversation.messages[conversation.messages.length - 1]

                return (
                  <button
                    className={`conversation-item${selectedId === conversation.id ? ' conversation-item--active' : ''}`}
                    key={conversation.id}
                    onClick={() => handleSelectConversation(conversation.id)}
                    type="button"
                  >
                    <div className="avatar">{conversation.avatar}</div>
                    <div className="conversation-copy">
                      <div className="conversation-topline">
                        <strong>{conversation.name}</strong>
                        <span>{lastMessage?.time || 'Now'}</span>
                      </div>
                      <div className="conversation-preview-row">
                        <p>{getPreviewText(lastMessage)}</p>
                        {conversation.unread > 0 && <span className="unread-badge">{conversation.unread}</span>}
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
          <div className="chat-header">
            <div className="chat-header-left">
              <button
                aria-label="Back to conversations"
                className="back-button mobile-only"
                onClick={() => setShowMobileChat(false)}
                type="button"
              >
                <ArrowLeft size={18} />
              </button>

              <div className="avatar avatar--large">{selectedConversation.avatar}</div>
              <div className="chat-contact-copy">
                <strong>{selectedConversation.name}</strong>
                <span>{selectedConversation.status}</span>
                <small>{selectedConversation.phone}</small>
              </div>
            </div>

          </div>

          <div className="chat-thread" ref={messagesEndRef}>
            {selectedConversation.messages.map((message, index) => {
              const previousMessage = selectedConversation.messages[index - 1]
              const showDate = !previousMessage || previousMessage.date !== message.date

              return (
                <div key={message.id}>
                  {showDate && <div className="date-separator">{message.date}</div>}
                  <MessageBubble message={message} />
                </div>
              )
            })}
          </div>

          <div className="composer-panel">
            <div className="composer-actions">
              <div className="ai-toggle-group">
                <span className="ai-status-label">{aiEnabled ? 'AI Enabled' : 'AI Disabled'}</span>
                <button
                  aria-label={aiEnabled ? 'Disable AI replies' : 'Enable AI replies'}
                  className={`toggle${aiEnabled ? ' toggle--checked' : ''}`}
                  onClick={() => setAiEnabled((enabled) => !enabled)}
                  type="button"
                >
                  <span className="toggle-thumb" />
                </button>
              </div>

              <button
                className="button button--secondary button--small"
                disabled={isGenerating || !aiEnabled}
                onClick={handleGenerateReply}
                type="button"
              >
                {isGenerating ? <LoaderCircle className="spin" size={14} /> : <Sparkles size={14} />}
                Generate Reply
              </button>
            </div>

            <div className="composer-box">
              <button aria-label="Add emoji" className="icon-button" type="button">
                <Smile size={16} />
              </button>
              <button aria-label="Attach file" className="icon-button" type="button">
                <Paperclip size={16} />
              </button>
              <input
                aria-label="Message composer"
                onChange={(event) => setDraftMessage(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                type="text"
                value={draftMessage}
              />
              {draftMessage.trim() && (
                <button
                  className="button button--primary button--small"
                  onClick={handleSendMessage}
                  type="button"
                >
                  <Send size={14} />
                  Send
                </button>
              )}
            </div>

            {generatedReply && (
              <div className="generated-reply-draft">
                <div className="generated-reply-header">
                  <Sparkles size={14} />
                  <span>AI draft</span>
                </div>

                <textarea
                  onChange={(event) => setGeneratedReply(event.target.value)}
                  rows={4}
                  value={generatedReply}
                />

                <div className="generated-reply-actions">
                  <button className="button button--secondary button--small" onClick={handleGenerateReply} type="button">
                    Regenerate
                  </button>
                  <button className="button button--primary button--small" onClick={handleSendGeneratedReply} type="button">
                    Send
                  </button>
                </div>
              </div>
            )}

            <div className="composer-status-row">
              <span className="composer-status"><Check size={13} /> {aiEnabled ? 'AI enabled' : 'AI disabled'}</span>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
