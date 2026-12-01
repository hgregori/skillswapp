'use client';

import { useState } from 'react';
import { updateStudentPreferences, type StudentProfile } from '@/app/actions/auth';
// Add to imports in app/dashboard/PreferencesForm.tsx:
import { updateProfileSchema, hasAtLeast18MonthsInCourse } from '@/lib/validations/auth';

const AVAILABLE_TOPICS = [
  'HTML & CSS',
  'JavaScript',
  'TypeScript',
  'React',
  'Next.js',
  'Tailwind CSS',
  'Node.js',
  'SQL & Databases',
  'Git & GitHub',
  'Python',
  'UI/UX Design',
  'Algorithms & Logic',
];

export default function PreferencesForm({ profile }: { profile: StudentProfile }) {
  const [name, setName] = useState(profile.name);
  const [studentLevel, setStudentLevel] = useState<'freshman' | 'mentor'>(
    profile.student_level ?? 'freshman'
  );
  const [course, setCourse] = useState(profile.course ?? '');
  const [expectedGraduation, setExpectedGraduation] = useState(
    profile.expected_graduation ?? ''
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(profile.skills ?? []);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile.interests ?? []
  );
  const [customSkill, setCustomSkill] = useState('');
  const [customInterest, setCustomInterest] = useState('');

  const [statusMessage, setStatusMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isError, setIsError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const canBeMentor = hasAtLeast18MonthsInCourse(profile.course_start_date ?? '');

  function toggleTag(item: string, list: string[], setList: (next: string[]) => void) {
    if (list.includes(item)) {
      setList(list.filter((tag) => tag !== item));
    } else {
      setList([...list, item]);
    }
  }

  function addCustomTag(
    raw: string,
    setRaw: (val: string) => void,
    list: string[],
    setList: (next: string[]) => void
  ) {
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (!list.some((tag) => tag.toLowerCase() === cleaned.toLowerCase())) {
      setList([...list, cleaned]);
    }
    setRaw('');
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMessage('');
    setFieldErrors({});
    setIsError(false);

    const payload = {
      name,
      studentLevel,
      course,
      expectedGraduation,
      skills: selectedSkills,
      interests: selectedInterests,
    };

    const clientCheck = updateProfileSchema.safeParse(payload);
    if (!clientCheck.success) {
      const flattened = clientCheck.error.flatten();
      setFieldErrors(flattened.fieldErrors);
      setIsError(true);
      setStatusMessage(
        Object.values(flattened.fieldErrors).flat()[0] ?? 'Please fill in all required fields.'
      );
      return;
    }

    setIsSaving(true);
    const result = await updateStudentPreferences(payload);
    setIsSaving(false);

    if (!result.success) {
      setIsError(true);
      setStatusMessage(result.error);
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      return;
    }

    setIsError(false);
    setStatusMessage('Preferences saved successfully!');
  }

  const skillOptions = Array.from(new Set([...AVAILABLE_TOPICS, ...selectedSkills]));
  const interestOptions = Array.from(new Set([...AVAILABLE_TOPICS, ...selectedInterests]));

  return (
    <form
      onSubmit={handleSave}
      noValidate
      className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
    >
      {/* Name & Mentorship Role */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-neutral-800 mb-1.5">
            Display Name
          </label>
          <input
            id="name"
            type="text"
            disabled={isSaving}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <span className="block text-sm font-medium text-neutral-800 mb-1.5">
            Mentorship Role
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setStudentLevel('freshman')}
              className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition cursor-pointer ${
                studentLevel === 'freshman'
                  ? 'border-[#FFC72C] bg-[#FFC72C]/20 text-neutral-900 font-semibold'
                  : 'border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              Freshman
            </button>

            <button
              type="button"
              disabled={isSaving || !canBeMentor}
              onClick={() => setStudentLevel('mentor')}
              className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition ${
                !canBeMentor
                  ? 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                  : studentLevel === 'mentor'
                  ? 'border-[#FFC72C] bg-[#FFC72C]/20 text-neutral-900 font-semibold cursor-pointer'
                  : 'border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 cursor-pointer'
              }`}>
              Senior Mentor
            </button>
          </div>
        </div>
      </div>

      {/* Course & Expected Graduation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="course" className="block text-sm font-medium text-neutral-800 mb-1.5">
            Course / Degree Program
          </label>
          <input
            id="course"
            type="text"
            disabled={isSaving}
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
          />
          {fieldErrors.course && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.course[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="expectedGraduation"
            className="block text-sm font-medium text-neutral-800 mb-1.5"
          >
            Expected Graduation
          </label>
          <input
            id="expectedGraduation"
            type="date"
            disabled={isSaving}
            value={expectedGraduation}
            onChange={(e) => setExpectedGraduation(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
          />
          {fieldErrors.expectedGraduation && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.expectedGraduation[0]}</p>
          )}
        </div>
      </div>

      {/* Skills Picker */}
      <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-800">
            Skills I Can Teach / Help With
          </span>
          <span className="text-xs font-semibold text-neutral-600">
            {selectedSkills.length} selected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {skillOptions.map((skill) => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                disabled={isSaving}
                onClick={() => toggleTag(skill, selectedSkills, setSelectedSkills)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  active
                    ? 'bg-[#FFC72C] border-[#E5B020] text-neutral-900 font-semibold'
                    : 'bg-white border-neutral-300 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {active ? `✓ ${skill}` : `+ ${skill}`}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-1">
          <input
            type="text"
            disabled={isSaving}
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomTag(customSkill, setCustomSkill, selectedSkills, setSelectedSkills);
              }
            }}
            placeholder="Add a custom skill..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
          />
          <button
            type="button"
            disabled={isSaving}
            onClick={() =>
              addCustomTag(customSkill, setCustomSkill, selectedSkills, setSelectedSkills)
            }
            className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-800 cursor-pointer"
          >
            Add
          </button>
        </div>

        {fieldErrors.skills && (
          <p className="text-xs text-red-600">{fieldErrors.skills[0]}</p>
        )}
      </div>

      {/* Interests Picker */}
      <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-800">
            Topics I Want to Learn
          </span>
          <span className="text-xs font-semibold text-neutral-600">
            {selectedInterests.length} selected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {interestOptions.map((topic) => {
            const active = selectedInterests.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                disabled={isSaving}
                onClick={() => toggleTag(topic, selectedInterests, setSelectedInterests)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  active
                    ? 'bg-[#FFC72C] border-[#E5B020] text-neutral-900 font-semibold'
                    : 'bg-white border-neutral-300 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {active ? `✓ ${topic}` : `+ ${topic}`}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-1">
          <input
            type="text"
            disabled={isSaving}
            value={customInterest}
            onChange={(e) => setCustomInterest(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomTag(
                  customInterest,
                  setCustomInterest,
                  selectedInterests,
                  setSelectedInterests
                );
              }
            }}
            placeholder="Add a custom topic..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
          />
          <button
            type="button"
            disabled={isSaving}
            onClick={() =>
              addCustomTag(
                customInterest,
                setCustomInterest,
                selectedInterests,
                setSelectedInterests
              )
            }
            className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-800 cursor-pointer"
          >
            Add
          </button>
        </div>

        {fieldErrors.interests && (
          <p className="text-xs text-red-600">{fieldErrors.interests[0]}</p>
        )}
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div
          className={`p-3 rounded-lg border text-xs font-medium ${
            isError
              ? 'bg-red-50 border-red-300 text-red-800'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}
        >
          {statusMessage}
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-60"
        >
          {isSaving ? 'Saving Changes...' : 'Save Preferences'}
        </button>
      </div>
    </form>
  );
}