import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getStudentProfile } from '@/app/actions/auth';
import { sql } from '@/lib/db.config';
import PreferencesForm from './preferencesForm';

export default async function DashboardPage() {
  const profile = await getStudentProfile();

  if (!profile) {
    redirect('/login');
  }

  // Fetch quick mentorship stats for the student
  const statsResult = await sql`
    SELECT
      COUNT(*) FILTER (WHERE created_by = ${profile.id})::int AS requested_count,
      COUNT(*) FILTER (WHERE mentor_id = ${profile.id} AND status = 'completed')::int AS helped_count
    FROM topics
  `;

  const stats = statsResult[0] ?? { requested_count: 0, helped_count: 0 };

  return (
    <section className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Top Header & Quick Stats */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/25 text-neutral-900 rounded-full">
              {profile.student_level === 'mentor' ? 'Senior Mentor' : 'Freshman'}
            </span>
            <span className="text-xs text-neutral-500">{profile.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            {profile.name}&apos;s Dashboard
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Update your skills, learning interests, and mentorship role so peers can match with you.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 text-center min-w-[105px]">
            <p className="text-xl font-bold text-neutral-900">{stats.requested_count}</p>
            <p className="text-xs text-neutral-500">Topics Requested</p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#FFC72C]/15 border border-[#FFC72C]/40 text-center min-w-[105px]">
            <p className="text-xl font-bold text-neutral-900">{stats.helped_count}</p>
            <p className="text-xs text-neutral-700">Swaps Completed</p>
          </div>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h2 className="text-lg font-bold text-neutral-900">Profile &amp; Skill Swap Preferences</h2>
        <div className="flex items-center gap-3">
          <Link
            href="/topics"
            className="px-3.5 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-800 transition"
          >
            Browse Topics
          </Link>
          <Link
            href="/request-topic"
            className="px-3.5 py-2 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-xs font-semibold text-neutral-900 transition shadow-2xs"
          >
            + Request a Topic
          </Link>
        </div>
      </div>

      {/* Interactive Preferences Form */}
      <PreferencesForm profile={profile} />
    </section>
  );
}