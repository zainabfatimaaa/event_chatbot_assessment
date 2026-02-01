import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ChatbotMode, PageSection } from '@/types';
import { RichContentRenderer } from './RichContent';
import './ChatPanel.css';

interface Props {
  messages: ChatMessage[];
  mode: ChatbotMode;
  isOpen: boolean;
  onClose: () => void;
  onAction: (id: string) => void;
  onSelectSection: (section: PageSection) => void;
  onSectionAction: (action: string) => void;
  onAddSectionType: (type: string) => void;
  onCreateName: (name: string) => void;
  onCreateSections: (types: string[]) => void;
  onApplySkip: (changeId: string, apply: boolean) => void;
  onPublishConfirm: (confirmed: boolean) => void;
  onFreePrompt: (text: string) => void;
  onPostApply: (actionId: string) => void;
}

export function ChatPanel({
  messages,
  mode,
  isOpen,
  onClose,
  onAction,
  onSelectSection,
  onSectionAction,
  onAddSectionType,
  onCreateName,
  onCreateSections,
  onApplySkip,
  onPublishConfirm,
  onFreePrompt,
  onPostApply,
}: Props) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  /* Auto-scroll to latest message */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  /* Determine if the text input should be active */
  const inputActive =
    mode === 'create_enter_name' ||
    mode === 'awaiting_input';

  const inputPlaceholder =
    mode === 'create_enter_name'
      ? 'Enter event name…'
      : 'Describe the change you want…';

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');

    if (mode === 'create_enter_name') {
      onCreateName(trimmed);
    } else if (mode === 'awaiting_input') {
      onFreePrompt(trimmed);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  /* Route rich content callbacks correctly based on current mode */
  const routeAction = (actionId: string) => {
    // Post-apply routing actions
    if (['more_changes', 'review_publish', 'free_prompt'].includes(actionId)) {
      onPostApply(actionId);
    } else {
      onAction(actionId);
    }
  };

  /* Markdown-lite: bold **text** */
  const renderText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      // Render blockquote lines starting with >
      if (part.includes('\n>')) {
        const lines = part.split('\n');
        return (
          <React.Fragment key={i}>
            {lines.map((line, li) => {
              if (line.startsWith('>')) {
                return <blockquote key={li} className="chat-blockquote">{line.slice(1).trim()}</blockquote>;
              }
              return <React.Fragment key={li}>{line}<br /></React.Fragment>;
            })}
          </React.Fragment>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className={`chat-panel ${isOpen ? 'chat-panel--open' : ''}`}>
      {/* Header */}
      <div className="chat-panel__header">
        <div className="chat-panel__header-left">
          <div className="chat-panel__avatar">🤖</div>
          <div>
            <h3 className="chat-panel__title">EventFlow AI</h3>
            <span className="chat-panel__status">● Online</span>
          </div>
        </div>
        <button className="chat-panel__close" onClick={onClose}>✕</button>
      </div>

      {/* Messages */}
      <div className="chat-panel__messages" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-msg chat-msg--${msg.role}`}>
            {msg.role === 'bot' && <div className="chat-msg__avatar">🤖</div>}
            <div className="chat-msg__bubble">
              <p className="chat-msg__text">{renderText(msg.content)}</p>
              {msg.rich && (
                <div className="chat-msg__rich">
                  <RichContentRenderer
                    rich={msg.rich}
                    onAction={routeAction}
                    onSelectSection={onSelectSection}
                    onSectionAction={onSectionAction}
                    onAddSectionType={onAddSectionType}
                    onCreateSections={onCreateSections}
                    onApplySkip={onApplySkip}
                    onPublishConfirm={onPublishConfirm}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input box */}
      <div className="chat-panel__input-area">
        <div className="chat-panel__input-row">
          <textarea
            className="chat-panel__input"
            placeholder={inputPlaceholder}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={!inputActive}
            rows={1}
            autoFocus={isOpen && inputActive}
          />
          <button
            className="chat-panel__send"
            onClick={handleSend}
            disabled={!inputActive || !input.trim()}
          >
            ↵
          </button>
        </div>
        {!inputActive && (
          <p className="chat-panel__input-hint">Use the options above to continue</p>
        )}
      </div>
    </div>
  );
}
