/* ─── Landing Page Data Model ─── */

export interface Speaker {
  id: string;
  name: string;
  title: string;
  company: string;
  avatar: string; // emoji fallback for demo
}

export interface Sponsor {
  id: string;
  name: string;
  logo: string; // emoji fallback
  tier: 'gold' | 'silver' | 'bronze';
}

export interface AgendaItem {
  id: string;
  time: string;
  title: string;
  description: string;
  speaker?: string;
}

export interface HeroSection {
  type: 'hero';
  title: string;
  subtitle: string;
  cta: string;
  date: string;
  location: string;
}

export interface SpeakersSection {
  type: 'speakers';
  title: string;
  speakers: Speaker[];
}

export interface AgendaSection {
  type: 'agenda';
  title: string;
  items: AgendaItem[];
}

export interface SponsorsSection {
  type: 'sponsors';
  title: string;
  sponsors: Sponsor[];
}

export interface ContactSection {
  type: 'contact';
  title: string;
  email: string;
  phone: string;
  venue: string;
}

export type PageSection = HeroSection | SpeakersSection | AgendaSection | SponsorsSection | ContactSection;

export interface LandingPage {
  id: string;
  name: string;
  eventName: string;
  sections: PageSection[];
  createdAt: string;
  status: 'draft' | 'published';
}

/* ─── Chatbot State Machine ─── */

export type ChatbotMode =
  | 'idle'                  // initial greeting shown
  | 'choose_action'         // create new / modify existing
  | 'create_new_page'       // user wants a new page
  | 'create_enter_name'     // entering the new page event name
  | 'create_select_sections'// pick which sections to include
  | 'create_preview'        // preview the drafted page
  | 'create_publish_confirm'// confirm publish of new page
  | 'modify_select_page'    // choose which page to modify (if multiple)
  | 'modify_choose_type'    // add new section OR modify existing section
  | 'modify_add_section'    // select which section type to add
  | 'modify_add_preview'    // preview the new section before applying
  | 'modify_select_section' // pick a section to modify
  | 'modify_section_action' // choose: edit content / change layout / reorder / remove
  | 'modify_field'          // user is editing a specific field
  | 'modify_field_preview'  // preview field change with Apply/Skip
  | 'modify_section_preview'// preview section-level change with Apply/Skip
  | 'review_pending'        // user reviewing all pending changes
  | 'publish_confirm'       // final publish confirmation
  | 'published'             // success state
  | 'awaiting_input';       // free-text mode: user types a prompt

export interface PendingChange {
  id: string;
  sectionType: string;
  description: string;
  patch: (page: LandingPage) => LandingPage;  // pure function that applies the change
  appliedLocally: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  content: string;
  timestamp: number;
  // Optional rich content attached to the message
  rich?: RichContent;
}

export type RichContent =
  | { kind: 'page_selector'; pages: LandingPage[] }
  | { kind: 'section_selector'; sections: PageSection[] }
  | { kind: 'action_buttons'; options: ActionOption[] }
  | { kind: 'section_type_selector'; types: SectionTypeOption[] }
  | { kind: 'field_editor'; sectionType: string; fields: EditableField[] }
  | { kind: 'section_action_selector' }
  | { kind: 'apply_skip'; changeId: string; preview: string }
  | { kind: 'pending_summary'; changes: PendingChange[] }
  | { kind: 'publish_confirm' }
  | { kind: 'create_section_picker'; available: SectionTypeOption[] }
  | { kind: 'free_text_prompt' };   // show a styled "type your request" area

export interface ActionOption {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export interface SectionTypeOption {
  type: string;
  label: string;
  icon: string;
  description: string;
}

export interface EditableField {
  key: string;
  label: string;
  currentValue: string;
  placeholder: string;
}

/* ─── Highlight state for live page ─── */
export interface HighlightState {
  sectionType: string | null;  // which section is highlighted on the page
  fieldKey: string | null;     // which field within that section (if any)
  mode: 'none' | 'highlight' | 'pending' | 'applied';
}
