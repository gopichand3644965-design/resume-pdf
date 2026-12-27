import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { POPULAR_PLATFORMS } from '../../data/constants';
import type { SocialLinkItem } from '../../types/resume';
import { createId, normalizeUrl, validateUrl } from '../../utils/validation';
import { InputField, SectionHeader } from '../common/FormPrimitives';

interface SocialLinksSectionProps {
  links: SocialLinkItem[];
  onChange: (updated: SocialLinkItem[]) => void;
}

export const SocialLinksSection: React.FC<SocialLinksSectionProps> = ({ links, onChange }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SocialLinkItem | null>(null);

  const startAdd = (presetPlatform = '') => {
    const newItem: SocialLinkItem = {
      id: createId('soc'),
      platform: presetPlatform,
      displayTitle: '',
      url: '',
    };
    setDraft(newItem);
    setEditingId(newItem.id);
  };

  const startEdit = (item: SocialLinkItem) => {
    setDraft({ ...item });
    setEditingId(item.id);
  };

  const cancelEdit = () => {
    setDraft(null);
    setEditingId(null);
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!draft.platform.trim() && !draft.displayTitle.trim() && !draft.url.trim()) {
      cancelEdit();
      return;
    }
    const urlCheck = validateUrl(draft.url);
    if (!urlCheck.valid) return;

    const exists = links.some((l) => l.id === draft.id);
    if (exists) {
      onChange(links.map((l) => (l.id === draft.id ? draft : l)));
    } else {
      onChange([...links, draft]);
    }
    cancelEdit();
  };

  const deleteItem = (id: string) => {
    onChange(links.filter((l) => l.id !== id));
    if (editingId === id) cancelEdit();
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= links.length) return;
    const copy = [...links];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const renderForm = () => {
    if (!draft) return null;
    const urlCheck = validateUrl(draft.url);

    return (
      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4 space-y-4">
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            Quick Platform Suggestions (or type any custom platform below)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDraft({ ...draft, platform: p })}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  draft.platform.toLowerCase() === p.toLowerCase()
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            label="Platform Name"
            placeholder="e.g., GitHub, LinkedIn, Kaggle, Portfolio"
            value={draft.platform}
            onChange={(e) => setDraft({ ...draft, platform: e.target.value })}
          />
          <InputField
            label="Custom Display Title"
            placeholder="e.g., github.com/aarav or My Portfolio"
            value={draft.displayTitle}
            onChange={(e) => setDraft({ ...draft, displayTitle: e.target.value })}
            hint="Text shown in preview and PDF"
          />
        </div>

        <InputField
          label="Profile URL"
          type="url"
          placeholder="https://github.com/username"
          value={draft.url}
          onChange={(e) => setDraft({ ...draft, url: e.target.value })}
          error={urlCheck.valid ? undefined : urlCheck.message}
          hint="Becomes a clickable hyperlink in both live preview and PDF."
        />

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
            Save Link
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Social Media & Professional Links"
        description="Add GitHub, LinkedIn, LeetCode, GeeksforGeeks, personal website, or any custom platform."
        action={
          <button
            type="button"
            onClick={() => startAdd()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Link
          </button>
        }
      />

      {draft && !links.some((l) => l.id === draft.id) && renderForm()}

      {links.length === 0 && !draft ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No social links added yet. Click &ldquo;Add Link&rdquo; to showcase your GitHub, LinkedIn, or coding profiles.
        </div>
      ) : (
        <div className="space-y-2.5">
          {links.map((link, idx) =>
            editingId === link.id && draft ? (
              <React.Fragment key={link.id}>{renderForm()}</React.Fragment>
            ) : (
              <div
                key={link.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-slate-300 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {link.platform || 'Link'}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {link.displayTitle || link.url}
                    </span>
                  </div>
                  {link.url && (
                    <a
                      href={normalizeUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline truncate max-w-full"
                    >
                      {link.url}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === links.length - 1}
                    title="Move down"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(link)}
                    title="Edit"
                    className="rounded-md p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(link.id)}
                    title="Delete"
                    className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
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
  );
};
