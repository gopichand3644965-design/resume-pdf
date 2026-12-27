import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  FileJson,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  Lock,
  Palette,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  User,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EditorLockGate } from './components/common/EditorLockGate';
import { ConfirmModal } from './components/common/FormPrimitives';
import { AdditionalSections } from './components/editor/AdditionalSections';
import { CustomizationSection } from './components/editor/CustomizationSection';
import { EducationSection } from './components/editor/EducationSection';
import { PersonalSection } from './components/editor/PersonalSection';
import { ProjectsSection } from './components/editor/ProjectsSection';
import { SkillsSection } from './components/editor/SkillsSection';
import { SocialLinksSection } from './components/editor/SocialLinksSection';
import { ResumePreview } from './components/preview/ResumePreview';
import { createEmptyResume, createSampleResume } from './data/defaultResume';
import { downloadResumePdf } from './services/pdfGenerator';
import { localResumeStorage } from './services/storage';
import type { EditorTabId, OptionalSectionKey, ResumeData } from './types/resume';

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
  const [resume, setResume] = useState<ResumeData>(() => localResumeStorage.load());
  const [isEditorUnlocked, setIsEditorUnlocked] = useState(false);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTabId>('personal');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [fullPreview, setFullPreview] = useState(false);
  const [zoom, setZoom] = useState(0.76);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);
  const isFirstRender = useRef(true);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Auto-save to LocalStorage with debounce only when editor is unlocked
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!isEditorUnlocked) {
      return;
    }
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      localResumeStorage.save(resume);
      setSaveStatus('saved');
    }, 250);
    return () => clearTimeout(timer);
  }, [resume, isEditorUnlocked]);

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

  const handleDownloadPdf = () => {
    try {
      const fileName = downloadResumePdf(resume);
      showToast(`Downloaded ${fileName} (ATS text-based PDF with clickable links)`);
    } catch (err) {
      console.error(err);
      showToast('Failed to generate PDF. Please check your entries and try again.', 'error');
    }
  };

  const handleExportJson = () => {
    const json = localResumeStorage.exportJson(resume);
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
    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') throw new Error('Invalid file');
        const imported = localResumeStorage.importJson(reader.result);
        setResume(imported);
        showToast('Resume data imported successfully.');
      } catch {
        showToast('Invalid JSON backup file. Please select a valid exported resume JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAll = () => {
    if (!isEditorUnlocked) {
      setClearModalOpen(false);
      setUnlockModalOpen(true);
      return;
    }
    localResumeStorage.clear();
    const empty = createEmptyResume();
    localResumeStorage.save(empty);
    setResume(empty);
    setClearModalOpen(false);
    showToast('All resume data cleared.');
  };

  const handleLoadSample = () => {
    if (!isEditorUnlocked) {
      setSampleModalOpen(false);
      setUnlockModalOpen(true);
      return;
    }
    const sample = createSampleResume();
    setResume(sample);
    setSampleModalOpen(false);
    showToast('Loaded sample B.Tech student resume.');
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
                {!isEditorUnlocked ? (
                  <>
                    <Lock className="w-3 h-3 text-amber-600" />
                    <span className="text-amber-700 font-medium">Locked (View &amp; PDF only)</span>
                  </>
                ) : saveStatus === 'saving' ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-amber-500" />
                    <span>Saving changes...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Auto-saved to browser</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Toolbar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Hidden file input for JSON import */}
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                if (isEditorUnlocked) {
                  setIsEditorUnlocked(false);
                  showToast('Editor locked. Changes are now protected.');
                } else {
                  setUnlockModalOpen(true);
                }
              }}
              title={isEditorUnlocked ? 'Lock editor' : 'Unlock editor with access code'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isEditorUnlocked
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              {isEditorUnlocked ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unlock Edit</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => requireUnlockedAction(() => setSampleModalOpen(true))}
              title="Load sample student resume"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              Sample Data
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="Export resume JSON backup"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden lg:inline">Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => requireUnlockedAction(() => importInputRef.current?.click())}
              title="Import resume JSON backup"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden lg:inline">Import JSON</span>
            </button>

            <button
              type="button"
              onClick={() => requireUnlockedAction(() => setClearModalOpen(true))}
              title="Clear all resume data"
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Clear All</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobilePane((p) => (p === 'editor' ? 'preview' : 'editor'));
                } else {
                  setFullPreview((p) => !p);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                fullPreview || mobilePane === 'preview'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{fullPreview ? 'Split View' : 'Preview'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet View Switcher & Quick Backup Bar */}
        <div className="flex lg:hidden items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-1.5">
          <div className="flex rounded-lg bg-slate-200/70 p-0.5">
            <button
              type="button"
              onClick={() => setMobilePane('editor')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                mobilePane === 'editor' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('preview')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                mobilePane === 'preview' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Live Preview
            </button>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={handleExportJson}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Export
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => requireUnlockedAction(() => importInputRef.current?.click())}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Import
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => requireUnlockedAction(() => setSampleModalOpen(true))}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              Sample
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:flex-row overflow-hidden">
        {/* LEFT SIDE: EDITOR */}
        {!fullPreview && (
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

              <div className="hidden md:block mt-auto pt-4 px-2">
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 text-[11px] text-indigo-900 leading-relaxed">
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    ATS PDF Ready
                  </div>
                  Exported PDFs contain selectable text, clickable links, and omit empty sections &amp; photos.
                </div>
              </div>
            </nav>

            {/* Form Body (Protected by Access Code) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:max-h-[calc(100vh-57px)]">
              {isEditorUnlocked ? (
                renderActiveEditor()
              ) : (
                <EditorLockGate
                  onUnlock={() => {
                    setIsEditorUnlocked(true);
                    setUnlockModalOpen(false);
                    showToast('Editor unlocked. You can now make changes.');
                  }}
                />
              )}
            </div>
          </section>
        )}

        {/* RIGHT SIDE: LIVE PREVIEW */}
        <section
          aria-label="Live Resume Preview"
          className={`${
            mobilePane === 'preview' || fullPreview ? 'flex' : 'hidden lg:flex'
          } flex-1 flex-col bg-slate-200/70 lg:max-h-[calc(100vh-57px)]`}
        >
          {/* Preview Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-4 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-800">Live A4 Preview</span>
              <span className="hidden sm:inline text-slate-400">•</span>
              <span className="hidden sm:inline text-slate-500">Real-time updates</span>
            </div>

            <div className="flex items-center gap-1.5">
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
            <div
              style={{
                width: `${794 * zoom}px`,
                minHeight: `${1123 * zoom}px`,
              }}
            >
              <ResumePreview data={resume} zoom={zoom} />
            </div>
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
        message="This will permanently erase all your current personal details, education records, projects, skills, and additional sections from this browser. Consider exporting a JSON backup first."
        confirmLabel="Yes, Clear Everything"
        danger
        onConfirm={handleClearAll}
        onCancel={() => setClearModalOpen(false)}
      />

      <ConfirmModal
        open={sampleModalOpen}
        title="Load Sample Student Resume?"
        message="This will replace your current resume fields with a pre-filled B.Tech CSE student example so you can explore all features and templates."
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
              onUnlock={() => {
                setIsEditorUnlocked(true);
                setUnlockModalOpen(false);
                showToast('Editor unlocked. You can now make changes.');
              }}
              onCancel={() => setUnlockModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
