import React from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import type { PersonalInfo } from '../../types/resume';
import { validateEmail, validatePhone, validateUrl } from '../../utils/validation';
import { InputField, SectionHeader, TextAreaField } from '../common/FormPrimitives';

interface PersonalSectionProps {
  personal: PersonalInfo;
  showProfileImageInPreview: boolean;
  onChange: (updated: PersonalInfo) => void;
  onToggleProfileImage: (show: boolean) => void;
}

export const PersonalSection: React.FC<PersonalSectionProps> = ({
  personal,
  showProfileImageInPreview,
  onChange,
  onToggleProfileImage,
}) => {
  const emailCheck = validateEmail(personal.email);
  const phoneCheck = validatePhone(personal.phone);
  const imageUrlCheck =
    personal.profileImageUrl.startsWith('data:image/') || !personal.profileImageUrl.trim()
      ? { valid: true }
      : validateUrl(personal.profileImageUrl);

  const updateField = <K extends keyof PersonalInfo>(field: K, value: PersonalInfo[K]) => {
    onChange({ ...personal, [field]: value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('profileImageUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Personal Information"
        description="Your identity, contact details, and career objective shown at the top of your resume."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="Full Name"
          placeholder="e.g., Aarav Sharma"
          value={personal.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
        />
        <InputField
          label="Professional Title"
          placeholder="e.g., B.Tech CSE Student | Web Developer"
          value={personal.professionalTitle}
          onChange={(e) => updateField('professionalTitle', e.target.value)}
        />
        <InputField
          label="Email Address"
          type="email"
          placeholder="e.g., aarav.sharma@example.com"
          value={personal.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={emailCheck.valid ? undefined : emailCheck.message}
          hint={emailCheck.valid ? 'Included as a clickable mailto link in PDF' : undefined}
        />
        <InputField
          label="Mobile Number"
          type="tel"
          placeholder="e.g., +91 98765 43210"
          value={personal.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          error={phoneCheck.valid ? undefined : phoneCheck.message}
        />
        <InputField
          label="City"
          placeholder="e.g., Bengaluru"
          value={personal.city}
          onChange={(e) => updateField('city', e.target.value)}
        />
        <InputField
          label="State"
          placeholder="e.g., Karnataka"
          value={personal.state}
          onChange={(e) => updateField('state', e.target.value)}
        />
      </div>

      <TextAreaField
        label="Short Professional Summary / Career Objective"
        rows={4}
        placeholder="Briefly highlight your degree, core technical strengths, projects, and the kind of internship or fresher role you are targeting..."
        value={personal.summary}
        onChange={(e) => updateField('summary', e.target.value)}
        hint="Keep it concise (2–4 sentences) for the strongest ATS and recruiter impression."
      />

      {/* Profile Image — Strictly Web Preview Only */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-indigo-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Profile Image (Website Preview Only)</h3>
              <p className="text-[11px] text-slate-500">
                Displayed in the live web portfolio view only. Automatically excluded from downloaded ATS PDFs.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showProfileImageInPreview}
              onChange={(e) => onToggleProfileImage(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Show in Web Preview
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {personal.profileImageUrl && (
            <img
              src={personal.profileImageUrl}
              alt="Profile preview"
              className="w-12 h-12 rounded-full object-cover border border-slate-300 bg-white"
            />
          )}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            Upload Photo
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
          {personal.profileImageUrl && (
            <button
              type="button"
              onClick={() => updateField('profileImageUrl', '')}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
        </div>

        <InputField
          label="Or Paste Image URL"
          placeholder="https://example.com/photo.jpg"
          value={personal.profileImageUrl.startsWith('data:') ? '' : personal.profileImageUrl}
          onChange={(e) => updateField('profileImageUrl', e.target.value)}
          error={imageUrlCheck.valid ? undefined : imageUrlCheck.message}
        />
      </div>
    </div>
  );
};
