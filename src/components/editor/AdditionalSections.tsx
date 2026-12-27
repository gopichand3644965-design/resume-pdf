import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { OPTIONAL_SECTION_CONFIGS, type OptionalSectionConfig } from '../../data/constants';
import type {
  ExperienceOrActivityItem,
  OptionalSectionKey,
  ResumeSectionKey,
} from '../../types/resume';
import { createId, validateUrl } from '../../utils/validation';
import { InputField, SectionHeader, TextAreaField } from '../common/FormPrimitives';

interface AdditionalSectionsProps {
  sections: Record<OptionalSectionKey, ExperienceOrActivityItem[]>;
  visibleSections: Record<ResumeSectionKey, boolean>;
  onChangeSection: (key: OptionalSectionKey, items: ExperienceOrActivityItem[]) => void;
  onToggleVisibility: (key: OptionalSectionKey, visible: boolean) => void;
}

export const AdditionalSections: React.FC<AdditionalSectionsProps> = ({
  sections,
  visibleSections,
  onChangeSection,
  onToggleVisibility,
}) => {
  const [expandedKey, setExpandedKey] = useState<OptionalSectionKey>('internships');
  const [editingItem, setEditingItem] = useState<{
    key: OptionalSectionKey;
    item: ExperienceOrActivityItem;
  } | null>(null);

  const startAdd = (config: OptionalSectionConfig) => {
    setExpandedKey(config.key);
    const blank: ExperienceOrActivityItem = {
      id: createId(config.key.slice(0, 4)),
      title: '',
      subtitle: '',
      date: '',
      location: '',
      url: '',
      description: '',
    };
    setEditingItem({ key: config.key, item: blank });
  };

  const startEdit = (key: OptionalSectionKey, item: ExperienceOrActivityItem) => {
    setEditingItem({ key, item: { ...item } });
  };

  const cancelEdit = () => setEditingItem(null);

  const saveDraft = () => {
    if (!editingItem) return;
    const { key, item } = editingItem;
    if (item.url && !validateUrl(item.url).valid) return;

    const current = sections[key] ?? [];
    const exists = current.some((i) => i.id === item.id);
    if (exists) {
      onChangeSection(
        key,
        current.map((i) => (i.id === item.id ? item : i))
      );
    } else {
      onChangeSection(key, [item, ...current]);
    }
    setEditingItem(null);
  };

  const deleteItem = (key: OptionalSectionKey, id: string) => {
    onChangeSection(
      key,
      (sections[key] ?? []).filter((i) => i.id !== id)
    );
    if (editingItem?.item.id === id) setEditingItem(null);
  };

  const moveItem = (key: OptionalSectionKey, idx: number, dir: -1 | 1) => {
    const list = [...(sections[key] ?? [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [removed] = list.splice(idx, 1);
    list.splice(target, 0, removed);
    onChangeSection(key, list);
  };

  const renderForm = (config: OptionalSectionConfig) => {
    if (!editingItem || editingItem.key !== config.key) return null;
    const draft = editingItem.item;
    const update = <K extends keyof ExperienceOrActivityItem>(
      field: K,
      val: ExperienceOrActivityItem[K]
    ) => setEditingItem({ key: config.key, item: { ...draft, [field]: val } });

    const urlCheck = validateUrl(draft.url ?? '');

    return (
      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            label={config.titleLabel}
            placeholder={config.titlePlaceholder}
            value={draft.title}
            onChange={(e) => update('title', e.target.value)}
          />
          <InputField
            label={config.subtitleLabel}
            placeholder={config.subtitlePlaceholder}
            value={draft.subtitle ?? ''}
            onChange={(e) => update('subtitle', e.target.value)}
          />
          {config.dateLabel && (
            <InputField
              label={config.dateLabel}
              placeholder={config.datePlaceholder}
              value={draft.date ?? ''}
              onChange={(e) => update('date', e.target.value)}
            />
          )}
          {config.locationLabel && (
            <InputField
              label={config.locationLabel}
              placeholder="e.g., Remote / Bengaluru"
              value={draft.location ?? ''}
              onChange={(e) => update('location', e.target.value)}
            />
          )}
          {config.urlLabel && (
            <div className="sm:col-span-2">
              <InputField
                label={config.urlLabel}
                type="url"
                placeholder="https://..."
                value={draft.url ?? ''}
                onChange={(e) => update('url', e.target.value)}
                error={urlCheck.valid ? undefined : urlCheck.message}
              />
            </div>
          )}
        </div>

        {config.descriptionLabel && (
          <TextAreaField
            label={config.descriptionLabel}
            rows={3}
            placeholder={config.descriptionPlaceholder}
            value={draft.description ?? ''}
            onChange={(e) => update('description', e.target.value)}
          />
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={cancelEdit}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Cancel
          </button>
          <button
            type="button"
            disabled={!urlCheck.valid}
            onClick={saveDraft}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Save {config.singularLabel}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Additional Resume Sections"
        description="Optional sections remain automatically hidden from your preview and PDF unless you add entries."
      />

      <div className="space-y-2.5">
        {OPTIONAL_SECTION_CONFIGS.map((config) => {
          const items = sections[config.key] ?? [];
          const isExpanded = expandedKey === config.key;
          const isVisible = visibleSections[config.key] !== false;
          const isAddingHere =
            editingItem?.key === config.key && !items.some((i) => i.id === editingItem.item.id);

          return (
            <div
              key={config.key}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-colors"
            >
              <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50/70">
                <button
                  type="button"
                  onClick={() => setExpandedKey(isExpanded ? ('' as OptionalSectionKey) : config.key)}
                  className="flex flex-1 items-center gap-2 text-left cursor-pointer min-w-0"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">{config.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          items.length > 0
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-slate-200/70 text-slate-600'
                        }`}
                      >
                        {items.length}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleVisibility(config.key, !isVisible)}
                    title={isVisible ? 'Visible in resume' : 'Hidden from resume'}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isVisible
                        ? 'text-slate-600 hover:bg-slate-200/60'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{isVisible ? 'Shown' : 'Hidden'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startAdd(config)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 space-y-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500">{config.description}</p>

                  {isAddingHere && renderForm(config)}

                  {items.length === 0 && !isAddingHere ? (
                    <div className="rounded-lg border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400">
                      No {config.label.toLowerCase()} added yet. This section stays hidden until you add an item.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {items.map((item, idx) =>
                        editingItem?.key === config.key && editingItem.item.id === item.id ? (
                          <React.Fragment key={item.id}>{renderForm(config)}</React.Fragment>
                        ) : (
                          <div
                            key={item.id}
                            className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/40 p-3"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-900">
                                {item.title || 'Untitled'}
                              </div>
                              {(item.subtitle || item.date || item.location) && (
                                <div className="text-xs text-slate-500 mt-0.5">
                                  {[item.subtitle, item.date, item.location].filter(Boolean).join(' • ')}
                                </div>
                              )}
                              {item.description && (
                                <p className="text-xs text-slate-600 mt-1 line-clamp-2 whitespace-pre-line">
                                  {item.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => moveItem(config.key, idx, -1)}
                                disabled={idx === 0}
                                className="rounded-md p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItem(config.key, idx, 1)}
                                disabled={idx === items.length - 1}
                                className="rounded-md p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEdit(config.key, item)}
                                className="rounded-md p-1 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteItem(config.key, item.id)}
                                className="rounded-md p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
