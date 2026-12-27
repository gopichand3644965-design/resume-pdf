import { COLOR_THEMES, FONT_SIZE_OPTIONS, FONT_STYLE_OPTIONS, SECTION_LABELS } from '../data/constants';
import type {
  ColorThemeOption,
  EducationItem,
  OptionalSectionKey,
  ProjectItem,
  ResumeData,
  ResumeSectionKey,
} from '../types/resume';
import { normalizeUrl } from './validation';

export function getTheme(colorThemeId: string): ColorThemeOption {
  return COLOR_THEMES.find((t) => t.id === colorThemeId) ?? COLOR_THEMES[0];
}

export function getFontOption(fontStyle: ResumeData['customization']['fontStyle']) {
  return FONT_STYLE_OPTIONS.find((f) => f.id === fontStyle) ?? FONT_STYLE_OPTIONS[0];
}

export function getFontSizeOption(fontSize: ResumeData['customization']['fontSize']) {
  return FONT_SIZE_OPTIONS.find((s) => s.id === fontSize) ?? FONT_SIZE_OPTIONS[1];
}

export function formatLocation(city: string, state: string): string {
  const parts = [city.trim(), state.trim()].filter(Boolean);
  return parts.join(', ');
}

export function formatEducationHeading(edu: EducationItem): string {
  if (edu.level === 'graduation') {
    const degreePart = [edu.degree?.trim(), edu.specialization?.trim()].filter(Boolean).join(' in ');
    return degreePart || 'Undergraduate Degree';
  }
  if (edu.level === 'class12') {
    const stream = edu.stream?.trim();
    return stream ? `Class XII / Diploma (${stream})` : 'Class XII / Diploma';
  }
  return 'Class X (Secondary)';
}

export function formatEducationTimeline(edu: EducationItem): string {
  if (edu.level === 'graduation') {
    const start = edu.startYear?.trim();
    const end = edu.expectedGraduationYear?.trim() || edu.passingYear?.trim();
    if (start && end) {
      return edu.isPursuing ? `${start} - ${end} (Expected)` : `${start} - ${end}`;
    }
    if (end) {
      return edu.isPursuing ? `Expected ${end}` : end;
    }
    if (start) {
      return `${start} - Present`;
    }
    return '';
  }
  return edu.passingYear?.trim() || '';
}

export function formatEducationSubline(edu: EducationItem): string {
  const parts: string[] = [];
  if (edu.institution.trim()) parts.push(edu.institution.trim());
  if (edu.boardOrUniversity.trim() && edu.boardOrUniversity.trim() !== edu.institution.trim()) {
    parts.push(edu.boardOrUniversity.trim());
  }
  if (edu.level === 'graduation' && edu.currentSemesterOrYear?.trim() && edu.isPursuing !== false) {
    parts.push(edu.currentSemesterOrYear.trim());
  }
  return parts.join(' | ');
}

export function formatProjectTimeline(project: ProjectItem): string {
  const start = project.startDate?.trim();
  const end = project.completionDate?.trim();
  if (start && end) return `${start} - ${end}`;
  return end || start || '';
}

export function hasSectionContent(data: ResumeData, section: ResumeSectionKey): boolean {
  switch (section) {
    case 'summary':
      return Boolean(data.personal.summary.trim());
    case 'education':
      return data.education.some(
        (e) =>
          Boolean(e.institution.trim()) ||
          Boolean(e.degree?.trim()) ||
          Boolean(e.boardOrUniversity.trim()) ||
          Boolean(e.score.trim())
      );
    case 'skills':
      return data.skills.some((g) => g.skills.length > 0 && Boolean(g.category.trim()));
    case 'projects':
      return data.projects.some((p) => Boolean(p.name.trim()) || Boolean(p.description.trim()));
    default: {
      const items = data.additionalSections[section as OptionalSectionKey] ?? [];
      return items.some(
        (item) =>
          Boolean(item.title.trim()) ||
          Boolean(item.subtitle?.trim()) ||
          Boolean(item.description?.trim())
      );
    }
  }
}

export function getActiveOrderedSections(data: ResumeData): ResumeSectionKey[] {
  const { sectionOrder, visibleSections } = data.customization;
  return sectionOrder.filter((key) => visibleSections[key] !== false && hasSectionContent(data, key));
}

export function getSectionTitle(key: ResumeSectionKey): string {
  return SECTION_LABELS[key] ?? key;
}

export function splitDescriptionLines(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[•\-*]\s*/, ''));
}

export function hasAnyResumeContent(data: ResumeData): boolean {
  const p = data.personal;
  const hasPersonal = Boolean(
    p.fullName.trim() ||
      p.professionalTitle.trim() ||
      p.email.trim() ||
      p.phone.trim() ||
      p.city.trim() ||
      p.state.trim() ||
      p.summary.trim()
  );
  if (hasPersonal || data.socialLinks.length > 0) return true;
  return data.customization.sectionOrder.some((s) => hasSectionContent(data, s));
}

export function getSafeLinkHref(url?: string): string {
  return url ? normalizeUrl(url) : '';
}
