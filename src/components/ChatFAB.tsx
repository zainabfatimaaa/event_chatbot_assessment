import React from 'react';
import './ChatFAB.css';

interface Props {
  onClick: () => void;
  hasPending: boolean;
  isOpen: boolean;
}

export function ChatFAB({ onClick, hasPending, isOpen }: Props) {
  return (
    <button
      className={`chat-fab ${isOpen ? 'chat-fab--open' : ''}`}
      onClick={onClick}
      aria-label="Open AI Assistant"
    >
      <span className="chat-fab__icon">{isOpen ? '✕' : '🤖'}</span>
      {hasPending && !isOpen && (
        <span className="chat-fab__badge">●</span>
      )}
      {!isOpen && (
        <span className="chat-fab__label">AI Assistant</span>
      )}
    </button>
  );
}
