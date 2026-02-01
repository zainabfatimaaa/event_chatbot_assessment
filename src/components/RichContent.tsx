import React, { useState } from 'react';
import { RichContent, PageSection } from '@/types';
import { SECTION_TYPES } from '@/data/seedData';
import './RichContent.css';

interface Props {
  rich: RichContent;
  onAction?: (actionId: string) => void;
  onSelectSection?: (section: PageSection) => void;
  onSectionAction?: (action: string) => void;
  onAddSectionType?: (type: string) => void;
  onCreateSections?: (types: string[]) => void;
  onApplySkip?: (changeId: string, apply: boolean) => void;
  onPublishConfirm?: (confirmed: boolean) => void;
}

export function RichContentRenderer({
  rich,
  onAction,
  onSelectSection,
  onSectionAction,
  onAddSectionType,
  onCreateSections,
  onApplySkip,
  onPublishConfirm,
}: Props) {
  switch (rich.kind) {

    /* ─── Action Buttons (main menu, post-apply menu) ─── */
    case 'action_buttons':
      return (
        <div className="rc-actions">
          {rich.options.map(opt => (
            <button
              key={opt.id}
              className="rc-action-btn"
              onClick={() => onAction?.(opt.id)}
            >
              <span className="rc-action-btn__icon">{opt.icon}</span>
              <div className="rc-action-btn__text">
                <span className="rc-action-btn__label">{opt.label}</span>
                <span className="rc-action-btn__desc">{opt.description}</span>
              </div>
            </button>
          ))}
        </div>
      );

    /* ─── Section Selector (pick which section to modify) ─── */
    case 'section_selector':
      return (
        <div className="rc-section-list">
          {rich.sections.map((section) => {
            const meta = SECTION_TYPES.find(s => s.type === section.type);
            return (
              <button
                key={section.type}
                className="rc-section-btn"
                onClick={() => onSelectSection?.(section)}
              >
                <span className="rc-section-btn__icon">{meta?.icon}</span>
                <div className="rc-section-btn__text">
                  <span className="rc-section-btn__label">{meta?.label || section.type}</span>
                  <span className="rc-section-btn__hint">{meta?.description}</span>
                </div>
                <span className="rc-section-btn__arrow">›</span>
              </button>
            );
          })}
        </div>
      );

    /* ─── Section Type Selector (add new section to page) ─── */
    case 'section_type_selector':
      return (
        <div className="rc-section-list">
          {rich.types.map(st => (
            <button
              key={st.type}
              className="rc-section-btn"
              onClick={() => onAddSectionType?.(st.type)}
            >
              <span className="rc-section-btn__icon">{st.icon}</span>
              <div className="rc-section-btn__text">
                <span className="rc-section-btn__label">{st.label}</span>
                <span className="rc-section-btn__hint">{st.description}</span>
              </div>
              <span className="rc-section-btn__arrow">+</span>
            </button>
          ))}
        </div>
      );

    /* ─── Section Action Selector (edit / remove / free prompt for selected section) ─── */
    case 'section_action_selector':
      return (
        <div className="rc-actions">
          <button className="rc-action-btn" onClick={() => onSectionAction?.('free_prompt')}>
            <span className="rc-action-btn__icon">💬</span>
            <div className="rc-action-btn__text">
              <span className="rc-action-btn__label">Type a Custom Edit</span>
              <span className="rc-action-btn__desc">Tell me exactly what to change</span>
            </div>
          </button>
          <button className="rc-action-btn rc-action-btn--danger" onClick={() => onSectionAction?.('remove')}>
            <span className="rc-action-btn__icon">🗑️</span>
            <div className="rc-action-btn__text">
              <span className="rc-action-btn__label">Remove Section</span>
              <span className="rc-action-btn__desc">Delete this entire section</span>
            </div>
          </button>
        </div>
      );

    /* ─── Create: Section Picker (multi-select) ─── */
    case 'create_section_picker':
      return <CreateSectionPicker available={rich.available} onConfirm={onCreateSections} />;

    /* ─── Apply / Skip widget ─── */
    case 'apply_skip':
      return (
        <div className="rc-apply-skip">
          <div className="rc-apply-skip__preview">
            <span className="rc-apply-skip__label">Change Preview</span>
            <p className="rc-apply-skip__desc">{rich.preview}</p>
          </div>
          <div className="rc-apply-skip__actions">
            <button className="rc-btn rc-btn--apply" onClick={() => onApplySkip?.(rich.changeId, true)}>
              ✓ Apply
            </button>
            <button className="rc-btn rc-btn--skip" onClick={() => onApplySkip?.(rich.changeId, false)}>
              ✕ Skip
            </button>
          </div>
        </div>
      );

    /* ─── Pending Summary ─── */
    case 'pending_summary':
      return (
        <div className="rc-summary">
          <div className="rc-summary__list">
            {rich.changes.map((c, i) => (
              <div key={c.id} className="rc-summary__item">
                <span className="rc-summary__num">{i + 1}</span>
                <span className="rc-summary__text">{c.description}</span>
                <span className="rc-summary__badge badge-pending" style={{ animation: 'none', opacity: 1 }}>
                  Pending
                </span>
              </div>
            ))}
          </div>
          <div className="rc-summary__actions">
            <button className="rc-btn rc-btn--publish" onClick={() => onPublishConfirm?.(true)}>
              🚀 Publish All Changes
            </button>
            <button className="rc-btn rc-btn--skip" onClick={() => onPublishConfirm?.(false)}>
              Cancel
            </button>
          </div>
        </div>
      );

    /* ─── Publish Confirm (for new page) ─── */
    case 'publish_confirm':
      return (
        <div className="rc-apply-skip">
          <div className="rc-apply-skip__actions">
            <button className="rc-btn rc-btn--publish" onClick={() => onPublishConfirm?.(true)}>
              🚀 Publish Page
            </button>
            <button className="rc-btn rc-btn--skip" onClick={() => onPublishConfirm?.(false)}>
              Discard Draft
            </button>
          </div>
        </div>
      );

    /* ─── Free Text Prompt hint ─── */
    case 'free_text_prompt':
      return (
        <div className="rc-free-hint">
          <p className="rc-free-hint__text">👆 Type your request in the box below</p>
        </div>
      );

    default:
      return null;
  }
}

/* ─── Sub-component: multi-select section picker for create flow ─── */
function CreateSectionPicker({ available, onConfirm }: { available: typeof SECTION_TYPES; onConfirm?: (types: string[]) => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(['hero'])); // hero pre-selected

  const toggle = (type: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type); else next.add(type);
      return next;
    });
  };

  return (
    <div className="rc-section-picker">
      <div className="rc-section-picker__grid">
        {available.map(st => {
          const isOn = selected.has(st.type);
          return (
            <button
              key={st.type}
              className={`rc-picker-chip ${isOn ? 'rc-picker-chip--on' : ''}`}
              onClick={() => toggle(st.type)}
            >
              <span className="rc-picker-chip__icon">{st.icon}</span>
              <span className="rc-picker-chip__label">{st.label}</span>
            </button>
          );
        })}
      </div>
      <button
        className="rc-btn rc-btn--apply rc-section-picker__confirm"
        disabled={selected.size === 0}
        onClick={() => onConfirm?.(Array.from(selected))}
      >
        Create Page with {selected.size} section{selected.size !== 1 ? 's' : ''} →
      </button>
    </div>
  );
}
