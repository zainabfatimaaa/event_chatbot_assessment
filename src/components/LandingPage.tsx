import React from 'react';
import { LandingPage, HighlightState, PendingChange } from '@/types';
import './LandingPage.css';

interface Props {
  page: LandingPage;
  highlight: HighlightState;
  pendingChanges: PendingChange[];
}

export function LandingPageRenderer({ page, highlight, pendingChanges }: Props) {
  const hasPending = (sectionType: string) =>
    pendingChanges.some(c => c.sectionType === sectionType && c.appliedLocally);

  const getWrapperClass = (sectionType: string) => {
    const classes = ['lp-section'];
    if (highlight.sectionType === sectionType) {
      if (highlight.mode === 'pending') classes.push('lp-section--pending');
      else if (highlight.mode === 'highlight') classes.push('lp-section--highlight');
      else if (highlight.mode === 'applied') classes.push('lp-section--applied');
    }
    if (hasPending(sectionType) && highlight.sectionType !== sectionType) {
      classes.push('lp-section--has-pending');
    }
    return classes.join(' ');
  };

  return (
    <div className="lp-root">
      {/* Nav bar */}
      <nav className="lp-nav">
        <span className="lp-nav__logo">EventFlow</span>
        <span className="lp-nav__status">
          {page.status === 'published' ? '🟢 Live' : '🟡 Draft'}
        </span>
      </nav>

      {/* Sections */}
      {page.sections.map((section) => {
        switch (section.type) {
          case 'hero':
            return (
              <div key="hero" className={getWrapperClass('hero')}>
                {highlight.sectionType === 'hero' && highlight.mode === 'pending' && (
                  <div className="lp-pending-label">
                    <span className="badge-pending">Preview – Pending</span>
                  </div>
                )}
                {highlight.sectionType === 'hero' && highlight.mode === 'applied' && (
                  <div className="lp-applied-label">✅ Applied</div>
                )}
                <div className="lp-hero">
                  <div className="lp-hero__bg" />
                  <div className="lp-hero__content">
                    <p className="lp-hero__date">{section.date} · {section.location}</p>
                    <h1 className="lp-hero__title">{section.title}</h1>
                    <p className="lp-hero__subtitle">{section.subtitle}</p>
                    <button className="lp-hero__cta">{section.cta}</button>
                  </div>
                </div>
              </div>
            );

          case 'speakers':
            return (
              <div key="speakers" className={getWrapperClass('speakers')}>
                {highlight.sectionType === 'speakers' && highlight.mode === 'pending' && (
                  <div className="lp-pending-label">
                    <span className="badge-pending">Preview – Pending</span>
                  </div>
                )}
                {highlight.sectionType === 'speakers' && highlight.mode === 'applied' && (
                  <div className="lp-applied-label">✅ Applied</div>
                )}
                <div className="lp-speakers">
                  <h2 className="lp-section-title">{section.title}</h2>
                  <div className="lp-speakers__grid">
                    {section.speakers.map((sp) => (
                      <div key={sp.id} className="lp-speaker-card">
                        <div className="lp-speaker-card__avatar">{sp.avatar}</div>
                        <h3 className="lp-speaker-card__name">{sp.name}</h3>
                        <p className="lp-speaker-card__title">{sp.title}</p>
                        <p className="lp-speaker-card__company">{sp.company}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );

          case 'agenda':
            return (
              <div key="agenda" className={getWrapperClass('agenda')}>
                {highlight.sectionType === 'agenda' && highlight.mode === 'pending' && (
                  <div className="lp-pending-label">
                    <span className="badge-pending">Preview – Pending</span>
                  </div>
                )}
                {highlight.sectionType === 'agenda' && highlight.mode === 'applied' && (
                  <div className="lp-applied-label">✅ Applied</div>
                )}
                <div className="lp-agenda">
                  <h2 className="lp-section-title">{section.title}</h2>
                  <div className="lp-agenda__timeline">
                    {section.items.map((item, idx) => (
                      <div key={item.id} className="lp-agenda-item">
                        <div className="lp-agenda-item__time-col">
                          <span className="lp-agenda-item__dot" />
                          {idx < section.items.length - 1 && <span className="lp-agenda-item__line" />}
                        </div>
                        <div className="lp-agenda-item__content">
                          <span className="lp-agenda-item__time">{item.time}</span>
                          <h3 className="lp-agenda-item__title">{item.title}</h3>
                          <p className="lp-agenda-item__desc">{item.description}</p>
                          {item.speaker && <span className="lp-agenda-item__speaker">🎤 {item.speaker}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );

          case 'sponsors':
            return (
              <div key="sponsors" className={getWrapperClass('sponsors')}>
                {highlight.sectionType === 'sponsors' && highlight.mode === 'pending' && (
                  <div className="lp-pending-label">
                    <span className="badge-pending">Preview – Pending</span>
                  </div>
                )}
                {highlight.sectionType === 'sponsors' && highlight.mode === 'applied' && (
                  <div className="lp-applied-label">✅ Applied</div>
                )}
                <div className="lp-sponsors">
                  <h2 className="lp-section-title">{section.title}</h2>
                  {(['gold', 'silver', 'bronze'] as const).map(tier => {
                    const tierSponsors = section.sponsors.filter(s => s.tier === tier);
                    if (tierSponsors.length === 0) return null;
                    return (
                      <div key={tier} className="lp-sponsors__tier">
                        <span className={`lp-sponsors__tier-label lp-sponsors__tier-label--${tier}`}>
                          {tier === 'gold' ? '🥇' : tier === 'silver' ? '🥈' : '🥉'} {tier.charAt(0).toUpperCase() + tier.slice(1)} Partners
                        </span>
                        <div className="lp-sponsors__logos">
                          {tierSponsors.map(sp => (
                            <div key={sp.id} className={`lp-sponsor-logo lp-sponsor-logo--${tier}`}>
                              <span className="lp-sponsor-logo__icon">{sp.logo}</span>
                              <span className="lp-sponsor-logo__name">{sp.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );

          case 'contact':
            return (
              <div key="contact" className={getWrapperClass('contact')}>
                {highlight.sectionType === 'contact' && highlight.mode === 'pending' && (
                  <div className="lp-pending-label">
                    <span className="badge-pending">Preview – Pending</span>
                  </div>
                )}
                {highlight.sectionType === 'contact' && highlight.mode === 'applied' && (
                  <div className="lp-applied-label">✅ Applied</div>
                )}
                <div className="lp-contact">
                  <h2 className="lp-section-title">{section.title}</h2>
                  <div className="lp-contact__grid">
                    <div className="lp-contact__item">
                      <span className="lp-contact__icon">✉️</span>
                      <div>
                        <span className="lp-contact__label">Email</span>
                        <p className="lp-contact__value">{section.email}</p>
                      </div>
                    </div>
                    <div className="lp-contact__item">
                      <span className="lp-contact__icon">📞</span>
                      <div>
                        <span className="lp-contact__label">Phone</span>
                        <p className="lp-contact__value">{section.phone}</p>
                      </div>
                    </div>
                    <div className="lp-contact__item lp-contact__item--full">
                      <span className="lp-contact__icon">📍</span>
                      <div>
                        <span className="lp-contact__label">Venue</span>
                        <p className="lp-contact__value">{section.venue}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );

          default:
            return null;
        }
      })}

      {/* Footer */}
      <footer className="lp-footer">
        <p>© 2025 {page.eventName}. All rights reserved.</p>
      </footer>
    </div>
  );
}
