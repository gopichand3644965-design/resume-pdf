import type { ResumeData, ResumeSectionKey } from '../types/resume';
import { COLOR_THEMES, DEFAULT_SECTION_ORDER } from '../data/constants';
import { createEmptyResume, createSampleResume } from '../data/defaultResume';
import { getSupabaseClient } from './supabaseClient';

const STORAGE_KEY = 'folioresume_student_data_v1';
const CLOUD_ROW_ID = 'default';
const RESUMES_TABLE = 'resumes';

export type CloudSyncResult =
  | { status: 'synced'; data?: ResumeData }
  | { status: 'empty' }
  | { status: 'unconfigured' }
  | { status: 'error'; message: string; missingTable?: boolean };

/**
 * Storage adapter interface designed so localStorage and Supabase cloud
 * persistence work seamlessly together without changing UI components.
 */
export interface ResumeStorageAdapter {
  hasLocalData(): boolean;
  load(): ResumeData;
  save(data: ResumeData): void;
  clear(): void;
  exportJson(data: ResumeData): string;
  importJson(rawJson: string): ResumeData;
  loadCloud(): Promise<CloudSyncResult>;
  saveCloud(data: ResumeData): Promise<CloudSyncResult>;
}

function mergeSectionOrder(order: unknown): ResumeSectionKey[] {
  if (!Array.isArray(order)) return [...DEFAULT_SECTION_ORDER];
  const validSet = new Set<ResumeSectionKey>(DEFAULT_SECTION_ORDER);
  const seen = new Set<ResumeSectionKey>();
  const result: ResumeSectionKey[] = [];

  for (const item of order) {
    if (
      typeof item === 'string' &&
      validSet.has(item as ResumeSectionKey) &&
      !seen.has(item as ResumeSectionKey)
    ) {
      const key = item as ResumeSectionKey;
      seen.add(key);
      result.push(key);
    }
  }
  for (const key of DEFAULT_SECTION_ORDER) {
    if (!seen.has(key)) {
      result.push(key);
    }
  }
  return result;
}

export function sanitizeResumeData(raw: unknown): ResumeData {
  const empty = createEmptyResume();
  if (!raw || typeof raw !== 'object') {
    return empty;
  }

  const obj = raw as Partial<ResumeData>;
  const personal: Partial<ResumeData['personal']> =
    obj.personal && typeof obj.personal === 'object' ? obj.personal : {};
  const customization: Partial<ResumeData['customization']> =
    obj.customization && typeof obj.customization === 'object' ? obj.customization : {};
  const addSec: Partial<ResumeData['additionalSections']> =
    obj.additionalSections && typeof obj.additionalSections === 'object'
      ? obj.additionalSections
      : {};

  const validTheme = COLOR_THEMES.some((t) => t.id === customization.colorThemeId)
    ? (customization.colorThemeId as string)
    : empty.customization.colorThemeId;

  return {
    version: typeof obj.version === 'number' ? obj.version : 1,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    personal: {
      ...empty.personal,
      ...personal,
    },
    socialLinks: Array.isArray(obj.socialLinks) ? obj.socialLinks : [],
    education: Array.isArray(obj.education) ? obj.education : [],
    skills: Array.isArray(obj.skills) ? obj.skills : [],
    projects: Array.isArray(obj.projects) ? obj.projects : [],
    additionalSections: {
      internships: Array.isArray(addSec.internships) ? addSec.internships : [],
      workExperience: Array.isArray(addSec.workExperience) ? addSec.workExperience : [],
      certifications: Array.isArray(addSec.certifications) ? addSec.certifications : [],
      achievements: Array.isArray(addSec.achievements) ? addSec.achievements : [],
      positions: Array.isArray(addSec.positions) ? addSec.positions : [],
      extracurricular: Array.isArray(addSec.extracurricular) ? addSec.extracurricular : [],
      coursework: Array.isArray(addSec.coursework) ? addSec.coursework : [],
      languages: Array.isArray(addSec.languages) ? addSec.languages : [],
    },
    customization: {
      template:
        customization.template === 'classic' ||
        customization.template === 'modern' ||
        customization.template === 'executive'
          ? customization.template
          : empty.customization.template,
      fontStyle:
        customization.fontStyle === 'sans' ||
        customization.fontStyle === 'serif' ||
        customization.fontStyle === 'mono'
          ? customization.fontStyle
          : empty.customization.fontStyle,
      fontSize:
        customization.fontSize === 'small' ||
        customization.fontSize === 'medium' ||
        customization.fontSize === 'large'
          ? customization.fontSize
          : empty.customization.fontSize,
      colorThemeId: validTheme,
      sectionOrder: mergeSectionOrder(customization.sectionOrder),
      visibleSections: {
        ...empty.customization.visibleSections,
        ...(customization.visibleSections && typeof customization.visibleSections === 'object'
          ? customization.visibleSections
          : {}),
      },
      showProfileImageInPreview:
        typeof customization.showProfileImageInPreview === 'boolean'
          ? customization.showProfileImageInPreview
          : true,
    },
  };
}

export const localResumeStorage: ResumeStorageAdapter = {
  hasLocalData(): boolean {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== null;
    } catch {
      return false;
    }
  },

  load(): ResumeData {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return createSampleResume();
      }
      return sanitizeResumeData(JSON.parse(raw));
    } catch {
      return createEmptyResume();
    }
  },

  save(data: ResumeData): void {
    try {
      const payload: ResumeData = {
        ...data,
        updatedAt: data.updatedAt || new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.error('Failed to save resume to LocalStorage:', err);
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error('Failed to clear resume from LocalStorage:', err);
    }
  },

  exportJson(data: ResumeData): string {
    return JSON.stringify(data, null, 2);
  },

  importJson(rawJson: string): ResumeData {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON structure: expected a resume object.');
    }
    const sanitized = sanitizeResumeData(parsed);
    this.save(sanitized);
    return sanitized;
  },

  async loadCloud(): Promise<CloudSyncResult> {
    const client = getSupabaseClient();
    if (!client) return { status: 'unconfigured' };

    try {
      const { data, error } = await client
        .from(RESUMES_TABLE)
        .select('data, updated_at')
        .eq('id', CLOUD_ROW_ID)
        .maybeSingle();

      if (error) {
        const missingTable =
          error.code === 'PGRST205' ||
          error.code === '42P01' ||
          error.message.includes('public.resumes');
        return { status: 'error', message: error.message, missingTable };
      }
      if (!data || !data.data) {
        return { status: 'empty' };
      }
      const sanitized = sanitizeResumeData(data.data);
      return { status: 'synced', data: sanitized };
    } catch (err) {
      return {
        status: 'error',
        message: err instanceof Error ? err.message : 'Unable to reach Supabase.',
      };
    }
  },

  async saveCloud(data: ResumeData): Promise<CloudSyncResult> {
    const client = getSupabaseClient();
    if (!client) return { status: 'unconfigured' };

    try {
      const payload: ResumeData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      const { error } = await client.from(RESUMES_TABLE).upsert(
        {
          id: CLOUD_ROW_ID,
          data: payload,
          updated_at: payload.updatedAt,
        },
        { onConflict: 'id' }
      );

      if (error) {
        const missingTable =
          error.code === 'PGRST205' ||
          error.code === '42P01' ||
          error.message.includes('public.resumes');
        return { status: 'error', message: error.message, missingTable };
      }
      return { status: 'synced', data: payload };
    } catch (err) {
      return {
        status: 'error',
        message: err instanceof Error ? err.message : 'Unable to sync to Supabase.',
      };
    }
  },
};
