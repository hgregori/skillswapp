import Link from 'next/link';
import { sql } from '@/lib/db.config';
import { getCurrentUser } from '@/app/actions/auth';
import { completeTopic } from '@/app/actions/topics';

interface TopicRow {
  id: string;
  slug: string;
  category: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'open' | 'completed';
  created_by: string | null;
  mentor_name: string | null;
  requester_name: string | null;
}

export default async function TopicsPage() {
  const currentUser = await getCurrentUser();

  const topics = (await sql`
    SELECT 
      t.id,
      t.slug,
      t.category,
      t.title,
      t.description,
      t.level,
      t.status,
      t.created_by,
      mentor.name AS mentor_name,
      requester.name AS requester_name
    FROM topics t
    LEFT JOIN users mentor ON t.mentor_id = mentor.id
    LEFT JOIN users requester ON t.created_by = requester.id
    ORDER BY 
      CASE WHEN t.status = 'open' THEN 0 ELSE 1 END,
      t.created_at DESC
  `) as TopicRow[];

  return (
    <section className="space-y-10">
      {/* Page Header */}
      <div className="border-b border-neutral-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/25 text-neutral-900 rounded-full mb-3">
            Study Guides &amp; Mentorship
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900">
            Available Study Topics
          </h1>
          <p className="text-neutral-600 mt-2 max-w-2xl text-sm sm:text-base">
            Browse open requests or subjects led by senior students. Topic creators can mark their request as completed once the skill swap session is done.
          </p>
        </div>

        <Link
          href={currentUser ? '/request-topic' : '/login'}
          className="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition-colors shadow-sm"
        >
          {currentUser ? '+ Request a Topic' : 'Sign in to Request a Topic'}
        </Link>
      </div>

      {topics.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-neutral-300 rounded-xl">
          <p className="text-sm text-neutral-600">No study topics available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topics.map((topic) => {
            const isCompleted = topic.status === 'completed';
            const isCreator = Boolean(currentUser && topic.created_by === currentUser.id);
            const completeAction = completeTopic.bind(null, topic.id, topic.slug);

            return (
              <article
                key={topic.id}
                className={`flex flex-col justify-between border rounded-xl p-6 shadow-sm transition-colors ${
                  isCompleted
                    ? 'bg-neutral-50 border-neutral-200 opacity-85'
                    : 'bg-white border-neutral-200 hover:border-[#FFC72C]'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row: Category, Level & Status */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      {topic.category}
                    </span>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          topic.level === 'Beginner'
                            ? 'bg-[#FFC72C]/25 text-neutral-900'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {topic.level}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isCompleted ? 'Completed' : 'Open'}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h2 className="text-xl font-bold text-neutral-900">
                    {topic.title}
                  </h2>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {topic.description}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="mt-6 pt-4 border-t border-neutral-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isCompleted ? 'bg-emerald-500' : 'bg-[#FFC72C]'
                        }`}
                      />
                      <span>
                        Mentor:{' '}
                        <strong className="text-neutral-900">
                          {topic.mentor_name ?? 'Open for volunteers'}
                        </strong>
                      </span>
                    </div>

                    {topic.requester_name && (
                      <span>
                        Requested by <strong className="text-neutral-800">{topic.requester_name}</strong>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <Link
                      href={`/topics/${topic.slug}`}
                      className="text-sm font-semibold text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4 hover:text-neutral-700"
                    >
                      View details →
                    </Link>

                    {/* Only the user who created the topic can mark it as completed */}
                    {isCreator && !isCompleted && (
                      <form action={completeAction}>
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg border border-neutral-300 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800 text-xs font-semibold text-neutral-700 transition cursor-pointer"
                        >
                          ✓ Mark as Completed
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}