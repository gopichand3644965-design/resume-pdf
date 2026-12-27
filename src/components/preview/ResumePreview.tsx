import React from 'react';
import { ExternalLink, FileWarning, Globe, Mail, MapPin, Phone } from 'lucide-react';
import type {
  OptionalSectionKey,
  ResumeData,
  ResumeSectionKey,
} from '../../types/resume';
import {
  formatEducationHeading,
  formatEducationSubline,
  formatEducationTimeline,
  formatLocation,
  formatProjectTimeline,
  getActiveOrderedSections,
  getFontSizeOption,
  getSafeLinkHref,
  getSectionTitle,
  getTheme,
  hasAnyResumeContent,
  splitDescriptionLines,
} from '../../utils/resumeHelpers';

interface ResumePreviewProps {
  data: ResumeData;
  zoom?: number;
}

export const ResumePreview: React.FC<ResumePreviewProps> = React.memo(({ data, zoom = 1 }) => {
  const { personal, socialLinks, education, skills, projects, additionalSections, customization } = data;
  const theme = getTheme(customization.colorThemeId);
  const fontSizeOpt = getFontSizeOption(customization.fontSize);
  const activeSections = getActiveOrderedSections(data);
  const template = customization.template;

  const fontClass =
    customization.fontStyle === 'serif'
      ? 'resume-font-serif'
      : customization.fontStyle === 'mono'
        ? 'resume-font-mono'
        : 'resume-font-sans';

  const basePx = fontSizeOpt.previewPx;
  const location = formatLocation(personal.city, personal.state);
  const showPhoto = Boolean(personal.profileImageUrl.trim()) && customization.showProfileImageInPreview;

  const isEmpty = !hasAnyResumeContent(data);

  const renderSectionHeading = (title: string) => {
    if (template === 'executive') {
      return (
        <div
          className="mb-2 px-2 py-0.5 font-bold uppercase tracking-wider"
          style={{
            backgroundColor: theme.lightBg,
            color: theme.primary,
            fontSize: `${basePx + 1}px`,
          }}
        >
          {title}
        </div>
      );
    }

    return (
      <div
        className="mb-2 pb-0.5 font-bold uppercase tracking-wider"
        style={{
          color: theme.primary,
          borderBottom: `1.5px solid ${template === 'classic' ? '#18181b' : theme.primary}`,
          fontSize: `${basePx + 1}px`,
        }}
      >
        {title}
      </div>
    );
  };

  const renderSectionBody = (key: ResumeSectionKey) => {
    switch (key) {
      case 'summary':
        return (
          <p className="leading-relaxed text-zinc-800 whitespace-pre-line" style={{ fontSize: `${basePx}px` }}>
            {personal.summary.trim()}
          </p>
        );

      case 'education': {
        const items = education.filter(
          (e) =>
            e.institution.trim() ||
            e.degree?.trim() ||
            e.boardOrUniversity.trim() ||
            e.score.trim()
        );
        return (
          <div className="space-y-2.5">
            {items.map((edu) => {
              const subline = formatEducationSubline(edu);
              const timeline = formatEducationTimeline(edu);
              return (
                <div key={edu.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-bold text-zinc-900" style={{ fontSize: `${basePx}px` }}>
                      {formatEducationHeading(edu)}
                    </span>
                    {timeline && (
                      <span className="text-slate-600 shrink-0" style={{ fontSize: `${Math.max(10.5, basePx - 1)}px` }}>
                        {timeline}
                      </span>
                    )}
                  </div>
                  {(subline || edu.score.trim()) && (
                    <div
                      className="text-slate-600 mt-0.5"
                      style={{ fontSize: `${Math.max(10.5, basePx - 1)}px` }}
                    >
                      {[subline, edu.score.trim() ? `Score: ${edu.score.trim()}` : '']
                        .filter(Boolean)
                        .join('  |  ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'skills': {
        const groups = skills.filter((g) => g.skills.length > 0 && g.category.trim());
        return (
          <div className="space-y-1">
            {groups.map((group) => (
              <div key={group.id} className="leading-snug text-zinc-800" style={{ fontSize: `${basePx}px` }}>
                <span className="font-bold text-zinc-900">{group.category.trim()}: </span>
                <span>{group.skills.join(', ')}</span>
              </div>
            ))}
          </div>
        );
      }

      case 'projects': {
        const items = projects.filter((p) => p.name.trim() || p.description.trim());
        return (
          <div className="space-y-3">
            {items.map((proj) => {
              const timeline = formatProjectTimeline(proj);
              const lines = splitDescriptionLines(proj.description);
              return (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-bold text-zinc-900" style={{ fontSize: `${basePx}px` }}>
                      {proj.name.trim() || 'Untitled Project'}
                    </span>
                    {timeline && (
                      <span className="text-slate-600 shrink-0" style={{ fontSize: `${Math.max(10.5, basePx - 1)}px` }}>
                        {timeline}
                      </span>
                    )}
                  </div>
                  {proj.technologies.length > 0 && (
                    <div
                      className="italic text-slate-600 mt-0.5"
                      style={{ fontSize: `${Math.max(10.5, basePx - 1.2)}px` }}
                    >
                      Tech Stack: {proj.technologies.join(', ')}
                    </div>
                  )}
                  {(proj.liveUrl?.trim() || proj.githubUrl?.trim()) && (
                    <div
                      className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5"
                      style={{ fontSize: `${Math.max(10.5, basePx - 1.2)}px` }}
                    >
                      {proj.liveUrl?.trim() && (
                        <a
                          href={getSafeLinkHref(proj.liveUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline decoration-1 underline-offset-2 hover:opacity-80"
                          style={{ color: theme.primary }}
                        >
                          Live: {proj.liveUrl.trim()}
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      )}
                      {proj.githubUrl?.trim() && (
                        <a
                          href={getSafeLinkHref(proj.githubUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline decoration-1 underline-offset-2 hover:opacity-80"
                          style={{ color: theme.primary }}
                        >
                          GitHub: {proj.githubUrl.trim()}
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  )}
                  {lines.length > 0 && (
                    <ul className="mt-1 space-y-0.5 pl-4 list-disc text-zinc-800" style={{ fontSize: `${basePx}px` }}>
                      {lines.map((line, i) => (
                        <li key={i} className="leading-snug marker:text-current" style={{ color: '#27272a' }}>
                          {line}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      default: {
        const optKey = key as OptionalSectionKey;
        const items = (additionalSections[optKey] ?? []).filter(
          (it) => it.title.trim() || it.subtitle?.trim() || it.description?.trim()
        );

        if (optKey === 'coursework' || optKey === 'languages') {
          return (
            <p className="leading-relaxed text-zinc-800" style={{ fontSize: `${basePx}px` }}>
              {items
                .map((it) => {
                  const extra = [it.subtitle?.trim(), it.date?.trim()].filter(Boolean).join(', ');
                  return extra ? `${it.title.trim()} (${extra})` : it.title.trim();
                })
                .join('  |  ')}
            </p>
          );
        }

        return (
          <div className="space-y-2.5">
            {items.map((item) => {
              const rightMeta = [item.date?.trim(), item.location?.trim()].filter(Boolean).join(' | ');
              const lines = splitDescriptionLines(item.description);
              return (
                <div key={item.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-bold text-zinc-900" style={{ fontSize: `${basePx}px` }}>
                      {item.title.trim() || 'Entry'}
                    </span>
                    {rightMeta && (
                      <span className="text-slate-600 shrink-0" style={{ fontSize: `${Math.max(10.5, basePx - 1)}px` }}>
                        {rightMeta}
                      </span>
                    )}
                  </div>
                  {item.subtitle?.trim() && (
                    <div
                      className="italic text-slate-600 mt-0.5"
                      style={{ fontSize: `${Math.max(10.5, basePx - 1)}px` }}
                    >
                      {item.subtitle.trim()}
                    </div>
                  )}
                  {item.url?.trim() && (
                    <div className="mt-0.5" style={{ fontSize: `${Math.max(10.5, basePx - 1.2)}px` }}>
                      <a
                        href={getSafeLinkHref(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline decoration-1 underline-offset-2 hover:opacity-80"
                        style={{ color: theme.primary }}
                      >
                        {item.url.trim()}
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      </a>
                    </div>
                  )}
                  {lines.length > 0 && (
                    <ul className="mt-1 space-y-0.5 pl-4 list-disc text-zinc-800" style={{ fontSize: `${basePx}px` }}>
                      {lines.map((line, i) => (
                        <li key={i} className="leading-snug">
                          {line}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        );
      }
    }
  };

  const renderHeader = () => {
    const contactBlock = (centered: boolean) => (
      <div
        className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600 mt-1.5 ${
          centered ? 'justify-center' : 'justify-start'
        }`}
        style={{ fontSize: `${Math.max(10.5, basePx - 1.2)}px` }}
      >
        {location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" />
            {location}
          </span>
        )}
        {personal.phone.trim() && (
          <span className="inline-flex items-center gap-1">
            <Phone className="w-3 h-3 shrink-0" />
            {personal.phone.trim()}
          </span>
        )}
        {personal.email.trim() && (
          <a
            href={`mailto:${personal.email.trim()}`}
            className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-80"
            style={{ color: theme.primary }}
          >
            <Mail className="w-3 h-3 shrink-0" />
            {personal.email.trim()}
          </a>
        )}
      </div>
    );

    const socialBlock = (centered: boolean) => {
      const validLinks = socialLinks.filter((l) => l.url.trim() || l.displayTitle.trim());
      if (validLinks.length === 0) return null;
      return (
        <div
          className={`flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 ${
            centered ? 'justify-center' : 'justify-start'
          }`}
          style={{ fontSize: `${Math.max(10.5, basePx - 1.2)}px` }}
        >
          {validLinks.map((link) => (
            <a
              key={link.id}
              href={getSafeLinkHref(link.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-80"
              style={{ color: theme.primary }}
            >
              <Globe className="w-3 h-3 shrink-0" />
              {link.displayTitle.trim() || link.platform.trim() || link.url.trim()}
            </a>
          ))}
        </div>
      );
    };

    const photoBadge = showPhoto ? (
      <div className="shrink-0 flex flex-col items-center gap-1">
        <img
          src={personal.profileImageUrl}
          alt={personal.fullName || 'Profile'}
          className="w-16 h-16 rounded-full object-cover border-2 shadow-xs"
          style={{ borderColor: theme.primary }}
        />
        <span className="text-[9px] text-slate-400 font-sans tracking-tight">Web only (not in PDF)</span>
      </div>
    ) : null;

    if (template === 'classic') {
      return (
        <header className="pb-3 mb-4" style={{ borderBottom: `2px solid ${theme.primary}` }}>
          <div className="flex flex-col items-center text-center">
            {photoBadge && <div className="mb-2">{photoBadge}</div>}
            {personal.fullName.trim() && (
              <h1 className="font-bold tracking-tight text-zinc-900" style={{ fontSize: `${basePx + 12}px` }}>
                {personal.fullName.trim()}
              </h1>
            )}
            {personal.professionalTitle.trim() && (
              <p className="font-medium mt-0.5" style={{ color: theme.primary, fontSize: `${basePx + 2}px` }}>
                {personal.professionalTitle.trim()}
              </p>
            )}
            {contactBlock(true)}
            {socialBlock(true)}
          </div>
        </header>
      );
    }

    if (template === 'executive') {
      return (
        <header
          className="p-4 mb-4 rounded-xs"
          style={{
            backgroundColor: theme.lightBg,
            borderTop: `4px solid ${theme.primary}`,
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {personal.fullName.trim() && (
                <h1 className="font-bold tracking-tight" style={{ color: theme.primary, fontSize: `${basePx + 12}px` }}>
                  {personal.fullName.trim()}
                </h1>
              )}
              {personal.professionalTitle.trim() && (
                <p className="font-medium text-zinc-800 mt-0.5" style={{ fontSize: `${basePx + 2}px` }}>
                  {personal.professionalTitle.trim()}
                </p>
              )}
              {contactBlock(false)}
              {socialBlock(false)}
            </div>
            {photoBadge}
          </div>
        </header>
      );
    }

    // Modern Minimal
    return (
      <header className="mb-4 pl-3.5" style={{ borderLeft: `4px solid ${theme.primary}` }}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {personal.fullName.trim() && (
              <h1 className="font-bold tracking-tight" style={{ color: theme.primary, fontSize: `${basePx + 12}px` }}>
                {personal.fullName.trim()}
              </h1>
            )}
            {personal.professionalTitle.trim() && (
              <p className="font-medium text-zinc-800 mt-0.5" style={{ fontSize: `${basePx + 2}px` }}>
                {personal.professionalTitle.trim()}
              </p>
            )}
            {contactBlock(false)}
            {socialBlock(false)}
          </div>
          {photoBadge}
        </div>
      </header>
    );
  };

  return (
    <div
      className="origin-top transition-transform duration-200"
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: 'top center',
      }}
    >
      <article
        aria-label="Live A4 Resume Preview"
        className={`bg-white shadow-xl ring-1 ring-slate-200/80 mx-auto text-zinc-900 ${fontClass}`}
        style={{
          width: '794px', // ~A4 width at 96dpi
          minHeight: '1123px', // ~A4 height at 96dpi
          padding: '48px 52px',
        }}
      >
        {isEmpty ? (
          <div className="h-[900px] flex flex-col items-center justify-center text-center px-8 text-slate-400">
            <FileWarning className="w-12 h-12 mb-3 text-slate-300" />
            <h2 className="text-lg font-semibold text-slate-600 font-sans">Your resume is currently empty</h2>
            <p className="text-sm text-slate-500 max-w-md mt-1 font-sans">
              Start filling in your Personal Information, Education, Projects, and Skills in the editor on the left.
              Changes will appear here instantly and only populated sections will be included in the PDF.
            </p>
          </div>
        ) : (
          <>
            {renderHeader()}
            <div className="space-y-4">
              {activeSections.map((secKey) => (
                <section key={secKey}>
                  {renderSectionHeading(getSectionTitle(secKey))}
                  {renderSectionBody(secKey)}
                </section>
              ))}
            </div>
          </>
        )}
      </article>
    </div>
  );
});

ResumePreview.displayName = 'ResumePreview';
