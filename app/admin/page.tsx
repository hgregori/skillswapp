import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db.config';
import { getCurrentUser } from '@/app/actions/auth';
import {
  deleteTopicByAdmin,
  deleteUserByAdmin,
  toggleTopicStatusByAdmin,
  updateStudentLevelByAdmin,
} from '@/app/actions/admin';

interface AdminUserRow {
  id: string;
  role: 'student' | 'admin';
  student_level: 'freshman' | 'mentor' | null;
  name: string;
  email: string;
  course: string | null;
  course_start_date: string | null;
}

interface AdminTopicRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  status: 'open' | 'completed';
  requester_name: string | null;
  mentor_name: string | null;
}

export default async function AdminPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect('/login');
  }

  if (currentUser.role !== 'admin') {
    redirect('/dashboard');
  }

const usersRows = await sql`
    SELECT 
      id,
      role,
      student_level,
      name,
      email,
      course,
      TO_CHAR(course_start_date, 'YYYY-MM-DD') AS course_start_date
    FROM users
    ORDER BY created_at DESC
  `;

  const topicsRows = await sql`
    SELECT 
      t.id,
      t.slug,
      t.title,
      t.category,
      t.level,
      t.status,
      requester.name AS requester_name,
      mentor.name AS mentor_name
    FROM topics t
    LEFT JOIN users requester ON t.created_by = requester.id
    LEFT JOIN users mentor ON t.mentor_id = mentor.id
    ORDER BY t.created_at DESC
  `;

  const users = usersRows as unknown as AdminUserRow[];
  const topics = topicsRows as unknown as AdminTopicRow[];

  const students = users.filter((u) => u.role === 'student');
  const mentorsCount = students.filter((u) => u.student_level === 'mentor').length;
  const openTopicsCount = topics.filter((t) => t.status === 'open').length;
  const completedTopicsCount = topics.filter((t) => t.status === 'completed').length;

  return (
    <section className="max-w-5xl mx-auto space-y-10 py-4">
      {/* Cabeçalho */}
      <div className="border-b border-neutral-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/25 text-neutral-900 rounded-full mb-3">
            Admin Control Panel
          </span>
          <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">
            Platform Management
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Signed in as <strong className="text-neutral-900">{currentUser.name}</strong>. Manage students, mentor roles, and study topics.
          </p>
        </div>

        <Link
          href="/request-topic"
          className="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition shadow-sm"
        >
          + New Study Topic
        </Link>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-2xs">
          <p className="text-xs font-medium text-neutral-500 uppercase">Total Students</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">{students.length}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-2xs">
          <p className="text-xs font-medium text-neutral-500 uppercase">Senior Mentors</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">{mentorsCount}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-2xs">
          <p className="text-xs font-medium text-neutral-500 uppercase">Open Topics</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{openTopicsCount}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-2xs">
          <p className="text-xs font-medium text-neutral-500 uppercase">Completed Swaps</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{completedTopicsCount}</p>
        </div>
      </div>

      {/* Tabela de Tópicos */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900">Study Topics ({topics.length})</h2>
        <div className="bg-white border border-neutral-200 rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
                <th className="py-3.5 px-4 font-semibold">Topic</th>
                <th className="py-3.5 px-4 font-semibold">Requested By</th>
                <th className="py-3.5 px-4 font-semibold">Mentor</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {topics.map((topic) => (
                <tr key={topic.id} className="hover:bg-neutral-50/70">
                  <td className="py-3.5 px-4">
                    <Link
                      href={`/topics/${topic.slug}`}
                      className="font-semibold text-neutral-900 hover:underline decoration-[#FFC72C] decoration-2"
                    >
                      {topic.title}
                    </Link>
                    <p className="text-xs text-neutral-500">
                      {topic.category} • {topic.level}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-700">
                    {topic.requester_name ?? 'Curriculum'}
                  </td>
                  <td className="py-3.5 px-4 text-neutral-700">
                    {topic.mentor_name ?? 'Unassigned'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        topic.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {topic.status === 'completed' ? 'Completed' : 'Open'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <form
                        action={async () => {
                          'use server';
                          await toggleTopicStatusByAdmin(topic.id, topic.status);
                        }}
                      >
                        <button
                          type="submit"
                          className="px-2.5 py-1 rounded-md border border-neutral-300 hover:bg-neutral-100 text-xs font-medium text-neutral-800 cursor-pointer"
                        >
                          {topic.status === 'open' ? 'Mark Completed' : 'Reopen'}
                        </button>
                      </form>

                      <form
                        action={async () => {
                          'use server';
                          await deleteTopicByAdmin(topic.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="px-2.5 py-1 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabela de Alunos */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900">Registered Students ({students.length})</h2>
        <div className="bg-white border border-neutral-200 rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
                <th className="py-3.5 px-4 font-semibold">Student</th>
                <th className="py-3.5 px-4 font-semibold">Course &amp; Start</th>
                <th className="py-3.5 px-4 font-semibold">Role</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {students.map((student) => {
                const isMentor = student.student_level === 'mentor';
                return (
                  <tr key={student.id} className="hover:bg-neutral-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-neutral-900">{student.name}</p>
                      <p className="text-xs text-neutral-500">{student.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-neutral-800">{student.course ?? '—'}</p>
                      <p className="text-xs text-neutral-500">
                        Started: {student.course_start_date ?? 'N/A'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isMentor
                            ? 'bg-[#FFC72C]/30 text-neutral-900'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {isMentor ? 'Senior Mentor' : 'Freshman'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <form
                          action={async () => {
                            'use server';
                            await updateStudentLevelByAdmin(
                              student.id,
                              isMentor ? 'freshman' : 'mentor'
                            );
                          }}
                        >
                          <button
                            type="submit"
                            className="px-2.5 py-1 rounded-md border border-neutral-300 hover:bg-neutral-100 text-xs font-medium text-neutral-800 cursor-pointer"
                          >
                            {isMentor ? 'Set Freshman' : 'Promote to Mentor'}
                          </button>
                        </form>

                        <form
                          action={async () => {
                            'use server';
                            await deleteUserByAdmin(student.id);
                          }}
                        >
                          <button
                            type="submit"
                            className="px-2.5 py-1 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}