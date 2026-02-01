import { LandingPage, PendingChange, PageSection, Speaker, AgendaItem, Sponsor } from '@/types';
import { uid } from '@/data/seedData';

/* ─── Intent types ─── */
interface ParsedIntent {
  matched: boolean;
  sectionType?: string;
  action?: string;          // 'add' | 'edit' | 'remove' | 'reorder'
  description: string;      // human-readable summary
  patch?: (page: LandingPage) => LandingPage;
}

/* ─── Token helpers ─── */
function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9 ]/g, ' ');
}

function containsAny(text: string, words: string[]): boolean {
  return words.some(w => text.includes(w));
}

/* ─── Keyword maps for section detection ─── */
const SECTION_KEYWORDS: Record<string, string[]> = {
  hero:     ['hero', 'banner', 'headline', 'title', 'main heading', 'top section', 'header'],
  speakers: ['speaker', 'speakers', 'keynote', 'presenter', 'presenters', 'panelist'],
  agenda:   ['agenda', 'schedule', 'timeline', 'event schedule', 'program', 'timetable'],
  sponsors: ['sponsor', 'sponsors', 'partner', 'partners', 'logo', 'logos'],
  contact:  ['contact', 'reach', 'email', 'phone', 'venue', 'address', 'location', 'touch'],
};

function detectSection(text: string): string | null {
  for (const [type, keywords] of Object.entries(SECTION_KEYWORDS)) {
    if (containsAny(text, keywords)) return type;
  }
  return null;
}

/* ─── Action keyword detection ─── */
function detectAction(text: string): string {
  if (containsAny(text, ['add', 'new', 'another', 'include', 'insert', 'more', 'extra', 'one more'])) return 'add';
  if (containsAny(text, ['remove', 'delete', 'drop', 'take out', 'get rid'])) return 'remove';
  if (containsAny(text, ['change', 'update', 'edit', 'modify', 'replace', 'rename', 'reword', 'fix', 'set'])) return 'edit';
  if (containsAny(text, ['move', 'reorder', 'swap', 'rearrange'])) return 'reorder';
  return 'edit'; // fallback
}

/* ─── Section-specific patchers ─── */

