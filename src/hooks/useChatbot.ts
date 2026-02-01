import { useState, useCallback, useRef } from 'react';
import {
  ChatMessage, ChatbotMode, LandingPage, PendingChange,
  HighlightState, PageSection, RichContent
} from '@/types';
import { DEFAULT_PAGE, MAIN_ACTIONS, SECTION_TYPES, uid } from '@/data/seedData';
import { parseUserPrompt } from '@/utils/promptParser';

/* ─── Helper: build a bot message ─── */
function botMsg(content: string, rich?: RichContent): ChatMessage {
  return { id: uid('msg'), role: 'bot', content, timestamp: Date.now(), rich };
}
function userMsg(content: string): ChatMessage {
  return { id: uid('msg'), role: 'user', content, timestamp: Date.now() };
}

/* ─── Default new-page template builder ─── */
function buildNewPage(eventName: string, sectionTypes: string[]): LandingPage {
  const sections: PageSection[] = [];
  if (sectionTypes.includes('hero')) {
    sections.push({
      type: 'hero',
      title: eventName,
      subtitle: `Welcome to ${eventName}. An unforgettable experience awaits.`,
      cta: 'Get Your Ticket',
      date: 'TBD',
      location: 'TBD',
    });
  }
  if (sectionTypes.includes('speakers')) {
    sections.push({
      type: 'speakers',
      title: 'Featured Speakers',
      speakers: [
        { id: uid('sp'), name: 'Alex Morgan', title: 'Tech Visionary', company: 'FutureCorp', avatar: '👨‍💻' },
      ],
    });
  }
  if (sectionTypes.includes('agenda')) {
    sections.push({
      type: 'agenda',
      title: 'Agenda',
      items: [
        { id: uid('ag'), time: '10:00 AM', title: 'Opening Remarks', description: 'Kick off the event.' },
      ],
    });
  }
  if (sectionTypes.includes('sponsors')) {
    sections.push({
      type: 'sponsors',
      title: 'Sponsors',
      sponsors: [
        { id: uid('sn'), name: 'StarUp Co.', logo: '⭐', tier: 'gold' },
      ],
    });
  }
  if (sectionTypes.includes('contact')) {
    sections.push({
      type: 'contact',
      title: 'Contact Us',
      email: `info@${eventName.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: '+1 (555) 000-0000',
      venue: 'Venue TBD',
    });
  }
  return {
    id: uid('page'),
    name: eventName,
    eventName,
    sections,
    createdAt: new Date().toISOString().split('T')[0],
    status: 'draft',
  };
}

export function useChatbot() {
  /* ─── Pages state ─── */
  const [pages, setPages] = useState<LandingPage[]>([DEFAULT_PAGE]);
  const [activePage, setActivePage] = useState<LandingPage>(DEFAULT_PAGE);
  const [publishedPages, setPublishedPages] = useState<LandingPage[]>([DEFAULT_PAGE]);

  /* ─── Chat state ─── */
  const [messages, setMessages] = useState<ChatMessage[]>([
    botMsg(
      '👋 Welcome to the **EventFlow AI Assistant**! I can help you manage your event landing pages.\n\nWhat would you like to do?',
      { kind: 'action_buttons', options: MAIN_ACTIONS }
    ),
  ]);
  const [mode, setMode] = useState<ChatbotMode>('choose_action');
  const [pendingChanges, setPendingChanges] = useState<PendingChange[]>([]);
  const [highlight, setHighlight] = useState<HighlightState>({ sectionType: null, fieldKey: null, mode: 'none' });

  /* ─── Temp state for create flow ─── */
  const createFlowRef = useRef<{ eventName?: string; selectedSections?: string[] }>({});

  /* ─── Utility: push messages ─── */
  const push = useCallback((msgs: ChatMessage[]) => {
    setMessages(prev => [...prev, ...msgs]);
  }, []);

  /* ─── MAIN ACTION HANDLER ─── */
  const handleAction = useCallback((actionId: string) => {
    if (actionId === 'create') {
      push([
        userMsg('Create a new landing page'),
        botMsg('Great! Let\'s build a new landing page for your event.\n\n📝 What is the name of your event?'),
      ]);
      setMode('create_enter_name');
    } else if (actionId === 'modify') {
      push([
        userMsg('Modify an existing page'),
        botMsg(
          `I can see you have **${pages.length}** page(s). Let's modify **"${activePage.eventName}"**.\n\nWhat would you like to do?`,
          {
            kind: 'action_buttons',
            options: [
              { id: 'add_section',    label: 'Add a New Section',    icon: '＋', description: 'Insert a section into the page' },
              { id: 'modify_section', label: 'Modify a Section',     icon: '✎',  description: 'Edit or update an existing section' },
              { id: 'free_prompt',    label: 'Tell Me What to Do',   icon: '💬', description: 'Type a natural-language request' },
            ],
          }
        ),
      ]);
      setMode('modify_choose_type');
    }
  }, [pages, activePage, push]);

  /* ─── CREATE FLOW ─── */
  const handleCreateName = useCallback((name: string) => {
    createFlowRef.current.eventName = name;
    push([
      userMsg(name),
      botMsg(
        `Awesome! We'll create a page for **"${name}"**.\n\n📦 Now select which sections you'd like to include:`,
        { kind: 'create_section_picker', available: SECTION_TYPES }
      ),
    ]);
    setMode('create_select_sections');
  }, [push]);

  const handleCreateSections = useCallback((selectedTypes: string[]) => {
    createFlowRef.current.selectedSections = selectedTypes;
    const labels = SECTION_TYPES.filter(s => selectedTypes.includes(s.type)).map(s => s.label);
    const newPage = buildNewPage(createFlowRef.current.eventName!, selectedTypes);

    push([
      userMsg(`Selected: ${labels.join(', ')}`),
      botMsg(
        `✅ I've drafted your page with: **${labels.join(', ')}**.\n\nThe preview is shown on the right. Would you like to publish this page?`,
        { kind: 'publish_confirm' }
      ),
    ]);
    // Show as draft
    setActivePage(newPage);
    setMode('create_publish_confirm');
  }, [push]);

  const handlePublishNew = useCallback((confirmed: boolean) => {
    if (confirmed) {
      const page = { ...activePage, status: 'published' as const };
      setPages(prev => [...prev, page]);
      setPublishedPages(prev => [...prev, page]);
      setActivePage(page);
      push([
        userMsg('Publish'),
        botMsg('🎉 **Page published successfully!**\n\nYour new landing page is now live. You can continue modifying it or create another one.', {
          kind: 'action_buttons',
          options: MAIN_ACTIONS,
        }),
      ]);
      setMode('choose_action');
    } else {
      push([
        userMsg('Cancel'),
        botMsg('No problem! The draft has been discarded. Let me know if you\'d like to try again.', {
          kind: 'action_buttons',
          options: MAIN_ACTIONS,
        }),
      ]);
      setActivePage(pages[0]);
      setMode('choose_action');
    }
  }, [activePage, pages, push]);

  /* ─── MODIFY FLOW ─── */
  const handleModifyAction = useCallback((actionId: string) => {
    if (actionId === 'add_section') {
      // Show section types that are NOT already on the page
      const existing = activePage.sections.map(s => s.type);
      const available = SECTION_TYPES.filter(s => !existing.includes(s.type));
      if (available.length === 0) {
        push([
          userMsg('Add a new section'),
          botMsg('🤔 Your page already has all available section types. You can modify existing sections instead.', {
            kind: 'action_buttons',
            options: [
              { id: 'modify_section', label: 'Modify a Section', icon: '✎', description: 'Edit an existing section' },
              { id: 'free_prompt', label: 'Tell Me What to Do', icon: '💬', description: 'Type a request' },
            ],
          }),
        ]);
        setMode('modify_choose_type');
        return;
      }
      push([
        userMsg('Add a new section'),
        botMsg('Which section type would you like to add?', { kind: 'section_type_selector', types: available }),
      ]);
      setMode('modify_add_section');
    } else if (actionId === 'modify_section') {
      push([
        userMsg('Modify a section'),
        botMsg('Which section would you like to modify? Click on one below:', { kind: 'section_selector', sections: activePage.sections }),
      ]);
      setMode('modify_select_section');
      setHighlight({ sectionType: null, fieldKey: null, mode: 'none' });
    } else if (actionId === 'free_prompt') {
      push([
        userMsg('I\'ll type what I need'),
        botMsg('Sure! Tell me what changes you\'d like to make. For example:\n• *"Add a new speaker named David Lee"*\n• *"Remove the last agenda item"*\n• *"Change the hero title to Innovation Summit 2025"*\n• *"Add a new sponsor"*', { kind: 'free_text_prompt' }),
      ]);
      setMode('awaiting_input');
    }
  }, [activePage, push]);

  /* ─── ADD SECTION (to existing page) ─── */
  const handleAddSectionType = useCallback((sectionType: string) => {
    const label = SECTION_TYPES.find(s => s.type === sectionType)?.label || sectionType;

    // Build a new section of that type
    let newSection: PageSection;
    switch (sectionType) {
      case 'hero':
        newSection = { type: 'hero', title: activePage.eventName, subtitle: 'New hero section', cta: 'Learn More', date: 'TBD', location: 'TBD' };
        break;
      case 'speakers':
        newSection = { type: 'speakers', title: 'Speakers', speakers: [{ id: uid('sp'), name: 'New Speaker', title: 'Title', company: 'Company', avatar: '🎤' }] };
        break;
      case 'agenda':
        newSection = { type: 'agenda', title: 'Agenda', items: [{ id: uid('ag'), time: '10:00 AM', title: 'New Event', description: 'Description here.' }] };
        break;
      case 'sponsors':
        newSection = { type: 'sponsors', title: 'Sponsors', sponsors: [{ id: uid('sn'), name: 'New Sponsor', logo: '🏢', tier: 'silver' }] };
        break;
      case 'contact':
        newSection = { type: 'contact', title: 'Contact', email: 'info@event.com', phone: '+1 (555) 000-0000', venue: 'Venue TBD' };
        break;
      default:
        return;
    }

    const change: PendingChange = {
      id: uid('change'),
      sectionType,
      description: `Add new "${label}" section to the page`,
      appliedLocally: false,
      patch: (p) => ({ ...p, sections: [...p.sections, newSection] }),
    };

    // Apply to preview immediately (locally) so user can see it
    const previewPage = change.patch(activePage);
    setActivePage(previewPage);
    setHighlight({ sectionType, fieldKey: null, mode: 'pending' });

    push([
      userMsg(`Add ${label} section`),
      botMsg(
        `👀 I've added a **${label}** section to your page as a preview. You can see it highlighted on the right.\n\nWould you like to keep this change or skip it?`,
        { kind: 'apply_skip', changeId: change.id, preview: change.description }
      ),
    ]);
    setPendingChanges(prev => [...prev, change]);
    setMode('modify_add_preview');
  }, [activePage, push]);

  /* ─── MODIFY SECTION: select section → pick action ─── */
  const handleSelectSection = useCallback((section: PageSection) => {
    setHighlight({ sectionType: section.type, fieldKey: null, mode: 'highlight' });
    push([
      userMsg(`Modify ${section.type} section`),
      botMsg(
        `You selected the **${section.type === 'hero' ? 'Hero Banner' : section.type.charAt(0).toUpperCase() + section.type.slice(1)}** section. What would you like to do?`,
        { kind: 'section_action_selector' }
      ),
    ]);
    setMode('modify_section_action');
  }, [push]);

  /* ─── SECTION ACTION: edit / reorder / remove ─── */
  const handleSectionAction = useCallback((action: string) => {
    const section = activePage.sections.find(s => s.type === highlight.sectionType);
    if (!section) return;

    if (action === 'free_prompt') {
      push([
        userMsg('Type a custom edit'),
        botMsg(`OK! Tell me what you\'d like to change in the **${highlight.sectionType}** section. For example:\n• *"Add a speaker named [Name]"*\n• *"Remove the last item"*\n• *"Change the title to [New Title]"*`, { kind: 'free_text_prompt' }),
      ]);
      setMode('awaiting_input');
    } else if (action === 'remove') {
      const change: PendingChange = {
        id: uid('change'),
        sectionType: highlight.sectionType!,
        description: `Remove the entire "${highlight.sectionType}" section`,
        appliedLocally: false,
        patch: (p) => ({ ...p, sections: p.sections.filter(s => s.type !== highlight.sectionType) }),
      };
      const previewPage = change.patch(activePage);
      setActivePage(previewPage);
      setHighlight({ ...highlight, mode: 'pending' });
      push([
        userMsg('Remove this section'),
        botMsg(
          `🗑️ I've removed the **${highlight.sectionType}** section as a preview. Would you like to apply or skip this change?`,
          { kind: 'apply_skip', changeId: change.id, preview: change.description }
        ),
      ]);
      setPendingChanges(prev => [...prev, change]);
      setMode('modify_section_preview');
    }
  }, [activePage, highlight, push]);

  /* ─── FREE-TEXT PROMPT HANDLER ─── */
  const handleFreePrompt = useCallback((text: string) => {
    const intent = parseUserPrompt(text, activePage);

    push([userMsg(text)]);

    if (!intent.matched) {
      push([botMsg(intent.description, { kind: 'free_text_prompt' })]);
      return;
    }

    if (!intent.patch) {
      // Matched section + action but no concrete patch (help message)
      push([botMsg(intent.description, { kind: 'free_text_prompt' })]);
      return;
    }

    // We have a real patch — create a PendingChange
    const change: PendingChange = {
      id: uid('change'),
      sectionType: intent.sectionType!,
      description: intent.description,
      appliedLocally: false,
      patch: intent.patch,
    };

    // Apply to page as live preview
    const previewPage = change.patch(activePage);
    setActivePage(previewPage);
    setHighlight({ sectionType: intent.sectionType!, fieldKey: null, mode: 'pending' });

    push([
      botMsg(
        `👀 I've made the following change as a **preview**:\n\n> ${change.description}\n\nYou can see it highlighted on the landing page. Would you like to **apply** or **skip** this change?`,
        { kind: 'apply_skip', changeId: change.id, preview: change.description }
      ),
    ]);
    setPendingChanges(prev => [...prev, change]);
    setMode('modify_field_preview');
  }, [activePage, push]);

  /* ─── APPLY / SKIP ─── */
  const handleApplySkip = useCallback((changeId: string, apply: boolean) => {
    const change = pendingChanges.find(c => c.id === changeId);
    if (!change) return;

    if (apply) {
      // Mark as applied, keep the page state (already applied as preview)
      setPendingChanges(prev => prev.map(c => c.id === changeId ? { ...c, appliedLocally: true } : c));
      setHighlight({ sectionType: change.sectionType, fieldKey: null, mode: 'applied' });
      push([
        userMsg('Apply'),
        botMsg(
          `✅ Change applied locally! The **${change.sectionType}** section has been updated.\n\nWould you like to make more changes or review all pending changes before publishing?`,
          {
            kind: 'action_buttons',
            options: [
              { id: 'more_changes',   label: 'More Changes',    icon: '✎',  description: 'Continue editing' },
              { id: 'review_publish', label: 'Review & Publish', icon: '📋', description: 'See all changes and publish' },
              { id: 'free_prompt',    label: 'Tell Me What to Do', icon: '💬', description: 'Type another request' },
            ],
          }
        ),
      ]);
      setMode('modify_choose_type');
    } else {
      // Revert: re-apply all OTHER applied changes on top of the published page
      const published = publishedPages.find(p => p.id === activePage.id) || DEFAULT_PAGE;
      let reverted = published;
      for (const c of pendingChanges) {
        if (c.id !== changeId && c.appliedLocally) {
          reverted = c.patch(reverted);
        }
      }
      // Remove this change from pending
      setPendingChanges(prev => prev.filter(c => c.id !== changeId));
      setActivePage(reverted);
      setHighlight({ sectionType: null, fieldKey: null, mode: 'none' });

      push([
        userMsg('Skip'),
        botMsg(
          `⏭️ Change skipped. The page has been reverted for that modification.\n\nWhat else would you like to do?`,
          {
            kind: 'action_buttons',
            options: [
              { id: 'more_changes',   label: 'More Changes',    icon: '✎',  description: 'Continue editing' },
              { id: 'review_publish', label: 'Review & Publish', icon: '📋', description: 'See all changes and publish' },
              { id: 'free_prompt',    label: 'Tell Me What to Do', icon: '💬', description: 'Type another request' },
            ],
          }
        ),
      ]);
      setMode('modify_choose_type');
    }
  }, [pendingChanges, activePage, publishedPages, push]);

  /* ─── REVIEW & PUBLISH ─── */
  const handleReviewPublish = useCallback(() => {
    const applied = pendingChanges.filter(c => c.appliedLocally);
    if (applied.length === 0) {
      push([
        userMsg('Review & Publish'),
        botMsg('There are no pending changes to publish yet. Make some edits first!', {
          kind: 'action_buttons',
          options: [
            { id: 'modify_section', label: 'Modify a Section', icon: '✎', description: 'Edit an existing section' },
            { id: 'free_prompt', label: 'Tell Me What to Do', icon: '💬', description: 'Type a request' },
          ],
        }),
      ]);
      return;
    }
    push([
      userMsg('Review & Publish'),
      botMsg(
        `📋 Here's a summary of **${applied.length} pending change(s)**:\n\n${applied.map((c, i) => `${i + 1}. ${c.description}`).join('\n')}\n\nReady to publish these changes?`,
        { kind: 'pending_summary', changes: applied }
      ),
    ]);
    setMode('publish_confirm');
  }, [pendingChanges, push]);

  /* ─── FINAL PUBLISH ─── */
  const handleFinalPublish = useCallback((confirmed: boolean) => {
    if (confirmed) {
      // The activePage already has all applied changes — just mark as published
      const published = { ...activePage, status: 'published' as const };
      setPages(prev => prev.map(p => p.id === published.id ? published : p));
      setPublishedPages(prev => {
        const idx = prev.findIndex(p => p.id === published.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = published;
          return next;
        }
        return [...prev, published];
      });
      setPendingChanges([]);
      setHighlight({ sectionType: null, fieldKey: null, mode: 'none' });
      push([
        userMsg('Publish'),
        botMsg(
          '🎉 **All changes have been published!** Your landing page is now live with the latest updates.\n\nWould you like to do anything else?',
          { kind: 'action_buttons', options: MAIN_ACTIONS }
        ),
      ]);
      setMode('choose_action');
    } else {
      push([
        userMsg('Cancel'),
        botMsg('Publishing cancelled. Your local changes are still saved. Let me know when you\'re ready.', {
          kind: 'action_buttons',
          options: [
            { id: 'more_changes', label: 'More Changes', icon: '✎', description: 'Continue editing' },
            { id: 'review_publish', label: 'Review & Publish', icon: '📋', description: 'Review and publish' },
          ],
        }),
      ]);
      setMode('modify_choose_type');
    }
  }, [activePage, push]);

  /* ─── POST-APPLY ROUTING ─── */
  const handlePostApply = useCallback((actionId: string) => {
    if (actionId === 'more_changes') {
      push([
        userMsg('Make more changes'),
        botMsg('Sure! What would you like to do next?', {
          kind: 'action_buttons',
          options: [
            { id: 'add_section',    label: 'Add a New Section',    icon: '＋', description: 'Insert a section' },
            { id: 'modify_section', label: 'Modify a Section',     icon: '✎',  description: 'Edit a section' },
            { id: 'free_prompt',    label: 'Tell Me What to Do',   icon: '💬', description: 'Type a request' },
          ],
        }),
      ]);
      setMode('modify_choose_type');
    } else if (actionId === 'review_publish') {
      handleReviewPublish();
    } else if (actionId === 'free_prompt') {
      push([
        userMsg('I\'ll type what I need'),
        botMsg('Sure! Tell me what changes you\'d like to make.', { kind: 'free_text_prompt' }),
      ]);
      setMode('awaiting_input');
    }
  }, [push, handleReviewPublish]);

  return {
    // State
    pages,
    activePage,
    messages,
    mode,
    pendingChanges,
    highlight,

    // Handlers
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
  };
}
