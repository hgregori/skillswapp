import Link from 'next/link';
import { sql } from '@/lib/db.config';

interface TopicRow {
  id: string;
  slug: string;
  category: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  mentor_name: string | null;
}

export default async function TopicsPage() {
  const topics = (await sql`
    SELECT 
      t.id,
      t.slug,
      t.category,
      t.title,
      t.description,
      t.level,
      u.name AS mentor_name
    FROM topics t
    LEFT JOIN users u ON t.mentor_id = u.id
    ORDER BY t.created_at ASC
  `) as TopicRow[];

  return (
    <section className="space-y-10">
      {/* Cabeçalho da Página */}
      <div className="border-b border-neutral-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/25 text-neutral-900 rounded-full mb-3">
            Study Guides &amp; Mentorship
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900">
            Available Study Topics
          </h1>
          <p className="text-neutral-600 mt-2 max-w-2xl text-sm sm:text-base">
            Browse the subjects led by senior students. Pick a topic to review
            starter materials or connect with a peer mentor.
          </p>
        </div>

        <Link
          href="/signup"
          className="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition-colors shadow-sm"
        >
          Request a Topic
        </Link>
      </div>

      {/* Estado vazio caso ainda não haja tópicos */}
      {topics.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-neutral-300 rounded-xl">
          <p className="text-sm text-neutral-600">No study topics available yet.</p>
        </div>
      ) : (
        /* Grid de Cards dos Tópicos */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topics.map((topic) => (
            <article
              key={topic.id}
              className="flex flex-col justify-between bg-white border border-neutral-200 rounded-xl p-6 shadow-sm hover:border-[#FFC72C] transition-colors"
            >
              <div className="space-y-3">
                {/* Linha superior: Categoria e Nível */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    {topic.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      topic.level === 'Beginner'
                        ? 'bg-[#FFC72C]/25 text-neutral-900'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {topic.level}
                  </span>
                </div>

                {/* Título e Descrição */}
                <h2 className="text-xl font-bold text-neutral-900">
                  {topic.title}
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {topic.description}
                </p>
              </div>

              {/* Rodapé do Card: Mentor e Ação */}
              <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FFC72C]" />
                  <span className="text-xs font-medium text-neutral-600">
                    Mentor:{' '}
                    <strong className="text-neutral-900">
                      {topic.mentor_name ?? 'To be assigned'}
                    </strong>
                  </span>
                </div>

                <Link
                  href={`/topics/${topic.slug}`}
                  className="text-sm font-semibold text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4 hover:text-neutral-700"
                >
                  View details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}