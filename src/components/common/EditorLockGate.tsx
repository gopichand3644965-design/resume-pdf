import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { verifyEditCode } from '../../utils/accessLock';

interface EditorLockGateProps {
  onUnlock: () => void;
  compact?: boolean;
  onCancel?: () => void;
}

export const EditorLockGate: React.FC<EditorLockGateProps> = ({
  onUnlock,
  compact = false,
  onCancel,
}) => {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyEditCode(code)) {
      setError('');
      setCode('');
      onUnlock();
    } else {
      setError('Invalid access code. Changes remain locked.');
    }
  };

  return (
    <div className={compact ? 'w-full' : 'flex h-full items-center justify-center p-6'}>
      <div
        className={`w-full ${
          compact ? '' : 'max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Editor Locked</h2>
            <p className="text-xs text-slate-500">
              Submit the access code to edit, add, delete, or customize resume content.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label htmlFor="editor-access-code" className="block text-xs font-semibold text-slate-700">
              Access Code
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="editor-access-code"
                type={showCode ? 'text' : 'password'}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter access code to unlock"
                autoComplete="off"
                className={`w-full rounded-lg border pl-9 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  error
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                aria-label={showCode ? 'Hide access code' : 'Show access code'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p className="flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Unlock Editor
            </button>
          </div>
        </form>

        {!compact && (
          <p className="mt-4 rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2 text-[11px] text-slate-500 leading-relaxed">
            While locked, you can still view the live resume preview and click{' '}
            <strong className="text-slate-700">Download PDF</strong>, but no changes can be saved or modified.
          </p>
        )}
      </div>
    </div>
  );
};
