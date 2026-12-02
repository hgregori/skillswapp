'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signupUser } from '@/app/actions/auth';
import { signUpSchema, hasAtLeast18MonthsInCourse } from '@/lib/validations/auth';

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
  'Software Architecture',
];

export default function SignUpPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentLevel, setStudentLevel] = useState<'freshman' | 'mentor'>('freshman');
  const [birthDate, setBirthDate] = useState('');
  const [course, setCourse] = useState('');
  const [courseStartDate, setCourseStartDate] = useState('');
  const [expectedGraduation, setExpectedGraduation] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [customInterest, setCustomInterest] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const canBeMentor = hasAtLeast18MonthsInCourse(courseStartDate);

  function handleCourseStartDateChange(newDate: string) {
    setCourseStartDate(newDate);
    if (!hasAtLeast18MonthsInCourse(newDate) && studentLevel === 'mentor') {
      setStudentLevel('freshman');
    }
  }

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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMessage('');
    setFieldErrors({});
    setIsError(false);

    const payload = {
      name: fullName,
      email,
      password,
      studentLevel,
      birthDate,
      course,
      courseStartDate,
      expectedGraduation,
      skills: selectedSkills,
      interests: selectedInterests,
    };

    const clientCheck = signUpSchema.safeParse(payload);
    if (!clientCheck.success) {
      const flattened = clientCheck.error.flatten();
      setFieldErrors(flattened.fieldErrors);
      setIsError(true);
      setStatusMessage(
        Object.values(flattened.fieldErrors).flat()[0] ?? 'Please complete all required fields.'
      );
      return;
    }

    setIsLoading(true);

    const response = await signupUser(payload);

    if (!response.success) {
      setIsError(true);
      setStatusMessage(response.error);
      if (response.fieldErrors) {
        setFieldErrors(response.fieldErrors);
      }
      setIsLoading(false);
      return;
    }

    setIsError(false);
    setStatusMessage(`Account created for ${response.user.name}! Redirecting to login...`);

    setTimeout(() => {
      router.push('/login');
    }, 1200);
  }

  const skillOptions = Array.from(new Set([...AVAILABLE_TOPICS, ...selectedSkills]));
  const interestOptions = Array.from(new Set([...AVAILABLE_TOPICS, ...selectedInterests]));

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Card Header */}
        <div className="text-center mb-8">
          <div className="w-10 h-10 rounded-lg bg-[#FFC72C] flex items-center justify-center font-bold text-neutral-900 text-base mx-auto mb-3">
            PW
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
            Create Your Account
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Join the BYU-Pathway peer mentorship community
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-neutral-800 mb-1">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              disabled={isLoading}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
            )}
          </div>

          {/* Email & Birth Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-800 mb-1">
                Student Email
              </label>
              <input
                id="email"
                type="email"
                disabled={isLoading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@byupathway.edu"
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="birthDate" className="block text-sm font-medium text-neutral-800 mb-1">
                Birth Date
              </label>
              <input
                id="birthDate"
                type="date"
                disabled={isLoading}
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
              {fieldErrors.birthDate && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.birthDate[0]}</p>
              )}
            </div>
          </div>

          {/* Course */}
          <div>
            <label htmlFor="course" className="block text-sm font-medium text-neutral-800 mb-1">
              Course / Degree Program
            </label>
            <input
              id="course"
              type="text"
              disabled={isLoading}
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="e.g., Software Development"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
            {fieldErrors.course && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.course[0]}</p>
            )}
          </div>

          {/* Start Date & Expected Graduation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="courseStartDate" className="block text-sm font-medium text-neutral-800 mb-1">
                Course Start Date
              </label>
              <input
                id="courseStartDate"
                type="date"
                disabled={isLoading}
                value={courseStartDate}
                onChange={(e) => handleCourseStartDateChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
              {fieldErrors.courseStartDate && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.courseStartDate[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="expectedGraduation" className="block text-sm font-medium text-neutral-800 mb-1">
                Expected Graduation
              </label>
              <input
                id="expectedGraduation"
                type="date"
                disabled={isLoading}
                value={expectedGraduation}
                onChange={(e) => setExpectedGraduation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
              {fieldErrors.expectedGraduation && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.expectedGraduation[0]}</p>
              )}
            </div>
          </div>

          {/* Role Selector (placed right after Course Start Date so eligibility is intuitive) */}
          <div>
            <span className="block text-sm font-medium text-neutral-800 mb-1">
              I am joining as a:
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isLoading}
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
                disabled={isLoading || !canBeMentor}
                onClick={() => setStudentLevel('mentor')}
                title={
                  canBeMentor
                    ? 'Eligible to be a Senior Mentor'
                    : 'Requires at least 18 months in your course'
                }
                className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition ${
                  !canBeMentor
                    ? 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                    : studentLevel === 'mentor'
                    ? 'border-[#FFC72C] bg-[#FFC72C]/20 text-neutral-900 font-semibold cursor-pointer'
                    : 'border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 cursor-pointer'
                }`}
              >
                Senior Mentor
              </button>
            </div>

            {!canBeMentor && (
              <p className="mt-1.5 text-xs text-neutral-500">
                Senior Mentor requires at least <strong>18 months</strong> since your Course Start Date.
              </p>
            )}

            {fieldErrors.studentLevel && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.studentLevel[0]}</p>
            )}
          </div>

          {/* Interactive Current Skills Picker */}
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-800">
                Current Skills <span className="text-xs font-normal text-neutral-500">(click to select)</span>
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
                    disabled={isLoading}
                    onClick={() => toggleTag(skill, selectedSkills, setSelectedSkills)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-[#FFC72C] border-[#E5B020] text-neutral-900 font-semibold shadow-2xs'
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
                disabled={isLoading}
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomTag(customSkill, setCustomSkill, selectedSkills, setSelectedSkills);
                  }
                }}
                placeholder="Add another skill..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
              />
              <button
                type="button"
                disabled={isLoading}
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

          {/* Interactive Topics to Learn (Interests) Picker */}
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-800">
                Topics You Want to Learn <span className="text-xs font-normal text-neutral-500">(click to select)</span>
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
                    disabled={isLoading}
                    onClick={() => toggleTag(topic, selectedInterests, setSelectedInterests)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-[#FFC72C] border-[#E5B020] text-neutral-900 font-semibold shadow-2xs'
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
                disabled={isLoading}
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
                placeholder="Add another topic..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
              />
              <button
                type="button"
                disabled={isLoading}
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

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="password" className="block text-sm font-medium text-neutral-800">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              disabled={isLoading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.password[0]}</p>
            )}
          </div>

          {/* Overall Feedback Banner */}
          {statusMessage && (
            <div
              className={`p-3 rounded-lg border text-xs font-medium ${
                isError
                  ? 'bg-red-50 border-red-300 text-red-800'
                  : 'bg-[#FFC72C]/20 border-[#FFC72C] text-neutral-900'
              }`}
            >
              {statusMessage}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Back to Login */}
        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4 hover:text-neutral-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}