function patchSpeakers(action: string, text: string, page: LandingPage): PendingChange | null {
  const section = page.sections.find(s => s.type === 'speakers');
  if (!section || section.type !== 'speakers') return null;

  if (action === 'add') {
    // Extract a name if given, else generate a placeholder
    const nameMatch = text.match(/(?:add|new|another)\s+(?:speaker\s+)?(?:named?\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
    const newName = nameMatch ? nameMatch[1] : 'Jane Williams';
    const newSpeaker: Speaker = {
      id: uid('sp'),
      name: newName,
      title: 'Industry Expert',
      company: 'Innovate Inc.',
      avatar: '🎤',
    };
    return {
      id: uid('change'),
      sectionType: 'speakers',
      description: `Add "${newSpeaker.name}" as a new speaker`,
      appliedLocally: false,
      patch: (p) => ({
        ...p,
        sections: p.sections.map(s =>
          s.type === 'speakers' ? { ...s, speakers: [...s.speakers, newSpeaker] } : s
        ),
      }),
    };
  }

  if (action === 'remove') {
    const speakers = section.speakers;
    const lastSpeaker = speakers[speakers.length - 1];
    // Try to find a name in the text
    const nameMatch = text.match(/remove\s+(?:the\s+)?(?:speaker\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
    const targetName = nameMatch ? nameMatch[1] : lastSpeaker?.name;
    const target = speakers.find(s => s.name.toLowerCase().includes((targetName || '').toLowerCase())) || lastSpeaker;
    if (!target) return null;
    return {
      id: uid('change'),
      sectionType: 'speakers',
      description: `Remove "${target.name}" from speakers`,
      appliedLocally: false,
      patch: (p) => ({
        ...p,
        sections: p.sections.map(s =>
          s.type === 'speakers' ? { ...s, speakers: s.speakers.filter(sp => sp.id !== target.id) } : s
        ),
      }),
    };
  }

  if (action === 'edit') {
    // Try to detect field edits like "change Sarah Chen's title to..."
    const titleMatch = text.match(/(?:change|update|set)\s+(?:the\s+)?title\s+(?:of\s+)?(?:the\s+)?(?:speakers?\s+section\s+)?to\s+["']?(.+?)["']?\s*$/i);
    if (titleMatch) {
      const newTitle = titleMatch[1].trim();
      return {
        id: uid('change'),
        sectionType: 'speakers',
        description: `Change speakers section title to "${newTitle}"`,
        appliedLocally: false,
        patch: (p) => ({
          ...p,
          sections: p.sections.map(s =>
            s.type === 'speakers' ? { ...s, title: newTitle } : s
          ),
        }),
      };
    }
  }
  return null;
}

function patchAgenda(action: string, text: string, page: LandingPage): PendingChange | null {
  const section = page.sections.find(s => s.type === 'agenda');
  if (!section || section.type !== 'agenda') return null;

  if (action === 'add') {
    const newItem: AgendaItem = {
      id: uid('ag'),
      time: '4:00 PM',
      title: 'Closing Ceremony',
      description: 'Wrap-up session with awards and next-steps announcement.',
    };
    return {
      id: uid('change'),
      sectionType: 'agenda',
      description: `Add a new agenda item: "${newItem.title}" at ${newItem.time}`,
      appliedLocally: false,
      patch: (p) => ({
        ...p,
        sections: p.sections.map(s =>
          s.type === 'agenda' ? { ...s, items: [...s.items, newItem] } : s
        ),
      }),
    };
  }

  if (action === 'remove') {
    const items = section.items;
    const last = items[items.length - 1];
    if (!last) return null;
    return {
      id: uid('change'),
      sectionType: 'agenda',
      description: `Remove "${last.title}" from agenda`,
      appliedLocally: false,
      patch: (p) => ({
        ...p,
        sections: p.sections.map(s =>
          s.type === 'agenda' ? { ...s, items: s.items.filter(i => i.id !== last.id) } : s
        ),
      }),
    };
  }
  return null;
}

function patchSponsors(action: string, _text: string, page: LandingPage): PendingChange | null {
  const section = page.sections.find(s => s.type === 'sponsors');
  if (!section || section.type !== 'sponsors') return null;

  if (action === 'add') {
    const newSponsor: Sponsor = {
      id: uid('sn'),
      name: 'FutureTech Labs',
      logo: '🚀',
      tier: 'silver',
    };
    return {
      id: uid('change'),
      sectionType: 'sponsors',
      description: `Add "${newSponsor.name}" as a ${newSponsor.tier} sponsor`,
      appliedLocally: false,
      patch: (p) => ({
        ...p,
        sections: p.sections.map(s =>
          s.type === 'sponsors' ? { ...s, sponsors: [...s.sponsors, newSponsor] } : s
        ),
      }),
    };
  }

  if (action === 'remove') {
    const sponsors = section.sponsors;
    const last = sponsors[sponsors.length - 1];
    if (!last) return null;
    return {
      id: uid('change'),
      sectionType: 'sponsors',
      description: `Remove "${last.name}" from sponsors`,
      appliedLocally: false,
      patch: (p) => ({
        ...p,
        sections: p.sections.map(s =>
          s.type === 'sponsors' ? { ...s, sponsors: s.sponsors.filter(sp => sp.id !== last.id) } : s
        ),
      }),
    };
  }
  return null;
}

function patchHero(action: string, text: string, page: LandingPage): PendingChange | null {
  const section = page.sections.find(s => s.type === 'hero');
  if (!section || section.type !== 'hero') return null;

  if (action === 'edit') {
    // "change title to ..." / "update subtitle to ..."
    const titleMatch = text.match(/(?:change|update|set)\s+(?:the\s+)?title\s+to\s+["']?(.+?)["']?\s*$/i);
    if (titleMatch) {
      const val = titleMatch[1].trim();
      return {
        id: uid('change'),
        sectionType: 'hero',
        description: `Update hero title to "${val}"`,
        appliedLocally: false,
        patch: (p) => ({
          ...p,
          sections: p.sections.map(s => s.type === 'hero' ? { ...s, title: val } : s),
        }),
      };
    }
    const subtitleMatch = text.match(/(?:change|update|set)\s+(?:the\s+)?subtitle\s+to\s+["']?(.+?)["']?\s*$/i);
    if (subtitleMatch) {
      const val = subtitleMatch[1].trim();
      return {
        id: uid('change'),
        sectionType: 'hero',
        description: `Update hero subtitle to "${val}"`,
        appliedLocally: false,
        patch: (p) => ({
          ...p,
          sections: p.sections.map(s => s.type === 'hero' ? { ...s, subtitle: val } : s),
        }),
      };
    }
    const ctaMatch = text.match(/(?:change|update|set)\s+(?:the\s+)?(?:cta|button)\s+(?:text\s+)?to\s+["']?(.+?)["']?\s*$/i);
    if (ctaMatch) {
      const val = ctaMatch[1].trim();
      return {
        id: uid('change'),
        sectionType: 'hero',
        description: `Update CTA button text to "${val}"`,
        appliedLocally: false,
        patch: (p) => ({
          ...p,
          sections: p.sections.map(s => s.type === 'hero' ? { ...s, cta: val } : s),
        }),
      };
    }
  }
  return null;
}

function patchContact(action: string, text: string, page: LandingPage): PendingChange | null {
  const section = page.sections.find(s => s.type === 'contact');
  if (!section || section.type !== 'contact') return null;

  if (action === 'edit') {
    const emailMatch = text.match(/(?:change|update|set)\s+(?:the\s+)?email\s+to\s+["']?(\S+@\S+)["']?/i);
    if (emailMatch) {
      const val = emailMatch[1].trim();
      return {
        id: uid('change'),
        sectionType: 'contact',
        description: `Update contact email to "${val}"`,
        appliedLocally: false,
        patch: (p) => ({
          ...p,
          sections: p.sections.map(s => s.type === 'contact' ? { ...s, email: val } : s),
        }),
      };
    }
  }
  return null;
}

/* ─── Master parse function ─── */
export function parseUserPrompt(text: string, page: LandingPage): ParsedIntent {
  const norm = normalize(text);
  const sectionType = detectSection(norm);
  const action = detectAction(norm);

  if (!sectionType) {
    return { matched: false, description: 'I couldn\'t identify which section you want to modify. Could you mention the section name (e.g., speakers, agenda, sponsors, hero, or contact)?' };
  }

  let change: PendingChange | null = null;

  switch (sectionType) {
    case 'speakers': change = patchSpeakers(action, text, page); break;
    case 'agenda':   change = patchAgenda(action, text, page);   break;
    case 'sponsors': change = patchSponsors(action, text, page); break;
    case 'hero':     change = patchHero(action, text, page);     break;
    case 'contact':  change = patchContact(action, text, page);  break;
  }

  if (change) {
    return { matched: true, sectionType, action, description: change.description, patch: change.patch };
  }

  // Fallback: we detected section + action but couldn't build a specific patch
  // Build a generic "I'll show you what I can do" response
  return {
    matched: true,
    sectionType,
    action,
    description: `I understood you want to ${action} something in the **${sectionType}** section. However, I couldn't parse the specifics. Try phrasing it as:\n• "Add a new speaker named [Name]"\n• "Remove the last agenda item"\n• "Change the hero title to [New Title]"\n• "Add a new sponsor"`,
  };
}
