import { jsPDF } from 'jspdf';
import type {
  EducationItem,
  ExperienceOrActivityItem,
  OptionalSectionKey,
  ProjectItem,
  ResumeData,
  ResumeSectionKey,
} from '../types/resume';
import {
  formatEducationHeading,
  formatEducationSubline,
  formatEducationTimeline,
  formatLocation,
  formatProjectTimeline,
  getActiveOrderedSections,
  getFontOption,
  getFontSizeOption,
  getSafeLinkHref,
  getSectionTitle,
  getTheme,
  splitDescriptionLines,
} from '../utils/resumeHelpers';

// A4 dimensions in points (72 dpi)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 42;
const MARGIN_TOP = 40;
const MARGIN_BOTTOM = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Normalizes smart punctuation to WinAnsi/ASCII-safe characters so standard
 * PDF Type1 fonts (Helvetica, Times, Courier) always render cleanly and remain
 * 100% ATS-searchable with zero encoding glitches.
 */
export function toPdfSafeText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA1-\xFF]/g, '');
}

interface InlineLinkSegment {
  label: string;
  url?: string;
}

class PdfLayoutWriter {
  public doc: jsPDF;
  public cursorY: number;
  private fontName: 'helvetica' | 'times' | 'courier';
  private basePt: number;
  private primaryRgb: [number, number, number];
  private mutedRgb: [number, number, number];
  private lightBgRgb: [number, number, number];
  private darkText: [number, number, number] = [24, 24, 27];
  private subtleText: [number, number, number] = [71, 85, 105];

