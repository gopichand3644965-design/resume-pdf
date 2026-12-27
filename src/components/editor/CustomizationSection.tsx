import React from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Palette, RotateCcw, Type } from 'lucide-react';
import {
  COLOR_THEMES,
  DEFAULT_SECTION_ORDER,
  FONT_SIZE_OPTIONS,
  FONT_STYLE_OPTIONS,
  SECTION_LABELS,
  TEMPLATE_OPTIONS,
} from '../../data/constants';
import type { ResumeCustomization, ResumeSectionKey } from '../../types/resume';
import { SectionHeader } from '../common/FormPrimitives';

interface CustomizationSectionProps {
  customization: ResumeCustomization;
  onChange: (updated: ResumeCustomization) => void;
}

export const CustomizationSection: React.FC<CustomizationSectionProps> = ({
  customization,
  onChange,
}) => {
  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= customization.sectionOrder.length) return;
    const nextOrder = [...customization.sectionOrder];
    const [removed] = nextOrder.splice(index, 1);
    nextOrder.splice(target, 0, removed);
    onChange({ ...customization, sectionOrder: nextOrder });
  };

  const toggleSection = (key: ResumeSectionKey) => {
    const current = customization.visibleSections[key] !== false;
    onChange({
      ...customization,
      visibleSections: {
        ...customization.visibleSections,
        [key]: !current,
      },
    });
  };

  const resetOrder = () => {
    onChange({
      ...customization,
      sectionOrder: [...DEFAULT_SECTION_ORDER],
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Resume Customization"
        description="Customize template layout, typography, accent color, and section order. All changes apply to both live preview and downloaded PDF."
      />

      {/* Template Selector */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          1. Choose Resume Template
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TEMPLATE_OPTIONS.map((tpl) => {
            const active = customization.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ ...customization, template: tpl.id })}
                className={`relative rounded-xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {active && (
                  <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                {/* Mini layout wireframe preview */}
                <div className="mb-2.5 h-12 rounded-md border border-slate-200 bg-white p-1.5 flex flex-col justify-between">
                  {tpl.id === 'classic' && (
                    <>
                      <div className="mx-auto h-1.5 w-12 rounded bg-slate-700" />
                      <div className="h-0.5 w-full bg-slate-300" />
                      <div className="space-y-1">
                        <div className="h-1 w-full rounded bg-slate-200" />
                        <div className="h-1 w-3/4 rounded bg-slate-200" />
                      </div>
                    </>
                  )}
                  {tpl.id === 'modern' && (
                    <>
                      <div className="flex items-center gap-1.5">
                        <div className="h-4 w-1 rounded bg-indigo-600" />
                        <div className="space-y-1 flex-1">
                          <div className="h-1.5 w-10 rounded bg-slate-800" />
                          <div className="h-1 w-14 rounded bg-slate-300" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="h-1 w-full rounded bg-slate-200" />
                        <div className="h-1 w-4/5 rounded bg-slate-200" />
                      </div>
                    </>
                  )}
                  {tpl.id === 'executive' && (
                    <>
                      <div className="rounded-xs bg-indigo-50 border-t-2 border-indigo-600 p-1">
                        <div className="h-1.5 w-10 rounded bg-indigo-800" />
                      </div>
                      <div className="space-y-1">
                        <div className="h-1 w-full rounded bg-slate-200" />
                        <div className="h-1 w-2/3 rounded bg-slate-200" />
                      </div>
                    </>
                  )}
                </div>
                <div className="text-xs font-bold text-slate-900">{tpl.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{tpl.tagline}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Theme */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-slate-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            2. Accent Color Theme
          </h3>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_THEMES.map((theme) => {
            const active = customization.colorThemeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChange({ ...customization, colorThemeId: theme.id })}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/50 text-slate-900 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: theme.primary }}
                />
                {theme.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography: Font Style & Size */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-slate-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              3. Font Style
            </h3>
          </div>
          <div className="space-y-2">
            {FONT_STYLE_OPTIONS.map((font) => {
              const active = customization.fontStyle === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onChange({ ...customization, fontStyle: font.id })}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{font.label}</div>
                  <div className="text-[11px] text-slate-500">{font.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            4. Font Size
          </h3>
          <div className="space-y-2">
            {FONT_SIZE_OPTIONS.map((sz) => {
              const active = customization.fontSize === sz.id;
              return (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => onChange({ ...customization, fontSize: sz.id })}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer flex items-center justify-between ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900">{sz.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section Ordering & Visibility */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            5. Section Order &amp; Visibility
          </h3>
          <button
            type="button"
            onClick={resetOrder}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Order
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Reorder sections or toggle visibility. Empty sections are always omitted automatically.
        </p>

        <div className="space-y-1.5">
          {customization.sectionOrder.map((secKey, idx) => {
            const visible = customization.visibleSections[secKey] !== false;
            return (
              <div
                key={secKey}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
              >
                <span
                  className={`text-xs font-semibold ${
                    visible ? 'text-slate-800' : 'text-slate-400 line-through'
                  }`}
                >
                  {SECTION_LABELS[secKey]}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(secKey)}
                    title={visible ? 'Hide section' : 'Show section'}
                    className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                      visible
                        ? 'text-slate-600 hover:bg-slate-100'
                        : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                    }`}
                  >
                    {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === customization.sectionOrder.length - 1}
                    title="Move down"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
