import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '@/lib/db.config';
import { getCurrentUser } from '@/app/actions/auth';
import { assignMentorToTopic, completeTopic } from '@/app/actions/topics';

interface TopicDetailRow {
  id: string;
  slug: string;
  category: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'open' | 'completed';
  created_at: string;
  completed_at: string | null;
  created_by: string | null;
  mentor_id: string | null;
  mentor_name: string | null;
  mentor_email: string | null;
  mentor_course: string | null;
  requester_name: string | null;
  requester_course: string | null;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TopicDetailPage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await getCurrentUser();

  const rows = (await sql`
    SELECT 
      t.id,
      t.slug,
      t.category,
      t.title,
      t.description,
      t.level,
      t.status,
      TO_CHAR(t.created_at, 'Mon DD, YYYY') AS created_at,
      TO_CHAR(t.completed_at, 'Mon DD, YYYY') AS completed_at,
      t.created_by,
      t.mentor_id,
      mentor.name AS mentor_name,
      mentor.email AS mentor_email,
      mentor.course AS mentor_course,
      requester.name AS requester_name,
      requester.course AS requester_course
    FROM topics t
    LEFT JOIN users mentor ON t.mentor_id = mentor.id
    LEFT JOIN users requester ON t.created_by = requester.id
    WHERE t.slug = ${id} OR t.id::text = ${id}
    LIMIT 1
  `) as TopicDetailRow[];

  const topic = rows[0];

  if (!topic) {
    notFound();
  }

  const isCompleted = topic.status === 'completed';
  const isCreator = Boolean(currentUser && topic.created_by === currentUser.id);

  // Eligible mentors (who are not already assigned and not the requester) can volunteer
  let canVolunteerAsMentor = false;
  if (
    currentUser &&
    !isCompleted &&
    !isCreator &&
    topic.mentor_id !== currentUser.id
  ) {
    if (currentUser.role === 'admin') {
      canVolunteerAsMentor = true;
    } else {
      const userCheck = await sql`
        SELECT student_level FROM users WHERE id = ${currentUser.id} LIMIT 1
      `;
      canVolunteerAsMentor = userCheck[0]?.student_level === 'mentor';
    }
  }

  const volunteerAction = assignMentorToTopic.bind(null, topic.id, topic.slug);
  const completeAction = completeTopic.bind(null, topic.id, topic.slug);

  return (
    <section className="max-w-3xl mx-auto space-y-6 py-4">
      {/* Back Link */}
      <div>
        <Link
          href="/topics"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition"
        >
          ← Back to all topics
        </Link>
      </div>

      {/* Main Topic Card */}
      <article className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-neutral-100 text-neutral-700">
              {topic.category}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                topic.level === 'Beginner'
                  ? 'bg-[#FFC72C]/25 text-neutral-900'
                  : 'bg-neutral-100 text-neutral-800'
              }`}
            >
              {topic.level}
            </span>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isCompleted
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {isCompleted ? `Completed on ${topic.completed_at}` : 'Open for Skill Swap'}
          </span>
        </div>

        {/* Title & Full Description */}
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            {topic.title}
          </h1>
          <p className="text-xs text-neutral-500">Posted on {topic.created_at}</p>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed pt-2 whitespace-pre-line">
            {topic.description}
          </p>
        </div>

        {/* Participant Cards (Requester & Mentor) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Requester */}
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Requested By
            </span>
            <p className="text-sm font-bold text-neutral-900">
              {topic.requester_name ?? 'Pathway Curriculum'}
            </p>
            {topic.requester_course && (
              <p className="text-xs text-neutral-600">{topic.requester_course}</p>
            )}
          </div>

          {/* Assigned Senior Mentor */}
          <div className="p-4 rounded-xl border border-[#FFC72C]/50 bg-[#FFC72C]/10 space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Assigned Senior Mentor
            </span>
            <p className="text-sm font-bold text-neutral-900">
              {topic.mentor_name ?? 'Waiting for a mentor'}
            </p>
            {topic.mentor_course && (
              <p className="text-xs text-neutral-700">{topic.mentor_course}</p>
            )}
            {currentUser && topic.mentor_email && (
              <p className="text-xs text-neutral-600 pt-1">
                Contact:{' '}
                <a
                  href={`mailto:${topic.mentor_email}`}
                  className="font-medium underline decoration-[#FFC72C] decoration-2"
                >
                  {topic.mentor_email}
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Action Bar (Volunteer or Complete) */}
        <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
          {!currentUser ? (
            <p className="text-xs text-neutral-600">
              <Link
                href="/login"
                className="font-semibold text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4"
              >
                Sign in
              </Link>{' '}
              to volunteer as a mentor for this topic.
            </p>
          ) : isCompleted ? (
            <p className="text-xs font-medium text-emerald-700">
              ✓ This study session has been completed.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3 ml-auto">
              {canVolunteerAsMentor && (
                <form action={volunteerAction}>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-xs sm:text-sm transition shadow-2xs cursor-pointer"
                  >
                    Volunteer as Mentor
                  </button>
                </form>
              )}

              {isCreator && (
                <form action={completeAction}>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg border border-neutral-300 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800 text-neutral-800 font-semibold text-xs sm:text-sm transition cursor-pointer"
                  >
                    ✓ Mark as Completed
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </article>
    </section>
  );
}