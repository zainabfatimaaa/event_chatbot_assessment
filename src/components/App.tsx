import React, { useState } from 'react';
import { useChatbot } from '@/hooks/useChatbot';
import { LandingPageRenderer } from './LandingPage';
import { ChatPanel } from './ChatPanel';
import { ChatFAB } from './ChatFAB';
import './App.css';

export function App() {
  const [chatOpen, setChatOpen] = useState(false);

  const {
    activePage,
    messages,
    mode,
    pendingChanges,
    highlight,

    handleAction,
    handleCreateName,
    handleCreateSections,
    handlePublishNew,
    handleModifyAction,
    handleAddSectionType,
    handleSelectSection,
    handleSectionAction,
    handleFreePrompt,
    handleApplySkip,
    handleReviewPublish,
    handleFinalPublish,
    handlePostApply,
  } = useChatbot();

  const hasPending = pendingChanges.some(c => c.appliedLocally);

  /* Route onAction: some actions need special routing */
  const routeAction = (actionId: string) => {
    if (actionId === 'create') {
      handleAction('create');
    } else if (actionId === 'modify') {
      handleAction('modify');
    } else if (['add_section', 'modify_section', 'free_prompt'].includes(actionId)) {
      handleModifyAction(actionId);
    } else if (actionId === 'review_publish') {
      handleReviewPublish();
    } else {
      // fallback
      handleAction(actionId);
    }
  };

  /* Route onPublishConfirm based on mode */
  const routePublish = (confirmed: boolean) => {
    if (mode === 'create_publish_confirm') {
      handlePublishNew(confirmed);
    } else if (mode === 'publish_confirm') {
      handleFinalPublish(confirmed);
    }
  };

  return (
    <div className="app">
      {/* Landing Page (takes full viewport) */}
      <div className="app__page">
        <LandingPageRenderer
          page={activePage}
          highlight={highlight}
          pendingChanges={pendingChanges}
        />
      </div>

      {/* FAB */}
      <ChatFAB
        onClick={() => setChatOpen(prev => !prev)}
        hasPending={hasPending}
        isOpen={chatOpen}
      />

      {/* Chat Panel */}
      <ChatPanel
        messages={messages}
        mode={mode}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        onAction={routeAction}
        onSelectSection={handleSelectSection}
        onSectionAction={handleSectionAction}
        onAddSectionType={handleAddSectionType}
        onCreateName={handleCreateName}
        onCreateSections={handleCreateSections}
        onApplySkip={handleApplySkip}
        onPublishConfirm={routePublish}
        onFreePrompt={handleFreePrompt}
        onPostApply={handlePostApply}
      />
    </div>
  );
}
