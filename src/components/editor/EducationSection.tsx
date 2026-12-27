import React, { useState } from 'react';
import { ArrowDown, ArrowUp, GraduationCap, Pencil, Plus, Trash2, Check, X } from 'lucide-react';
import type { EducationItem, EducationLevel } from '../../types/resume';
import { createId } from '../../utils/validation';
import {
  formatEducationHeading,
  formatEducationSubline,
  formatEducationTimeline,
} from '../../utils/resumeHelpers';
import { InputField, SectionHeader } from '../common/FormPrimitives';

interface EducationSectionProps {
  education: EducationItem[];
  onChange: (updated: EducationItem[]) => void;
}

const LEVEL_BADGE: Record<EducationLevel, string> = {
  graduation: 'Graduation / UG',
  class12: 'Class 12th / Diploma',
  class10: 'Class 10th',
};

function createBlankEducation(level: EducationLevel): EducationItem {
  return {
    id: createId('edu'),
    level,
    institution: '',
    boardOrUniversity: '',
    stream: level === 'class12' ? '' : undefined,
    degree: level === 'graduation' ? '' : undefined,
    specialization: level === 'graduation' ? '' : undefined,
    currentSemesterOrYear: level === 'graduation' ? '' : undefined,
    startYear: level === 'graduation' ? '' : undefined,
    expectedGraduationYear: level === 'graduation' ? '' : undefined,
    isPursuing: level === 'graduation' ? true : undefined,
    passingYear: level !== 'graduation' ? '' : undefined,
    score: '',
  };
}

