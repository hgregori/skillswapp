'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signupUser } from '@/app/actions/auth';

export default function SignUpPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentLevel, setStudentLevel] = useState<'freshman' | 'mentor'>('freshman');
  const [birthDate, setBirthDate] = useState('');
  const [course, setCourse] = useState('');
  const [courseStartDate, setCourseStartDate] = useState('');
  const [expectedGraduation, setExpectedGraduation] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [interestsInput, setInterestsInput] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMessage('');
    setIsError(false);

    if (password.length < 6) {
      setIsError(true);
      setStatusMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    // Converte "React, TypeScript, SQL" em ['React', 'TypeScript', 'SQL']
    const parseTags = (raw: string) =>
      raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

    const response = await signupUser({
      name: fullName,
      email,
      password,
      studentLevel,
      birthDate,
      course,
      courseStartDate,
      expectedGraduation,
      skills: parseTags(skillsInput),
      interests: parseTags(interestsInput),
    });

    if (!response.success) {
      setIsError(true);
      setStatusMessage(response.error);
      setIsLoading(false);
      return;
    }

    setIsError(false);
    setStatusMessage(`Account created for ${response.user.name}! Redirecting to login...`);

    setTimeout(() => {
      router.push('/login');
    }, 1200);
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Cabeçalho do Card */}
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

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nome Completo */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-neutral-800 mb-1">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              required
              disabled={isLoading}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
          </div>

          {/* E-mail e Data de Nascimento */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-800 mb-1">
                Student Email
              </label>
              <input
                id="email"
                type="email"
                required
                disabled={isLoading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@byupathway.edu"
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
            </div>

            <div>
              <label htmlFor="birthDate" className="block text-sm font-medium text-neutral-800 mb-1">
                Birth Date
              </label>
              <input
                id="birthDate"
                type="date"
                required
                disabled={isLoading}
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
            </div>
          </div>

          {/* Seletor de Papel (Freshman ou Senior Mentor) */}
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
                disabled={isLoading}
                onClick={() => setStudentLevel('mentor')}
                className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition cursor-pointer ${
                  studentLevel === 'mentor'
                    ? 'border-[#FFC72C] bg-[#FFC72C]/20 text-neutral-900 font-semibold'
                    : 'border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                Senior Mentor
              </button>
            </div>
          </div>

          {/* Curso */}
          <div>
            <label htmlFor="course" className="block text-sm font-medium text-neutral-800 mb-1">
              Course / Degree Program
            </label>
            <input
              id="course"
              type="text"
              required
              disabled={isLoading}
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="e.g., Software Development"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
          </div>

          {/* Início do Curso e Expectativa de Graduação */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="courseStartDate" className="block text-sm font-medium text-neutral-800 mb-1">
                Course Start Date
              </label>
              <input
                id="courseStartDate"
                type="date"
                required
                disabled={isLoading}
                value={courseStartDate}
                onChange={(e) => setCourseStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
            </div>

            <div>
              <label htmlFor="expectedGraduation" className="block text-sm font-medium text-neutral-800 mb-1">
                Expected Graduation
              </label>
              <input
                id="expectedGraduation"
                type="date"
                required
                disabled={isLoading}
                value={expectedGraduation}
                onChange={(e) => setExpectedGraduation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
              />
            </div>
          </div>

          {/* Conhecimentos (Skills) */}
          <div>
            <label htmlFor="skills" className="block text-sm font-medium text-neutral-800 mb-1">
              Current Skills <span className="text-xs font-normal text-neutral-500">(comma-separated)</span>
            </label>
            <input
              id="skills"
              type="text"
              disabled={isLoading}
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="HTML, CSS, JavaScript, Git"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
          </div>

          {/* Interesses (Interests) */}
          <div>
            <label htmlFor="interests" className="block text-sm font-medium text-neutral-800 mb-1">
              Topics You Want to Learn <span className="text-xs font-normal text-neutral-500">(comma-separated)</span>
            </label>
            <input
              id="interests"
              type="text"
              disabled={isLoading}
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              placeholder="Next.js, TypeScript, SQL"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
          </div>

          {/* Senha */}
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
              required
              disabled={isLoading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
            />
          </div>

          {/* Feedback visual */}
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

          {/* Botão Principal */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Link de volta para o Login */}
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