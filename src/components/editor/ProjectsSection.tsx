import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, ExternalLink, FolderGit2, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ProjectItem } from '../../types/resume';
import { createId, normalizeUrl, validateUrl } from '../../utils/validation';
import { formatProjectTimeline } from '../../utils/resumeHelpers';
import { InputField, SectionHeader, TextAreaField } from '../common/FormPrimitives';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onChange: (updated: ProjectItem[]) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ projects, onChange }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectItem | null>(null);
  const [techInput, setTechInput] = useState('');

  const startAdd = () => {
    const newItem: ProjectItem = {
      id: createId('proj'),
      name: '',
      description: '',
      technologies: [],
      startDate: '',
      completionDate: '',
      liveUrl: '',
      githubUrl: '',
    };
    setDraft(newItem);
    setTechInput('');
    setEditingId(newItem.id);
  };

  const startEdit = (item: ProjectItem) => {
    setDraft({ ...item, technologies: [...item.technologies] });
    setTechInput('');
    setEditingId(item.id);
  };

  const cancelEdit = () => {
    setDraft(null);
    setTechInput('');
    setEditingId(null);
  };

  const addTechTag = () => {
    if (!draft) return;
    const rawParts = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (rawParts.length === 0) return;

    const merged = [...draft.technologies];
    for (const part of rawParts) {
      if (!merged.some((t) => t.toLowerCase() === part.toLowerCase())) {
        merged.push(part);
      }
    }
    setDraft({ ...draft, technologies: merged });
    setTechInput('');
  };

  const removeTechTag = (idx: number) => {
    if (!draft) return;
    setDraft({
      ...draft,
      technologies: draft.technologies.filter((_, i) => i !== idx),
    });
  };

  const saveDraft = () => {
    if (!draft) return;
    const liveCheck = validateUrl(draft.liveUrl ?? '');
    const gitCheck = validateUrl(draft.githubUrl ?? '');
    if (!liveCheck.valid || !gitCheck.valid) return;

    // Include any uncommitted text in techInput
    let finalTechnologies = [...draft.technologies];
    if (techInput.trim()) {
      for (const part of techInput.split(',').map((s) => s.trim()).filter(Boolean)) {
        if (!finalTechnologies.some((t) => t.toLowerCase() === part.toLowerCase())) {
          finalTechnologies.push(part);
        }
      }
    }

    const finalDraft: ProjectItem = { ...draft, technologies: finalTechnologies };
    const exists = projects.some((p) => p.id === finalDraft.id);
    if (exists) {
      onChange(projects.map((p) => (p.id === finalDraft.id ? finalDraft : p)));
    } else {
      onChange([finalDraft, ...projects]);
    }
    cancelEdit();
  };

  const deleteItem = (id: string) => {
    onChange(projects.filter((p) => p.id !== id));
    if (editingId === id) cancelEdit();
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const renderForm = () => {
    if (!draft) return null;
    const liveCheck = validateUrl(draft.liveUrl ?? '');
    const gitCheck = validateUrl(draft.githubUrl ?? '');

    return (
      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4 space-y-4">
        <InputField
          label="Project Name"
          placeholder="e.g., CampusConnect — Student Collaboration Portal"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />

        <TextAreaField
          label="Short Project Description"
          rows={4}
          placeholder="Describe what you built, the problem solved, architecture, and measurable outcomes. Use separate lines for bullet points in the resume."
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          hint="Each new line renders as a clean bullet point in the resume preview & PDF."
        />

        {/* Technologies */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Technologies / Tools Used
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Type tech (e.g., React, Node.js, MongoDB) and press Enter or Add"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTechTag();
                }
              }}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={addTechTag}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Add
            </button>
          </div>
          {draft.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {draft.technologies.map((tech, idx) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800"
                >
                  {tech}
                  <button
                    type="button"
                    onClick={() => removeTechTag(idx)}
                    className="hover:text-rose-600 cursor-pointer"
                    aria-label={`Remove ${tech}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            label="Start Date (optional)"
            placeholder="e.g., Aug 2025"
            value={draft.startDate ?? ''}
            onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
          />
          <InputField
            label="Completion Date (optional)"
            placeholder="e.g., Nov 2025 or Present"
            value={draft.completionDate ?? ''}
            onChange={(e) => setDraft({ ...draft, completionDate: e.target.value })}
          />
          <InputField
            label="Live Project URL (optional)"
            type="url"
            placeholder="https://myproject.vercel.app"
            value={draft.liveUrl ?? ''}
            onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
            error={liveCheck.valid ? undefined : liveCheck.message}
          />
          <InputField
            label="GitHub Repository URL (optional)"
            type="url"
            placeholder="https://github.com/username/repo"
            value={draft.githubUrl ?? ''}
            onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
            error={gitCheck.valid ? undefined : gitCheck.message}
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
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
            disabled={!liveCheck.valid || !gitCheck.valid}
            onClick={saveDraft}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Save Project
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Academic & Personal Projects"
        description="Highlight projects with tech stack, descriptions, and optional GitHub or live demo links."
        action={
          <button
            type="button"
            onClick={startAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        }
      />

      {draft && !projects.some((p) => p.id === draft.id) && renderForm()}

      {projects.length === 0 && !draft ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          <FolderGit2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
          No projects added yet. Add course projects, hackathon builds, or personal apps!
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((proj, idx) =>
            editingId === proj.id && draft ? (
              <React.Fragment key={proj.id}>{renderForm()}</React.Fragment>
            ) : (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {proj.name || 'Untitled Project'}
                      </h3>
                      {formatProjectTimeline(proj) && (
                        <span className="text-xs text-slate-500">{formatProjectTimeline(proj)}</span>
                      )}
                    </div>
                    {proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {proj.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                    {proj.description && (
                      <p className="text-xs text-slate-600 mt-2 line-clamp-3 whitespace-pre-line">
                        {proj.description}
                      </p>
                    )}
                    {(proj.liveUrl || proj.githubUrl) && (
                      <div className="flex flex-wrap gap-3 mt-2 text-xs">
                        {proj.liveUrl && (
                          <a
                            href={normalizeUrl(proj.liveUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                          >
                            Live URL
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {proj.githubUrl && (
                          <a
                            href={normalizeUrl(proj.githubUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                          >
                            GitHub Repo
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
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
                      disabled={idx === projects.length - 1}
                      title="Move down"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(proj)}
                      title="Edit"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(proj.id)}
                      title="Delete"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};
