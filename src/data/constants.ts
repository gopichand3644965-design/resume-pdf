import type {
  ColorThemeOption,
  OptionalSectionKey,
  ResumeFontSize,
  ResumeFontStyle,
  ResumeSectionKey,
  ResumeTemplateId,
} from '../types/resume';

export const COLOR_THEMES: ColorThemeOption[] = [
  {
    id: 'navy',
    name: 'Royal Navy',
    primary: '#1e3a8a',
    muted: '#3b82f6',
    lightBg: '#eff6ff',
  },
  {
    id: 'slate',
    name: 'Classic Charcoal',
    primary: '#1e293b',
    muted: '#475569',
    lightBg: '#f8fafc',
  },
  {
    id: 'teal',
    name: 'Ocean Teal',
    primary: '#0f766e',
    muted: '#14b8a6',
    lightBg: '#f0fdfa',
  },
  {
    id: 'indigo',
    name: 'Deep Indigo',
    primary: '#3730a3',
    muted: '#6366f1',
    lightBg: '#eef2ff',
  },
  {
    id: 'emerald',
    name: 'Forest Emerald',
    primary: '#065f46',
    muted: '#10b981',
    lightBg: '#ecfdf5',
  },
  {
    id: 'burgundy',
    name: 'Academic Burgundy',
    primary: '#881337',
    muted: '#e11d48',
    lightBg: '#fff1f2',
  },
];

export const TEMPLATE_OPTIONS: {
  id: ResumeTemplateId;
  name: string;
  tagline: string;
}[] = [
  {
    id: 'classic',
    name: 'Classic Academic',
    tagline: 'Centered header, crisp rules, timeless ATS standard',
  },
  {
    id: 'modern',
    name: 'Modern Minimal',
    tagline: 'Left-aligned accent bar, clean hierarchy for tech roles',
  },
  {
    id: 'executive',
    name: 'Structured Pro',
    tagline: 'Tinted header band, subtle dividers & compact density',
  },
];

export const FONT_STYLE_OPTIONS: {
  id: ResumeFontStyle;
  label: string;
  description: string;
  pdfFont: 'helvetica' | 'times' | 'courier';
}[] = [
  {
    id: 'sans',
    label: 'Modern Sans',
    description: 'Clean geometric (Inter / Helvetica)',
    pdfFont: 'helvetica',
  },
  {
    id: 'serif',
    label: 'Classic Serif',
    description: 'Traditional academic (Lora / Times)',
    pdfFont: 'times',
  },
  {
    id: 'mono',
    label: 'Technical Mono',
    description: 'Developer style (JetBrains / Courier)',
    pdfFont: 'courier',
  },
];

export const FONT_SIZE_OPTIONS: {
  id: ResumeFontSize;
  label: string;
  basePt: number;
  previewPx: number;
}[] = [
  { id: 'small', label: 'Compact (9.5pt)', basePt: 9.5, previewPx: 12 },
  { id: 'medium', label: 'Standard (10.5pt)', basePt: 10.5, previewPx: 13.2 },
  { id: 'large', label: 'Comfortable (11.5pt)', basePt: 11.5, previewPx: 14.5 },
];

export const DEFAULT_SECTION_ORDER: ResumeSectionKey[] = [
  'summary',
  'education',
  'skills',
  'projects',
  'internships',
  'workExperience',
  'certifications',
  'achievements',
  'positions',
  'extracurricular',
  'coursework',
  'languages',
];

export const SECTION_LABELS: Record<ResumeSectionKey, string> = {
  summary: 'Career Objective / Summary',
  education: 'Education',
  skills: 'Technical & Soft Skills',
  projects: 'Projects',
  internships: 'Internships',
  workExperience: 'Work Experience',
  certifications: 'Certifications',
  achievements: 'Achievements & Awards',
  positions: 'Positions of Responsibility',
  extracurricular: 'Extracurricular Activities',
  coursework: 'Relevant Coursework',
  languages: 'Languages Known',
};

export interface OptionalSectionConfig {
  key: OptionalSectionKey;
  label: string;
  singularLabel: string;
  description: string;
  titleLabel: string;
  titlePlaceholder: string;
  subtitleLabel: string;
  subtitlePlaceholder: string;
  dateLabel?: string;
  datePlaceholder?: string;
  locationLabel?: string;
  urlLabel?: string;
  descriptionLabel?: string;
  descriptionPlaceholder?: string;
}