export const EducationSection: React.FC<EducationSectionProps> = ({ education, onChange }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EducationItem | null>(null);

  const startAdd = (level: EducationLevel) => {
    const newItem = createBlankEducation(level);
    setDraft(newItem);
    setEditingId(newItem.id);
  };

  const startEdit = (item: EducationItem) => {
    setDraft({ ...item });
    setEditingId(item.id);
  };

  const cancelEdit = () => {
    setDraft(null);
    setEditingId(null);
  };

  const saveDraft = () => {
    if (!draft) return;
    const exists = education.some((e) => e.id === draft.id);
    if (exists) {
      onChange(education.map((e) => (e.id === draft.id ? draft : e)));
    } else {
      onChange([draft, ...education]);
    }
    setDraft(null);
    setEditingId(null);
  };

  const deleteItem = (id: string) => {
    onChange(education.filter((e) => e.id !== id));
    if (editingId === id) cancelEdit();
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= education.length) return;
    const copy = [...education];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const renderDraftForm = () => {
    if (!draft) return null;
    const update = <K extends keyof EducationItem>(k: K, v: EducationItem[K]) =>
      setDraft({ ...draft, [k]: v });

    return (
      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
            <GraduationCap className="w-3.5 h-3.5" />
            {LEVEL_BADGE[draft.level]}
          </span>
          <div className="flex items-center gap-1">
            {(['graduation', 'class12', 'class10'] as EducationLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDraft({ ...draft, level: lvl })}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  draft.level === lvl
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {LEVEL_BADGE[lvl]}
              </button>
            ))}
          </div>
        </div>

        {draft.level === 'graduation' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="College / University Name"
              placeholder="e.g., NIT Karnataka"
              value={draft.institution}
              onChange={(e) => update('institution', e.target.value)}
            />
            <InputField
              label="University / Affiliation (optional)"
              placeholder="e.g., Autonomous / VTU / AKTU"
              value={draft.boardOrUniversity}
              onChange={(e) => update('boardOrUniversity', e.target.value)}
            />
            <InputField
              label="Degree"
              placeholder="e.g., B.Tech, BCA, B.Sc, B.E."
              value={draft.degree ?? ''}
              onChange={(e) => update('degree', e.target.value)}
            />
            <InputField
              label="Specialization / Branch"
              placeholder="e.g., Computer Science & Engineering"
              value={draft.specialization ?? ''}
              onChange={(e) => update('specialization', e.target.value)}
            />
            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <input
                id="edu-pursuing"
                type="checkbox"
                checked={draft.isPursuing !== false}
                onChange={(e) => update('isPursuing', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="edu-pursuing" className="text-xs font-medium text-slate-700 cursor-pointer">
                Currently pursuing this undergraduate degree
              </label>
            </div>
            {draft.isPursuing !== false && (
              <InputField
                label="Current Semester / Year"
                placeholder="e.g., 6th Semester (3rd Year)"
                value={draft.currentSemesterOrYear ?? ''}
                onChange={(e) => update('currentSemesterOrYear', e.target.value)}
              />
            )}
            <InputField
              label="Start Year"
              placeholder="e.g., 2023"
              value={draft.startYear ?? ''}
              onChange={(e) => update('startYear', e.target.value)}
            />
            <InputField
              label={draft.isPursuing !== false ? 'Expected Graduation Year' : 'Graduation Year'}
              placeholder="e.g., 2027"
              value={draft.expectedGraduationYear ?? ''}
              onChange={(e) => update('expectedGraduationYear', e.target.value)}
            />
            <InputField
              label="Current CGPA / Percentage (optional)"
              placeholder="e.g., 8.84 CGPA or 85%"
              value={draft.score}
              onChange={(e) => update('score', e.target.value)}
            />
          </div>
        )}

        {draft.level === 'class12' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="School / College Name"
              placeholder="e.g., Delhi Public School"
              value={draft.institution}
              onChange={(e) => update('institution', e.target.value)}
            />
            <InputField
              label="Board"
              placeholder="e.g., CBSE, ICSE, State Board, MSBTE"
              value={draft.boardOrUniversity}
              onChange={(e) => update('boardOrUniversity', e.target.value)}
            />
            <InputField
              label="Stream"
              placeholder="e.g., Science (PCM), Commerce, Diploma in CSE"
              value={draft.stream ?? ''}
              onChange={(e) => update('stream', e.target.value)}
            />
            <InputField
              label="Passing Year"
              placeholder="e.g., 2023"
              value={draft.passingYear ?? ''}
              onChange={(e) => update('passingYear', e.target.value)}
            />
            <InputField
              label="Percentage / CGPA"
              placeholder="e.g., 94.6% or 9.4 CGPA"
              value={draft.score}
              onChange={(e) => update('score', e.target.value)}
            />
          </div>
        )}

        {draft.level === 'class10' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="School Name"
              placeholder="e.g., Delhi Public School"
              value={draft.institution}
              onChange={(e) => update('institution', e.target.value)}
            />
            <InputField
              label="Board"
              placeholder="e.g., CBSE, ICSE, State Board"
              value={draft.boardOrUniversity}
              onChange={(e) => update('boardOrUniversity', e.target.value)}
            />
            <InputField
              label="Passing Year"
              placeholder="e.g., 2021"
              value={draft.passingYear ?? ''}
              onChange={(e) => update('passingYear', e.target.value)}
            />
            <InputField
              label="Percentage / CGPA"
              placeholder="e.g., 96.2% or 10.0 CGPA"
              value={draft.score}
              onChange={(e) => update('score', e.target.value)}
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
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
            onClick={saveDraft}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Save Record
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Educational Qualifications"
        description="Add your ongoing undergraduate degree along with Class 12th / Diploma and Class 10th records."
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => startAdd('graduation')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Graduation
        </button>
        <button
          type="button"
          onClick={() => startAdd('class12')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Class 12th / Diploma
        </button>
        <button
          type="button"
          onClick={() => startAdd('class10')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Class 10th
        </button>
      </div>

      {draft && !education.some((e) => e.id === draft.id) && renderDraftForm()}

      {education.length === 0 && !draft ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No education records yet. Click one of the buttons above to add your degree or school details.
        </div>
      ) : (
        <div className="space-y-3">
          {education.map((edu, index) =>
            editingId === edu.id && draft ? (
              <React.Fragment key={edu.id}>{renderDraftForm()}</React.Fragment>
            ) : (
              <div
                key={edu.id}
                className="group rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                      {LEVEL_BADGE[edu.level]}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {formatEducationHeading(edu)}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {formatEducationSubline(edu) || 'Institution not specified'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                      {formatEducationTimeline(edu) && <span>{formatEducationTimeline(edu)}</span>}
                      {edu.score && <span className="font-semibold text-slate-700">Score: {edu.score}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === education.length - 1}
                      title="Move down"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(edu)}
                      title="Edit"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(edu.id)}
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
