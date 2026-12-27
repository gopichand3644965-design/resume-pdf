import { describe, expect, it } from 'vitest';
import { createEmptyResume, createSampleResume } from '../data/defaultResume';
import { generateResumePdfDocument, toPdfSafeText } from '../services/pdfGenerator';
import { sanitizeResumeData } from '../services/storage';
import { verifyEditCode } from '../utils/accessLock';
import { getActiveOrderedSections } from '../utils/resumeHelpers';
import { normalizeUrl, validateEmail, validatePhone, validateUrl } from '../utils/validation';

function extractPdfAscii(doc: ReturnType<typeof generateResumePdfDocument>): string {
  const bytes = new Uint8Array(doc.output('arraybuffer'));
  return new TextDecoder('latin1').decode(bytes);
}

describe('Validation utilities', () => {
  it('validates email addresses properly', () => {
    expect(validateEmail('').valid).toBe(true);
    expect(validateEmail('student@iitb.ac.in').valid).toBe(true);
    expect(validateEmail('bad-email').valid).toBe(false);
    expect(validateEmail('user@domain').valid).toBe(false);
  });

  it('validates and normalizes URLs properly', () => {
    expect(validateUrl('').valid).toBe(true);
    expect(validateUrl('https://github.com/user').valid).toBe(true);
    expect(validateUrl('github.com/user').valid).toBe(true);
    expect(validateUrl('not a url').valid).toBe(false);
    expect(normalizeUrl('github.com/user')).toBe('https://github.com/user');
    expect(normalizeUrl('https://leetcode.com/u/test')).toBe('https://leetcode.com/u/test');
  });

  it('validates phone numbers properly', () => {
    expect(validatePhone('').valid).toBe(true);
    expect(validatePhone('+91 98765 43210').valid).toBe(true);
    expect(validatePhone('123').valid).toBe(false);
  });
});

describe('Storage sanitization and section filtering', () => {
  it('sanitizes partial or malformed stored data safely', () => {
    const sanitized = sanitizeResumeData({
      personal: { fullName: 'Priya Verma' },
      customization: { template: 'invalid_tpl', sectionOrder: ['projects'] },
    });
    expect(sanitized.personal.fullName).toBe('Priya Verma');
    expect(sanitized.customization.template).toBe('modern');
    expect(sanitized.customization.sectionOrder[0]).toBe('projects');
    expect(sanitized.customization.sectionOrder).toContain('education');
    expect(sanitized.additionalSections.certifications).toEqual([]);
  });

  it('omits empty sections automatically', () => {
    const empty = createEmptyResume();
    expect(getActiveOrderedSections(empty)).toEqual([]);

    const sample = createSampleResume();
    const active = getActiveOrderedSections(sample);
    expect(active).toContain('summary');
    expect(active).toContain('education');
    expect(active).toContain('projects');
    expect(active).not.toContain('workExperience');
    expect(active).not.toContain('extracurricular');
  });
});

describe('Text-based ATS PDF generation', () => {
  it('normalizes smart punctuation to WinAnsi/ASCII-safe text', () => {
    expect(toPdfSafeText('May 2025 – Jul 2025 • “Hello”')).toBe('May 2025 - Jul 2025 - "Hello"');
  });

  it('generates A4 text-based PDF with selectable text, clickable links, and zero images', () => {
    const sample = createSampleResume();
    sample.personal.profileImageUrl = 'https://example.com/avatar.jpg';

    for (const template of ['classic', 'modern', 'executive'] as const) {
      sample.customization.template = template;
      const doc = generateResumePdfDocument(sample, { compress: false });
      const pdfContent = extractPdfAscii(doc);

      // A4 page size (~595.28 x 841.89 pt)
      const width = doc.internal.pageSize.getWidth();
      const height = doc.internal.pageSize.getHeight();
      expect(Math.round(width)).toBe(595);
      expect(Math.round(height)).toBe(842);

      // Selectable text & clickable URI annotations
      expect(pdfContent).toContain('Aarav Sharma');
      expect(pdfContent).toContain('CampusConnect');
      expect(pdfContent).toContain('mailto:aarav.sharma.dev@example.com');
      expect(pdfContent).toContain('https://github.com/aaravsharma');
      expect(pdfContent).toContain('https://campusconnect-demo.vercel.app');
      expect(pdfContent).toContain('/Subtype /Link');

      // No embedded images or profile image URL leaked into PDF
      expect(pdfContent).not.toContain('/Subtype /Image');
      expect(pdfContent).not.toContain('avatar.jpg');

      // Empty sections must not appear
      expect(pdfContent).not.toContain('WORK EXPERIENCE');
      expect(pdfContent).not.toContain('EXTRACURRICULAR ACTIVITIES');
    }
  });

  it('handles long descriptions and multiple projects across multiple pages cleanly', () => {
    const sample = createSampleResume();
    const longDesc = Array.from({ length: 6 }, (_, i) =>
      `Implemented distributed microservice module #${i + 1} with automated CI/CD, Redis caching, and comprehensive telemetry monitoring.`
    ).join('\n');

    sample.projects = Array.from({ length: 8 }, (_, idx) => ({
      id: `p_${idx}`,
      name: `Scalable Engineering Project ${idx + 1}`,
      description: longDesc,
      technologies: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
      startDate: 'Jan 2025',
      completionDate: 'May 2025',
      liveUrl: `https://project-${idx + 1}.example.com`,
      githubUrl: `https://github.com/aarav/project-${idx + 1}`,
    }));

    const doc = generateResumePdfDocument(sample, { compress: false });
    const pageCount = doc.getNumberOfPages();
    expect(pageCount).toBeGreaterThan(1);

    const pdfContent = extractPdfAscii(doc);
    expect(pdfContent).toContain('Scalable Engineering Project 8');
    expect(pdfContent).toContain(`Page ${pageCount} of ${pageCount}`);
  });

  it('generates a clean single-page PDF when resume is empty', () => {
    const empty = createEmptyResume();
    const doc = generateResumePdfDocument(empty);
    expect(doc.getNumberOfPages()).toBe(1);
    const pdfContent = extractPdfAscii(doc);
    expect(pdfContent).not.toContain('EDUCATION');
    expect(pdfContent).not.toContain('PROJECTS');
  });
});

describe('Editor access code verification', () => {
  it('accepts only the exact access code and rejects incorrect values', () => {
    expect(verifyEditCode('Gopi@3644965')).toBe(true);
    expect(verifyEditCode('')).toBe(false);
    expect(verifyEditCode('gopi@3644965')).toBe(false);
    expect(verifyEditCode('Gopi@3644965 ')).toBe(false);
    expect(verifyEditCode('wrong-code')).toBe(false);
  });
});
