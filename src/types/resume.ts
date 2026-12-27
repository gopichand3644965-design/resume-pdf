export type EducationLevel = 'graduation' | 'class12' | 'class10';

export interface EducationItem {
  id: string;
  level: EducationLevel;
  // Shared / Class 10 & 12
  institution: string; // School Name / College Name / University Name
  boardOrUniversity: string; // Board (CBSE, ICSE, State) or University
  // Class 12 specific
  stream?: string; // Science, Commerce, Arts, Diploma, etc.
  // Graduation specific
  degree?: string; // B.Tech, BCA, B.Sc, etc.
  specialization?: string; // Branch / Specialization
  currentSemesterOrYear?: string; // e.g., "6th Semester / 3rd Year"
  startYear?: string;
  expectedGraduationYear?: string;
  isPursuing?: boolean;
  // Common performance & completion
  passingYear?: string; // Used for Class 10 / 12 or completed graduation
  score: string; // Percentage or CGPA, e.g., "8.75 CGPA" or "92.4%"
}

export interface SocialLinkItem {
  id: string;
  platform: string; // GitHub, LinkedIn, LeetCode, Custom, etc.
  displayTitle: string; // e.g., "github.com/aarav-dev" or "GitHub Profile"
  url: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  startDate?: string;
  completionDate?: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  skills: string[];
}

export interface ExperienceOrActivityItem {
  id: string;
  title: string; // Role, Certificate Name, Achievement Title, Course Name, Language
  subtitle?: string; // Organization, Issuer, Event, Club, Proficiency
  date?: string; // Duration, Year, Issue Date
  location?: string; // Optional location
  url?: string; // Optional credential/reference link
  description?: string; // Details / bullet points
}

export type OptionalSectionKey =
  | 'internships'
  | 'workExperience'
  | 'certifications'
  | 'achievements'
  | 'positions'
  | 'extracurricular'
  | 'coursework'
  | 'languages';

export type ResumeSectionKey =
  | 'summary'
  | 'education'
  | 'skills'
  | 'projects'
  | OptionalSectionKey;

export type ResumeTemplateId = 'classic' | 'modern' | 'executive';
export type ResumeFontStyle = 'sans' | 'serif' | 'mono';
export type ResumeFontSize = 'small' | 'medium' | 'large';

export interface ColorThemeOption {
  id: string;
  name: string;
  primary: string; // Hex color
  muted: string;
  lightBg: string;
}

export interface ResumeCustomization {
  template: ResumeTemplateId;
  fontStyle: ResumeFontStyle;
  fontSize: ResumeFontSize;
  colorThemeId: string;
  sectionOrder: ResumeSectionKey[];
  visibleSections: Record<ResumeSectionKey, boolean>;
  showProfileImageInPreview: boolean;
}

export interface PersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  summary: string;
  profileImageUrl: string; // Data URL or external URL; strictly website-only, never in PDF
}

export interface ResumeData {
  version: number;
  updatedAt: string;
  personal: PersonalInfo;
  socialLinks: SocialLinkItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  additionalSections: Record<OptionalSectionKey, ExperienceOrActivityItem[]>;
  customization: ResumeCustomization;
}

export type EditorTabId =
  | 'personal'
  | 'education'
  | 'social'
  | 'projects'
  | 'skills'
  | 'additional'
  | 'customize';
