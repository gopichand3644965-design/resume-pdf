import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import { SUGGESTED_SKILL_CATEGORIES } from '../../data/constants';
import type { SkillGroup } from '../../types/resume';
import { createId } from '../../utils/validation';
import { SectionHeader } from '../common/FormPrimitives';

interface SkillsSectionProps {
  skills: SkillGroup[];
  onChange: (updated: SkillGroup[]) => void;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skills, onChange }) => {
  const [newCategory, setNewCategory] = useState('');
  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({});

  const addCategory = (categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed) return;
    const newGroup: SkillGroup = {
      id: createId('sk'),
      category: trimmed,
      skills: [],
    };
    onChange([...skills, newGroup]);
    setNewCategory('');
  };

  const updateCategoryName = (id: string, name: string) => {
    onChange(skills.map((g) => (g.id === id ? { ...g, category: name } : g)));
  };

  const deleteCategory = (id: string) => {
    onChange(skills.filter((g) => g.id !== id));
  };

  const moveCategory = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const addSkillsToGroup = (groupId: string) => {
    const raw = skillInputs[groupId] ?? '';
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    onChange(
      skills.map((group) => {
        if (group.id !== groupId) return group;
        const merged = [...group.skills];
        for (const p of parts) {
          if (!merged.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
            merged.push(p);
          }
        }
        return { ...group, skills: merged };
      })
    );
    setSkillInputs((prev) => ({ ...prev, [groupId]: '' }));
  };

  const removeSkillFromGroup = (groupId: string, skillIndex: number) => {
    onChange(
      skills.map((group) =>
        group.id === groupId
          ? { ...group, skills: group.skills.filter((_, i) => i !== skillIndex) }
          : group
      )
    );
  };

  const unusedSuggestions = SUGGESTED_SKILL_CATEGORIES.filter(
    (cat) => !skills.some((g) => g.category.toLowerCase() === cat.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Technical & Soft Skills"
        description="Group your skills into clear categories (Programming Languages, Frameworks, Databases, Soft Skills, etc.)."
      />

      {/* Add new category */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="New skill category (e.g., Programming Languages, Cloud Tools)"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCategory(newCategory);
              }
            }}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={() => addCategory(newCategory)}
            disabled={!newCategory.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Category
          </button>
        </div>

        {unusedSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 mr-1">Quick add:</span>
            {unusedSuggestions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => addCategory(cat)}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                + {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {skills.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No skill categories yet. Add a category above or click a quick-add suggestion.
        </div>
      ) : (
        <div className="space-y-3">
          {skills.map((group, idx) => (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={group.category}
                  onChange={(e) => updateCategoryName(group.id, e.target.value)}
                  aria-label="Category name"
                  className="flex-1 rounded-md border border-transparent bg-transparent px-1.5 py-1 text-sm font-bold text-slate-900 hover:border-slate-200 focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveCategory(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCategory(idx, 1)}
                    disabled={idx === skills.length - 1}
                    title="Move down"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(group.id)}
                    title="Delete category"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {group.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.map((skill, sIdx) => (
                    <span
                      key={`${skill}-${sIdx}`}
                      className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-800"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkillFromGroup(group.id, sIdx)}
                        className="text-indigo-400 hover:text-rose-600 cursor-pointer"
                        aria-label={`Remove ${skill}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add skills separated by commas (e.g., React, TypeScript, Next.js)"
                  value={skillInputs[group.id] ?? ''}
                  onChange={(e) =>
                    setSkillInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkillsToGroup(group.id);
                    }
                  }}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  type="button"
                  onClick={() => addSkillsToGroup(group.id)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
