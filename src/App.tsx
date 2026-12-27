import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  FileJson,
  FileText,
  FolderGit2,
  GraduationCap,
  Loader2,
  Lock,
  Palette,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  User,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EditorLockGate } from './components/common/EditorLockGate';
import { ConfirmModal } from './components/common/FormPrimitives';
import { ResumePreview } from './components/preview/ResumePreview';
import { createEmptyResume, createSampleResume } from './data/defaultResume';
import { resumeDatabaseStorage } from './services/storage';
import type { EditorTabId, OptionalSectionKey, ResumeData } from './types/resume';

const PersonalSection = lazy(() =>
  import('./components/editor/PersonalSection').then((m) => ({ default: m.PersonalSection }))
);
const EducationSection = lazy(() =>
  import('./components/editor/EducationSection').then((m) => ({ default: m.EducationSection }))
);
const SocialLinksSection = lazy(() =>
  import('./components/editor/SocialLinksSection').then((m) => ({ default: m.SocialLinksSection }))
);
const ProjectsSection = lazy(() =>
  import('./components/editor/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
);
const SkillsSection = lazy(() =>
  import('./components/editor/SkillsSection').then((m) => ({ default: m.SkillsSection }))
);
const AdditionalSections = lazy(() =>
  import('./components/editor/AdditionalSections').then((m) => ({ default: m.AdditionalSections }))
);
const CustomizationSection = lazy(() =>
  import('./components/editor/CustomizationSection').then((m) => ({
    default: m.CustomizationSection,
  }))
);

const NAV_ITEMS: { id: EditorTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'social', label: 'Social Links', icon: Share2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'additional', label: 'Additional', icon: Award },
  { id: 'customize', label: 'Customize', icon: Palette },
];

