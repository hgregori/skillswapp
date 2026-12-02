import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/app/actions/auth';
import RequestTopicForm from './requestTopicForm';

export default async function RequestTopicPage() {
  const user = await getCurrentUser();

  // Bloqueia acesso de visitantes não logados
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/25 text-neutral-900 rounded-full mb-3">
            Peer Skill Swap
          </span>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
            Request a Study Topic
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Posting as <strong className="text-neutral-800">{user.name}</strong>. Describe what you want to learn so a peer mentor can help.
          </p>
        </div>

        <RequestTopicForm />
      </div>
    </div>
  );
}