export const OPTIONAL_SECTION_CONFIGS: OptionalSectionConfig[] = [
  {
    key: 'internships',
    label: 'Internships',
    singularLabel: 'Internship',
    description: 'Summer/winter internships, industrial training, or research apprenticeships.',
    titleLabel: 'Role / Position',
    titlePlaceholder: 'e.g., Frontend Developer Intern',
    subtitleLabel: 'Company / Organization',
    subtitlePlaceholder: 'e.g., Acme Tech Solutions',
    dateLabel: 'Duration',
    datePlaceholder: 'e.g., May 2025 – Jul 2025',
    locationLabel: 'Location (optional)',
    descriptionLabel: 'Key Responsibilities & Impact',
    descriptionPlaceholder: 'Built responsive dashboards in React and reduced bundle size by 22%...',
  },
  {
    key: 'workExperience',
    label: 'Work Experience',
    singularLabel: 'Experience',
    description: 'Part-time jobs, freelance engagements, or full-time roles.',
    titleLabel: 'Job Title / Role',
    titlePlaceholder: 'e.g., Freelance Web Developer',
    subtitleLabel: 'Company / Client',
    subtitlePlaceholder: 'e.g., Local Business / Self-Employed',
    dateLabel: 'Duration',
    datePlaceholder: 'e.g., Jan 2025 – Present',
    locationLabel: 'Location (optional)',
    descriptionLabel: 'Work Summary',
    descriptionPlaceholder: 'Designed and deployed 3 client websites using React and Tailwind CSS...',
  },
  {
    key: 'certifications',
    label: 'Certifications',
    singularLabel: 'Certification',
    description: 'Verified online courses, cloud certifications, or technical credentials.',
    titleLabel: 'Certification Name',
    titlePlaceholder: 'e.g., AWS Certified Cloud Practitioner',
    subtitleLabel: 'Issuing Organization',
    subtitlePlaceholder: 'e.g., Amazon Web Services / Coursera',
    dateLabel: 'Issue Date',
    datePlaceholder: 'e.g., Aug 2025',
    urlLabel: 'Credential URL (optional)',
    descriptionLabel: 'Notes (optional)',
    descriptionPlaceholder: 'Credential ID or key topics covered...',
  },
  {
    key: 'achievements',
    label: 'Achievements',
    singularLabel: 'Achievement',
    description: 'Hackathon wins, coding contest ranks, scholarships, or academic honors.',
    titleLabel: 'Achievement Title',
    titlePlaceholder: 'e.g., Winner — Smart India Hackathon (College Round)',
    subtitleLabel: 'Event / Organization (optional)',
    subtitlePlaceholder: 'e.g., Ministry of Education / IEEE',
    dateLabel: 'Date / Year',
    datePlaceholder: 'e.g., Nov 2025',
    urlLabel: 'Proof / Certificate URL (optional)',
    descriptionLabel: 'Details (optional)',
    descriptionPlaceholder: 'Secured 1st place among 45 teams by building an AI attendance tracker...',
  },
  {
    key: 'positions',
    label: 'Positions of Responsibility',
    singularLabel: 'Position',
    description: 'Student clubs, technical chapters, fest coordination, or class representative.',
    titleLabel: 'Position / Role',
    titlePlaceholder: 'e.g., Technical Lead',
    subtitleLabel: 'Club / Committee / Body',
    subtitlePlaceholder: 'e.g., Google Developer Student Club (GDSC)',
    dateLabel: 'Tenure',
    datePlaceholder: 'e.g., Aug 2024 – May 2025',
    descriptionLabel: 'Contributions',
    descriptionPlaceholder: 'Organized 5 hands-on Git & React workshops for 200+ freshmen...',
  },
  {
    key: 'extracurricular',
    label: 'Extracurricular Activities',
    singularLabel: 'Activity',
    description: 'Volunteering, sports, debate, open-source contributions, or cultural events.',
    titleLabel: 'Activity / Role',
    titlePlaceholder: 'e.g., NSS Volunteer / Open Source Contributor',
    subtitleLabel: 'Organization / Event (optional)',
    subtitlePlaceholder: 'e.g., National Service Scheme / Hacktoberfest',
    dateLabel: 'Duration / Year',
    datePlaceholder: 'e.g., 2024 – 2025',
    descriptionLabel: 'Details (optional)',
    descriptionPlaceholder: 'Contributed 6 merged PRs to open-source documentation and UI libraries...',
  },
  {
    key: 'coursework',
    label: 'Relevant Coursework',
    singularLabel: 'Course',
    description: 'Core university subjects relevant to your target roles.',
    titleLabel: 'Course Name',
    titlePlaceholder: 'e.g., Data Structures & Algorithms',
    subtitleLabel: 'Code / Category (optional)',
    subtitlePlaceholder: 'e.g., CS301 / Core CS',
    dateLabel: 'Semester / Grade (optional)',
    datePlaceholder: 'e.g., Sem 4 • A+',
  },
  {
    key: 'languages',
    label: 'Languages Known',
    singularLabel: 'Language',
    description: 'Spoken and written languages with proficiency level.',
    titleLabel: 'Language',
    titlePlaceholder: 'e.g., English',
    subtitleLabel: 'Proficiency',
    subtitlePlaceholder: 'e.g., Fluent / Native / Conversational',
  },
];

export const POPULAR_PLATFORMS = [
  'GitHub',
  'LinkedIn',
  'LeetCode',
  'GeeksforGeeks',
  'Personal Website',
  'Codeforces',
  'HackerRank',
  'X (Twitter)',
  'Instagram',
  'Medium',
  'Behance',
  'Dribbble',
];

export const SUGGESTED_SKILL_CATEGORIES = [
  'Programming Languages',
  'Web Development',
  'Frameworks & Libraries',
  'Databases',
  'Developer Tools',
  'Cloud & DevOps',
  'Core CS Concepts',
  'Soft Skills',
];