export function App() {
  const [resume, setResume] = useState<ResumeData>(() => createEmptyResume());
  const [isLoadingDb, setIsLoadingDb] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [isEditorUnlocked, setIsEditorUnlocked] = useState(false);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTabId>('personal');
  const [saveStatus, setSaveStatus] = useState<'synced' | 'saving' | 'error'>('synced');
  // Default mobile to Live Preview so anyone opening the link sees the resume immediately
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('preview');
  const [zoom, setZoom] = useState(0.76);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);
  const skipNextAutoSaveRef = useRef(true);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchFromDatabase = useCallback(async () => {
    setIsLoadingDb(true);
    setDbError(null);
    const result = await resumeDatabaseStorage.loadCloud();
    if (result.status === 'synced' && result.data) {
      skipNextAutoSaveRef.current = true;
      setResume(result.data);
      setSaveStatus('synced');
    } else if (result.status === 'empty') {
      skipNextAutoSaveRef.current = true;
      setResume(createEmptyResume());
      setSaveStatus('synced');
    } else if (result.status === 'error') {
      setDbError(result.message);
      setSaveStatus('error');
    }
    setIsLoadingDb(false);
  }, []);

  useEffect(() => {
    fetchFromDatabase();
  }, [fetchFromDatabase]);

  const persistNowToDatabase = async (nextData: ResumeData) => {
    setSaveStatus('saving');
    const res = await resumeDatabaseStorage.saveCloud(nextData);
    if (res.status === 'synced') {
      setSaveStatus('synced');
      setDbError(null);
      return true;
    }
    setSaveStatus('error');
    setDbError(res.status === 'error' ? res.message : 'Database connection unavailable.');
    showToast('Failed to save changes to database. Please check connection.', 'error');
    return false;
  };

  // Debounced auto-save directly to Supabase database whenever unlocked & edited
  useEffect(() => {
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }
    if (!isEditorUnlocked) {
      return;
    }

    setSaveStatus('saving');
    const timer = setTimeout(async () => {
      const res = await resumeDatabaseStorage.saveCloud(resume);
      if (res.status === 'synced') {
        setSaveStatus('synced');
        setDbError(null);
      } else {
        setSaveStatus('error');
        setDbError(res.status === 'error' ? res.message : 'Database save failed.');
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [resume, isEditorUnlocked]);

  const handleUnlockSuccess = () => {
    setIsEditorUnlocked(true);
    setUnlockModalOpen(false);
    showToast('Editor unlocked. All edits save directly to the database.');
  };

  const handleLockEditor = async () => {
    if (saveStatus === 'saving') {
      await persistNowToDatabase(resume);
    }
    setIsEditorUnlocked(false);
    showToast('Editor locked. Changes are saved in the database.');
  };

  const guardedSetResume = (updater: (prev: ResumeData) => ResumeData) => {
    if (!isEditorUnlocked) {
      setUnlockModalOpen(true);
      showToast('Enter the access code to unlock editing.', 'error');
      return;
    }
    setResume(updater);
  };

  const requireUnlockedAction = (action: () => void) => {
    if (!isEditorUnlocked) {
      setUnlockModalOpen(true);
      showToast('Editor is locked. Submit access code to make changes.', 'error');
      return;
    }
    action();
  };

  // Responsive initial zoom
  useEffect(() => {
    const updateZoom = () => {
      if (window.innerWidth < 640) setZoom(0.42);
      else if (window.innerWidth < 1024) setZoom(0.62);
      else if (window.innerWidth < 1400) setZoom(0.68);
      else setZoom(0.78);
    };
    updateZoom();
    window.addEventListener('resize', updateZoom);
    return () => window.removeEventListener('resize', updateZoom);
  }, []);

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf || isLoadingDb) return;
    setIsDownloadingPdf(true);
    try {
      const { downloadResumePdf } = await import('./services/pdfGenerator');
      const fileName = downloadResumePdf(resume);
      showToast(`Downloaded ${fileName} (ATS text-based PDF with clickable links)`);
    } catch (err) {
      console.error(err);
      showToast('Failed to generate PDF. Please check your entries and try again.', 'error');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleExportJson = () => {
    const json = resumeDatabaseStorage.exportJson(resume);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = (resume.personal.fullName.trim() || 'resume').replace(/[^a-zA-Z0-9_-]+/g, '_');
    a.href = url;
    a.download = `${base}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported resume backup as JSON.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditorUnlocked) {
      e.target.value = '';
      setUnlockModalOpen(true);
      showToast('Editor is locked. Submit access code to import changes.', 'error');
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof reader.result !== 'string') throw new Error('Invalid file');
        const imported = resumeDatabaseStorage.importJson(reader.result);
        skipNextAutoSaveRef.current = true;
        setResume(imported);
        const ok = await persistNowToDatabase(imported);
        if (ok) showToast('Resume imported and saved to database.');
      } catch {
        showToast('Invalid JSON backup file. Please select a valid exported resume JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAll = async () => {
    if (!isEditorUnlocked) {
      setClearModalOpen(false);
      setUnlockModalOpen(true);
      return;
    }
    const empty = createEmptyResume();
    skipNextAutoSaveRef.current = true;
    setResume(empty);
    setClearModalOpen(false);
    const ok = await persistNowToDatabase(empty);
    if (ok) showToast('All resume data cleared from database.');
  };

  const handleLoadSample = async () => {
    if (!isEditorUnlocked) {
      setSampleModalOpen(false);
      setUnlockModalOpen(true);
      return;
    }
    const sample = createSampleResume();
    skipNextAutoSaveRef.current = true;
    setResume(sample);
    setSampleModalOpen(false);
    const ok = await persistNowToDatabase(sample);
    if (ok) showToast('Sample resume loaded and saved to database.');
  };

  const renderActiveEditor = () => {
    switch (activeTab) {
      case 'personal':
        return (
          <PersonalSection
            personal={resume.personal}
            showProfileImageInPreview={resume.customization.showProfileImageInPreview}
            onChange={(personal) => guardedSetResume((prev) => ({ ...prev, personal }))}
            onToggleProfileImage={(show) =>
              guardedSetResume((prev) => ({
                ...prev,
                customization: { ...prev.customization, showProfileImageInPreview: show },
              }))
            }
          />
        );
      case 'education':
        return (
          <EducationSection
            education={resume.education}
            onChange={(education) => guardedSetResume((prev) => ({ ...prev, education }))}
          />
        );
      case 'social':
        return (
          <SocialLinksSection
            links={resume.socialLinks}
            onChange={(socialLinks) => guardedSetResume((prev) => ({ ...prev, socialLinks }))}
          />
        );
      case 'projects':
        return (
          <ProjectsSection
            projects={resume.projects}
            onChange={(projects) => guardedSetResume((prev) => ({ ...prev, projects }))}
          />
        );
      case 'skills':
        return (
          <SkillsSection
            skills={resume.skills}
            onChange={(skills) => guardedSetResume((prev) => ({ ...prev, skills }))}
          />
        );
      case 'additional':
        return (
          <AdditionalSections
            sections={resume.additionalSections}
            visibleSections={resume.customization.visibleSections}
            onChangeSection={(key: OptionalSectionKey, items) =>
              guardedSetResume((prev) => ({
                ...prev,
                additionalSections: { ...prev.additionalSections, [key]: items },
              }))
            }
            onToggleVisibility={(key: OptionalSectionKey, visible) =>
              guardedSetResume((prev) => ({
                ...prev,
                customization: {
                  ...prev.customization,
                  visibleSections: { ...prev.customization.visibleSections, [key]: visible },
                },
              }))
            }
          />
        );
      case 'customize':
        return (
          <CustomizationSection
            customization={resume.customization}
            onChange={(customization) => guardedSetResume((prev) => ({ ...prev, customization }))}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 truncate">
                  FolioResume
                </h1>
                <span className="hidden md:inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                  Student &amp; Fresher Builder
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                {isLoadingDb ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-indigo-600" />
                    <span>Loading from database...</span>
                  </>
                ) : !isEditorUnlocked ? (
                  <>
                    <Lock className="w-3 h-3 text-amber-600" />
                    <span className="text-amber-700 font-medium">Locked (Live Database View)</span>
                  </>
                ) : saveStatus === 'saving' ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-amber-500" />
                    <span>Saving to database...</span>
                  </>
                ) : saveStatus === 'error' ? (
                  <>
                    <AlertTriangle className="w-3 h-3 text-rose-600" />
                    <span className="text-rose-600 font-medium">Database sync error</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Saved in Supabase database</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Toolbar: Download PDF only */}
          <div className="flex items-center">
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              disabled={isDownloadingPdf || isLoadingDb}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-70 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloadingPdf ? 'Generating...' : 'Download PDF'}</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet View Switcher */}
        <div className="flex lg:hidden items-center justify-center border-t border-slate-100 bg-slate-50 px-4 py-1.5">
          <div className="flex rounded-lg bg-slate-200/70 p-0.5">
            <button
              type="button"
              onClick={() => setMobilePane('preview')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                mobilePane === 'preview' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('editor')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                mobilePane === 'editor' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Editor
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:flex-row overflow-hidden">
        {/* LEFT SIDE: EDITOR */}
        <section
          aria-label="Resume Editor"
          className={`${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          } w-full lg:w-[50%] xl:w-[48%] flex-col md:flex-row border-r border-slate-200 bg-white`}
        >
          {/* Sidebar Navigation */}
          <nav
            aria-label="Resume Sections"
            className="flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/70 p-2 md:w-48 shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isEditorUnlocked && (
              <div className="hidden md:flex flex-col gap-1.5 mt-auto pt-4 border-t border-slate-200/80 px-1">
                <button
                  type="button"
                  onClick={handleLockEditor}
                  className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Lock Editor
                </button>
                <button
                  type="button"
                  onClick={() => requireUnlockedAction(() => setSampleModalOpen(true))}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Sample Data
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5 text-slate-600" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => requireUnlockedAction(() => importInputRef.current?.click())}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-600" />
                  Import JSON
                </button>
                <button
                  type="button"
                  onClick={() => requireUnlockedAction(() => setClearModalOpen(true))}
                  className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All
                </button>
              </div>
            )}
          </nav>

          {/* Form Body (Protected by Access Code) */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:max-h-[calc(100vh-57px)]">
            {isEditorUnlocked ? (
              <div className="space-y-6">
                <Suspense
                  fallback={
                    <div className="flex items-center justify-center py-12 text-xs text-slate-500 gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      Loading editor section...
                    </div>
                  }
                >
                  {renderActiveEditor()}
                </Suspense>

                {/* Mobile utility controls when unlocked */}
                <div className="flex md:hidden flex-wrap gap-2 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleLockEditor}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Lock Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => requireUnlockedAction(() => setSampleModalOpen(true))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Sample
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    Export
                  </button>
                  <button
                    type="button"
                    onClick={() => requireUnlockedAction(() => importInputRef.current?.click())}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Import
                  </button>
                  <button
                    type="button"
                    onClick={() => requireUnlockedAction(() => setClearModalOpen(true))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <EditorLockGate onUnlock={handleUnlockSuccess} />
            )}
          </div>
        </section>

        {/* RIGHT SIDE: LIVE PREVIEW */}
        <section
          aria-label="Live Resume Preview"
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          } flex-1 flex-col bg-slate-200/70 lg:max-h-[calc(100vh-57px)]`}
        >
          {/* Preview Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-4 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-800">Live A4 Preview</span>
              <span className="hidden sm:inline text-slate-400">•</span>
              <span className="hidden sm:inline text-slate-500">Synced with database</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={fetchFromDatabase}
                title="Refresh from database"
                className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDb ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.08).toFixed(2)))}
                title="Zoom out"
                className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="w-11 text-center text-xs font-semibold text-slate-700">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.15, +(z + 0.08).toFixed(2)))}
                title="Zoom in"
                className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable A4 Canvas */}
          <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 flex justify-center">
            {isLoadingDb ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
                <p className="text-sm font-semibold text-slate-700">Loading resume from database...</p>
                <p className="text-xs text-slate-500 mt-1">Fetching latest saved details</p>
              </div>
            ) : dbError && !resume.personal.fullName ? (
              <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm self-start mt-12">
                <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                <h2 className="text-sm font-bold text-slate-900">Unable to load resume from database</h2>
                <p className="text-xs text-slate-600 mt-1">{dbError}</p>
                <button
                  type="button"
                  onClick={fetchFromDatabase}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            ) : (
              <div
                style={{
                  width: `${794 * zoom}px`,
                  minHeight: `${1123 * zoom}px`,
                }}
              >
                <ResumePreview data={resume} zoom={zoom} />
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg transition-all ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Confirmation Modals */}
      <ConfirmModal
        open={clearModalOpen}
        title="Clear All Resume Data?"
        message="This will permanently erase all your current personal details, education records, projects, skills, and additional sections from the database. Consider exporting a JSON backup first."
        confirmLabel="Yes, Clear Everything"
        danger
        onConfirm={handleClearAll}
        onCancel={() => setClearModalOpen(false)}
      />

      <ConfirmModal
        open={sampleModalOpen}
        title="Load Sample Student Resume?"
        message="This will replace your current resume in the database with a pre-filled B.Tech CSE student example."
        confirmLabel="Load Sample Data"
        danger={false}
        onConfirm={handleLoadSample}
        onCancel={() => setSampleModalOpen(false)}
      />

      {unlockModalOpen && !isEditorUnlocked && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Unlock Resume Editor"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <EditorLockGate
              compact
              onUnlock={handleUnlockSuccess}
              onCancel={() => setUnlockModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
