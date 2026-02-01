import { LandingPage, SectionTypeOption, ActionOption } from '@/types';

/* ─── Default landing page that ships "pre-built" ─── */
export const DEFAULT_PAGE: LandingPage = {
  id: 'page-1',
  name: 'TechConf 2025',
  eventName: 'TechConf 2025',
  status: 'published',
  createdAt: '2025-01-15',
  sections: [
    {
      type: 'hero',
      title: 'TechConf 2025',
      subtitle: 'The biggest technology conference of the year. Three days of innovation, networking, and inspiration.',
      cta: 'Register Now',
      date: 'March 15–17, 2025',
      location: 'San Francisco Convention Center, CA',
    },
    {
      type: 'speakers',
      title: 'Keynote Speakers',
      speakers: [
        { id: 'sp-1', name: 'Sarah Chen', title: 'VP of Engineering', company: 'NovaTech', avatar: '👩‍💻' },
        { id: 'sp-2', name: 'Marcus Rivera', title: 'Chief AI Officer', company: 'DataMind', avatar: '👨‍🔬' },
        { id: 'sp-3', name: 'Aisha Patel', title: 'Founder & CEO', company: 'CloudScale', avatar: '👩‍💼' },
      ],
    },
    {
      type: 'agenda',
      title: 'Event Agenda',
      items: [
        { id: 'ag-1', time: '9:00 AM', title: 'Opening Keynote', description: 'Welcome and vision for the future of tech.', speaker: 'Sarah Chen' },
        { id: 'ag-2', time: '11:00 AM', title: 'AI & Machine Learning Panel', description: 'Industry leaders discuss the latest in AI.', speaker: 'Marcus Rivera' },
        { id: 'ag-3', time: '1:00 PM', title: 'Networking Lunch', description: 'Connect with peers and exhibitors.' },
        { id: 'ag-4', time: '2:30 PM', title: 'Cloud Infrastructure Workshop', description: 'Hands-on session building scalable systems.', speaker: 'Aisha Patel' },
      ],
    },
    {
      type: 'sponsors',
      title: 'Our Sponsors',
      sponsors: [
        { id: 'sn-1', name: 'NovaTech', logo: '🔷', tier: 'gold' },
        { id: 'sn-2', name: 'DataMind', logo: '💎', tier: 'gold' },
        { id: 'sn-3', name: 'CloudScale', logo: '☁️', tier: 'silver' },
        { id: 'sn-4', name: 'ByteFlow', logo: '🟣', tier: 'silver' },
        { id: 'sn-5', name: 'CodeForge', logo: '⚙️', tier: 'bronze' },
      ],
    },
    {
      type: 'contact',
      title: 'Get in Touch',
      email: 'info@techconf2025.io',
      phone: '+1 (415) 555-0192',
      venue: 'San Francisco Convention Center, 801 Howard St, San Francisco, CA 94103',
    },
  ],
};

/* ─── Action options shown after the user clicks "AI Assistant" ─── */
export const MAIN_ACTIONS: ActionOption[] = [
  { id: 'create', label: 'Create New Page', icon: '✦', description: 'Build a landing page from scratch' },
  { id: 'modify', label: 'Modify Existing', icon: '✎', description: 'Edit or extend a current page' },
];

/* ─── Section types available for creation / addition ─── */
export const SECTION_TYPES: SectionTypeOption[] = [
  { type: 'hero',      label: 'Hero Banner',   icon: '🎯', description: 'Main headline & CTA' },
  { type: 'speakers',  label: 'Speakers',      icon: '🎤', description: 'Speaker cards grid' },
  { type: 'agenda',    label: 'Agenda',        icon: '📋', description: 'Schedule timeline' },
  { type: 'sponsors',  label: 'Sponsors',      icon: '🏢', description: 'Sponsor logos by tier' },
  { type: 'contact',   label: 'Contact',       icon: '📍', description: 'Contact info & venue' },
];

/* ─── Utility: generate a short unique id ─── */
let _counter = 100;
export function uid(prefix = 'id'): string {
  return `${prefix}-${++_counter}-${Date.now().toString(36)}`;
}