  constructor(private data: ResumeData, compress = true) {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
      compress,
    });

    const fontOpt = getFontOption(data.customization.fontStyle);
    const sizeOpt = getFontSizeOption(data.customization.fontSize);
    const theme = getTheme(data.customization.colorThemeId);

    this.fontName = fontOpt.pdfFont;
    this.basePt = sizeOpt.basePt;
    this.primaryRgb = hexToRgb(theme.primary);
    this.mutedRgb = hexToRgb(theme.muted);
    this.lightBgRgb = hexToRgb(theme.lightBg);
    this.cursorY = MARGIN_TOP;
  }

  private get bottomLimit(): number {
    return PAGE_HEIGHT - MARGIN_BOTTOM;
  }

  private lineHeight(fontSize: number, multiplier = 1.35): number {
    return fontSize * multiplier;
  }

  private setFont(style: 'normal' | 'bold' | 'italic' | 'bolditalic', size: number, rgb = this.darkText) {
    this.doc.setFont(this.fontName, style);
    this.doc.setFontSize(size);
    this.doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }

  private ensureSpace(neededPt: number) {
    if (this.cursorY + neededPt > this.bottomLimit) {
      this.doc.addPage();
      this.cursorY = MARGIN_TOP;
    }
  }

  private drawWrappedText(
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    rgb = this.darkText,
    lineMultiplier = 1.35
  ) {
    const safe = toPdfSafeText(text.trim());
    if (!safe) return;

    this.setFont(style, fontSize, rgb);
    const lines = this.doc.splitTextToSize(safe, maxWidth) as string[];
    const lh = this.lineHeight(fontSize, lineMultiplier);

    for (const line of lines) {
      this.ensureSpace(lh);
      this.doc.text(line, x, this.cursorY);
      this.cursorY += lh;
    }
  }

  private drawBulletLine(
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    rgb = this.darkText
  ) {
    const safe = toPdfSafeText(text.trim());
    if (!safe) return;

    const indent = 10;
    this.setFont('normal', fontSize, rgb);
    const lines = this.doc.splitTextToSize(safe, maxWidth - indent) as string[];
    const lh = this.lineHeight(fontSize, 1.32);

    lines.forEach((line, idx) => {
      this.ensureSpace(lh);
      if (idx === 0) {
        this.doc.setFillColor(this.primaryRgb[0], this.primaryRgb[1], this.primaryRgb[2]);
        this.doc.circle(x + 3, this.cursorY - fontSize * 0.3, 1.5, 'F');
      }
      this.setFont('normal', fontSize, rgb);
      this.doc.text(line, x + indent, this.cursorY);
      this.cursorY += lh;
    });
  }

  private drawInlineSegments(
    segments: InlineLinkSegment[],
    startX: number,
    maxWidth: number,
    fontSize: number,
    centered = false,
    separator = '  |  '
  ) {
    const cleanSegments = segments
      .map((s) => ({ label: toPdfSafeText(s.label.trim()), url: s.url?.trim() }))
      .filter((s) => Boolean(s.label));
    if (cleanSegments.length === 0) return;

    this.setFont('normal', fontSize, this.subtleText);
    const sepWidth = this.doc.getTextWidth(separator);

    // Group segments into wrapped rows
    const rows: InlineLinkSegment[][] = [];
    let currentRow: InlineLinkSegment[] = [];
    let currentRowWidth = 0;

    for (const seg of cleanSegments) {
      const segWidth = this.doc.getTextWidth(seg.label);
      const extra = currentRow.length > 0 ? sepWidth + segWidth : segWidth;
      if (currentRow.length > 0 && currentRowWidth + extra > maxWidth) {
        rows.push(currentRow);
        currentRow = [seg];
        currentRowWidth = segWidth;
      } else {
        currentRow.push(seg);
        currentRowWidth += extra;
      }
    }
    if (currentRow.length > 0) {
      rows.push(currentRow);
    }

    const lh = this.lineHeight(fontSize, 1.4);
    for (const row of rows) {
      this.ensureSpace(lh);
      const totalRowWidth = row.reduce((acc, seg, idx) => {
        const w = this.doc.getTextWidth(seg.label);
        return acc + w + (idx > 0 ? sepWidth : 0);
      }, 0);

      let x = centered ? PAGE_WIDTH / 2 - totalRowWidth / 2 : startX;

      row.forEach((seg, idx) => {
        if (idx > 0) {
          this.setFont('normal', fontSize, this.subtleText);
          this.doc.text(separator, x, this.cursorY);
          x += sepWidth;
        }
        const segWidth = this.doc.getTextWidth(seg.label);
        if (seg.url) {
          this.setFont('normal', fontSize, this.primaryRgb);
          this.doc.textWithLink(seg.label, x, this.cursorY, { url: seg.url });
          // Subtle link underline
          this.doc.setDrawColor(this.mutedRgb[0], this.mutedRgb[1], this.mutedRgb[2]);
          this.doc.setLineWidth(0.45);
          this.doc.line(x, this.cursorY + 1.5, x + segWidth, this.cursorY + 1.5);
        } else {
          this.setFont('normal', fontSize, this.subtleText);
          this.doc.text(seg.label, x, this.cursorY);
        }
        x += segWidth;
      });
      this.cursorY += lh;
    }
  }

  private drawHeader() {
    const { personal, socialLinks, customization } = this.data;
    const template = customization.template;
    const nameSize = this.basePt + 10.5;
    const titleSize = this.basePt + 1.5;
    const contactSize = Math.max(8.5, this.basePt - 1);

    const fullName = toPdfSafeText(personal.fullName.trim());
    const profTitle = toPdfSafeText(personal.professionalTitle.trim());
    const location = formatLocation(personal.city, personal.state);

    const contactSegments: InlineLinkSegment[] = [];
    if (location) contactSegments.push({ label: location });
    if (personal.phone.trim()) contactSegments.push({ label: personal.phone.trim() });
    if (personal.email.trim()) {
      contactSegments.push({
        label: personal.email.trim(),
        url: `mailto:${personal.email.trim()}`,
      });
    }

    const socialSegments: InlineLinkSegment[] = socialLinks
      .filter((s) => Boolean(s.url.trim()) || Boolean(s.displayTitle.trim()))
      .map((s) => ({
        label: s.displayTitle.trim() || s.platform.trim() || s.url.trim(),
        url: getSafeLinkHref(s.url),
      }));

    if (template === 'classic') {
      if (fullName) {
        this.setFont('bold', nameSize, this.darkText);
        const nameLines = this.doc.splitTextToSize(fullName, CONTENT_WIDTH) as string[];
        for (const line of nameLines) {
          this.doc.text(line, PAGE_WIDTH / 2, this.cursorY, { align: 'center' });
          this.cursorY += this.lineHeight(nameSize, 1.18);
        }
      }
      if (profTitle) {
        this.setFont('normal', titleSize, this.primaryRgb);
        const titleLines = this.doc.splitTextToSize(profTitle, CONTENT_WIDTH) as string[];
        for (const line of titleLines) {
          this.doc.text(line, PAGE_WIDTH / 2, this.cursorY, { align: 'center' });
          this.cursorY += this.lineHeight(titleSize, 1.25);
        }
      }
      if (contactSegments.length > 0) {
        this.cursorY += 2;
        this.drawInlineSegments(contactSegments, MARGIN_X, CONTENT_WIDTH, contactSize, true);
      }
      if (socialSegments.length > 0) {
        this.drawInlineSegments(socialSegments, MARGIN_X, CONTENT_WIDTH, contactSize, true);
      }
      this.cursorY += 4;
      this.doc.setDrawColor(this.primaryRgb[0], this.primaryRgb[1], this.primaryRgb[2]);
      this.doc.setLineWidth(1.2);
      this.doc.line(MARGIN_X, this.cursorY, PAGE_WIDTH - MARGIN_X, this.cursorY);
      this.cursorY += 14;
      return;
    }

    if (template === 'executive') {
      // Estimate header band height before painting background
      const savedY = this.cursorY;
      let estHeight = 14;
      if (fullName) estHeight += nameSize * 1.22;
      if (profTitle) estHeight += titleSize * 1.3;
      if (contactSegments.length > 0) estHeight += contactSize * 1.5;
      if (socialSegments.length > 0) estHeight += contactSize * 1.5;

      this.doc.setFillColor(this.lightBgRgb[0], this.lightBgRgb[1], this.lightBgRgb[2]);
      this.doc.rect(MARGIN_X - 8, savedY - 14, CONTENT_WIDTH + 16, estHeight + 8, 'F');
      this.doc.setFillColor(this.primaryRgb[0], this.primaryRgb[1], this.primaryRgb[2]);
      this.doc.rect(MARGIN_X - 8, savedY - 14, CONTENT_WIDTH + 16, 3.5, 'F');

      this.cursorY = savedY + 2;
      if (fullName) {
        this.drawWrappedText(fullName, MARGIN_X, CONTENT_WIDTH, nameSize, 'bold', this.primaryRgb, 1.18);
      }
      if (profTitle) {
        this.drawWrappedText(profTitle, MARGIN_X, CONTENT_WIDTH, titleSize, 'normal', this.darkText, 1.25);
      }
      if (contactSegments.length > 0) {
        this.cursorY += 2;
        this.drawInlineSegments(contactSegments, MARGIN_X, CONTENT_WIDTH, contactSize, false);
      }
      if (socialSegments.length > 0) {
        this.drawInlineSegments(socialSegments, MARGIN_X, CONTENT_WIDTH, contactSize, false);
      }
      this.cursorY = Math.max(this.cursorY + 8, savedY + estHeight + 6);
      return;
    }

    // Modern Minimal (default): crisp left accent bar
    const headerStartY = this.cursorY;
    const textX = MARGIN_X + 10;
    const innerWidth = CONTENT_WIDTH - 10;

    if (fullName) {
      this.drawWrappedText(fullName, textX, innerWidth, nameSize, 'bold', this.primaryRgb, 1.18);
    }
    if (profTitle) {
      this.drawWrappedText(profTitle, textX, innerWidth, titleSize, 'normal', this.darkText, 1.25);
    }
    if (contactSegments.length > 0) {
      this.cursorY += 2;
      this.drawInlineSegments(contactSegments, textX, innerWidth, contactSize, false);
    }
    if (socialSegments.length > 0) {
      this.drawInlineSegments(socialSegments, textX, innerWidth, contactSize, false);
    }

    const barEndY = this.cursorY - 4;
    if (barEndY > headerStartY - 8) {
      this.doc.setFillColor(this.primaryRgb[0], this.primaryRgb[1], this.primaryRgb[2]);
      this.doc.rect(MARGIN_X, headerStartY - nameSize * 0.72, 3.2, barEndY - (headerStartY - nameSize * 0.72), 'F');
    }
    this.cursorY += 8;
  }

  private drawSectionHeading(title: string) {
    const headingSize = this.basePt + 1.2;
    this.ensureSpace(headingSize + 36);
    this.cursorY += 4;

    const template = this.data.customization.template;
    const safeTitle = toPdfSafeText(title.toUpperCase());

    if (template === 'executive') {
      this.doc.setFillColor(this.lightBgRgb[0], this.lightBgRgb[1], this.lightBgRgb[2]);
      this.doc.rect(MARGIN_X, this.cursorY - headingSize + 1, CONTENT_WIDTH, headingSize + 5, 'F');
      this.setFont('bold', headingSize, this.primaryRgb);
      this.doc.text(safeTitle, MARGIN_X + 6, this.cursorY);
      this.cursorY += headingSize * 0.7 + 7;
      return;
    }

    this.setFont('bold', headingSize, this.primaryRgb);
    this.doc.text(safeTitle, MARGIN_X, this.cursorY);
    this.cursorY += 4;
    this.doc.setDrawColor(
      template === 'classic' ? this.darkText[0] : this.primaryRgb[0],
      template === 'classic' ? this.darkText[1] : this.primaryRgb[1],
      template === 'classic' ? this.darkText[2] : this.primaryRgb[2]
    );
    this.doc.setLineWidth(template === 'classic' ? 0.75 : 0.9);
    this.doc.line(MARGIN_X, this.cursorY, PAGE_WIDTH - MARGIN_X, this.cursorY);
    this.cursorY += 12;
  }

  private drawRowWithRightLabel(leftText: string, rightText: string, fontSize: number, leftBold = true) {
    const safeLeft = toPdfSafeText(leftText.trim());
    const safeRight = toPdfSafeText(rightText.trim());
    const lh = this.lineHeight(fontSize, 1.3);

    this.setFont('normal', Math.max(8.5, fontSize - 0.5), this.subtleText);
    const rightWidth = safeRight ? this.doc.getTextWidth(safeRight) + 12 : 0;
    const leftMaxWidth = Math.max(120, CONTENT_WIDTH - rightWidth);

    this.setFont(leftBold ? 'bold' : 'normal', fontSize, this.darkText);
    const leftLines = this.doc.splitTextToSize(safeLeft, leftMaxWidth) as string[];

    this.ensureSpace(lh * Math.max(1, leftLines.length));

    leftLines.forEach((line, idx) => {
      if (idx > 0) this.ensureSpace(lh);
      this.setFont(leftBold ? 'bold' : 'normal', fontSize, this.darkText);
      this.doc.text(line, MARGIN_X, this.cursorY);
      if (idx === 0 && safeRight) {
        this.setFont('normal', Math.max(8.5, fontSize - 0.5), this.subtleText);
        this.doc.text(safeRight, PAGE_WIDTH - MARGIN_X, this.cursorY, { align: 'right' });
      }
      this.cursorY += lh;
    });
  }

  private renderSummary() {
    this.drawSectionHeading(getSectionTitle('summary'));
    this.drawWrappedText(this.data.personal.summary, MARGIN_X, CONTENT_WIDTH, this.basePt, 'normal', this.darkText);
    this.cursorY += 4;
  }

  private renderEducation() {
    const items = this.data.education.filter(
      (e) =>
        Boolean(e.institution.trim()) ||
        Boolean(e.degree?.trim()) ||
        Boolean(e.boardOrUniversity.trim()) ||
        Boolean(e.score.trim())
    );
    if (items.length === 0) return;

    this.drawSectionHeading(getSectionTitle('education'));
    items.forEach((edu: EducationItem, idx: number) => {
      this.ensureSpace(34);
      const heading = formatEducationHeading(edu);
      const timeline = formatEducationTimeline(edu);
      this.drawRowWithRightLabel(heading, timeline, this.basePt, true);

      const subline = formatEducationSubline(edu);
      const score = edu.score.trim();
      if (subline || score) {
        const subWithScore = [subline, score ? `Score: ${score}` : ''].filter(Boolean).join('  |  ');
        this.drawWrappedText(
          subWithScore,
          MARGIN_X,
          CONTENT_WIDTH,
          Math.max(8.5, this.basePt - 0.5),
          'normal',
          this.subtleText,
          1.3
        );
      }
      if (idx < items.length - 1) this.cursorY += 5;
    });
    this.cursorY += 4;
  }

  private renderSkills() {
    const groups = this.data.skills.filter((g) => g.skills.length > 0 && Boolean(g.category.trim()));
    if (groups.length === 0) return;

    this.drawSectionHeading(getSectionTitle('skills'));
    const lh = this.lineHeight(this.basePt, 1.35);

    groups.forEach((group) => {
      const catLabel = toPdfSafeText(`${group.category.trim()}: `);
      const skillsStr = toPdfSafeText(group.skills.join(', '));

      this.setFont('bold', this.basePt, this.darkText);
      const catWidth = this.doc.getTextWidth(catLabel);
      const firstLineMax = Math.max(100, CONTENT_WIDTH - catWidth);

      this.setFont('normal', this.basePt, this.darkText);
      const firstSplit = this.doc.splitTextToSize(skillsStr, firstLineMax) as string[];
      const firstLineText = firstSplit[0] ?? '';

      this.ensureSpace(lh);
      this.setFont('bold', this.basePt, this.darkText);
      this.doc.text(catLabel, MARGIN_X, this.cursorY);
      this.setFont('normal', this.basePt, this.darkText);
      this.doc.text(firstLineText, MARGIN_X + catWidth, this.cursorY);
      this.cursorY += lh;

      const remainder = firstSplit.slice(1).join(' ').trim();
      if (remainder) {
        const restLines = this.doc.splitTextToSize(remainder, CONTENT_WIDTH - 12) as string[];
        for (const line of restLines) {
          this.ensureSpace(lh);
          this.setFont('normal', this.basePt, this.darkText);
          this.doc.text(line, MARGIN_X + 12, this.cursorY);
          this.cursorY += lh;
        }
      }
    });
    this.cursorY += 4;
  }

  private renderProjects() {
    const projects = this.data.projects.filter((p) => Boolean(p.name.trim()) || Boolean(p.description.trim()));
    if (projects.length === 0) return;

    this.drawSectionHeading(getSectionTitle('projects'));

    projects.forEach((proj: ProjectItem, idx: number) => {
      this.ensureSpace(40);
      const title = proj.name.trim() || 'Untitled Project';
      const timeline = formatProjectTimeline(proj);
      this.drawRowWithRightLabel(title, timeline, this.basePt, true);

      const metaFontSize = Math.max(8.5, this.basePt - 0.7);
      if (proj.technologies.length > 0) {
        this.drawWrappedText(
          `Tech Stack: ${proj.technologies.join(', ')}`,
          MARGIN_X,
          CONTENT_WIDTH,
          metaFontSize,
          'italic',
          this.subtleText,
          1.3
        );
      }

      const linkSegments: InlineLinkSegment[] = [];
      if (proj.liveUrl?.trim()) {
        linkSegments.push({ label: `Live: ${proj.liveUrl.trim()}`, url: getSafeLinkHref(proj.liveUrl) });
      }
      if (proj.githubUrl?.trim()) {
        linkSegments.push({ label: `GitHub: ${proj.githubUrl.trim()}`, url: getSafeLinkHref(proj.githubUrl) });
      }
      if (linkSegments.length > 0) {
        this.drawInlineSegments(linkSegments, MARGIN_X, CONTENT_WIDTH, metaFontSize, false);
      }

      const lines = splitDescriptionLines(proj.description);
      if (lines.length === 1) {
        this.drawBulletLine(lines[0], MARGIN_X, CONTENT_WIDTH, this.basePt, this.darkText);
      } else {
        for (const line of lines) {
          this.drawBulletLine(line, MARGIN_X, CONTENT_WIDTH, this.basePt, this.darkText);
        }
      }

      if (idx < projects.length - 1) this.cursorY += 6;
    });
    this.cursorY += 4;
  }

  private renderOptionalSection(key: OptionalSectionKey) {
    const rawItems = this.data.additionalSections[key] ?? [];
    const items = rawItems.filter(
      (item) =>
        Boolean(item.title.trim()) || Boolean(item.subtitle?.trim()) || Boolean(item.description?.trim())
    );
    if (items.length === 0) return;

    this.drawSectionHeading(getSectionTitle(key));

    // Compact inline rendering for coursework or languages
    if (key === 'coursework' || key === 'languages') {
      const formatted = items.map((item) => {
        const sub = item.subtitle?.trim();
        const dt = item.date?.trim();
        const extra = [sub, dt].filter(Boolean).join(', ');
        return extra ? `${item.title.trim()} (${extra})` : item.title.trim();
      });
      this.drawWrappedText(formatted.join('  |  '), MARGIN_X, CONTENT_WIDTH, this.basePt, 'normal', this.darkText);
      this.cursorY += 4;
      return;
    }

    items.forEach((item: ExperienceOrActivityItem, idx: number) => {
      this.ensureSpace(34);
      const rightText = [item.date?.trim(), item.location?.trim()].filter(Boolean).join(' | ');
      this.drawRowWithRightLabel(item.title.trim() || 'Entry', rightText, this.basePt, true);

      const metaFontSize = Math.max(8.5, this.basePt - 0.6);
      if (item.subtitle?.trim()) {
        this.drawWrappedText(item.subtitle, MARGIN_X, CONTENT_WIDTH, metaFontSize, 'italic', this.subtleText, 1.3);
      }
      if (item.url?.trim()) {
        this.drawInlineSegments(
          [{ label: item.url.trim(), url: getSafeLinkHref(item.url) }],
          MARGIN_X,
          CONTENT_WIDTH,
          metaFontSize,
          false
        );
      }

      const lines = splitDescriptionLines(item.description);
      for (const line of lines) {
        this.drawBulletLine(line, MARGIN_X, CONTENT_WIDTH, this.basePt, this.darkText);
      }

      if (idx < items.length - 1) this.cursorY += 5;
    });
    this.cursorY += 4;
  }

  private renderSection(key: ResumeSectionKey) {
    switch (key) {
      case 'summary':
        this.renderSummary();
        break;
      case 'education':
        this.renderEducation();
        break;
      case 'skills':
        this.renderSkills();
        break;
      case 'projects':
        this.renderProjects();
        break;
      default:
        this.renderOptionalSection(key);
        break;
    }
  }

  private addMultiPageFooters() {
    const totalPages = this.doc.getNumberOfPages();
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i);
      this.setFont('normal', 8, this.subtleText);
      this.doc.text(`Page ${i} of ${totalPages}`, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 18, {
        align: 'right',
      });
    }
  }

  public build(): jsPDF {
    this.drawHeader();
    const activeSections = getActiveOrderedSections(this.data);
    for (const sec of activeSections) {
      this.renderSection(sec);
    }
    this.addMultiPageFooters();
    return this.doc;
  }
}

export function generateResumePdfDocument(
  data: ResumeData,
  options?: { compress?: boolean }
): jsPDF {
  const writer = new PdfLayoutWriter(data, options?.compress ?? true);
  return writer.build();
}

export function downloadResumePdf(data: ResumeData): string {
  const doc = generateResumePdfDocument(data);
  const rawName = data.personal.fullName.trim() || 'Student_Resume';
  const safeFile = rawName.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Resume';
  const fileName = `${safeFile}_Resume.pdf`;
  doc.save(fileName);
  return fileName;
}
