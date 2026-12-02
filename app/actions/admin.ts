'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db.config';
import { getCurrentUser } from '@/app/actions/auth';

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    throw new Error('Unauthorized: Admin access required.');
  }
  return user;
}

export async function updateStudentLevelByAdmin(
  userId: string,
  newLevel: 'freshman' | 'mentor'
) {
  await requireAdmin();

  await sql`
    UPDATE users
    SET student_level = ${newLevel}
    WHERE id = ${userId}
      AND role = 'student'
  `;

  revalidatePath('/admin');
}

export async function deleteUserByAdmin(userId: string) {
  const admin = await requireAdmin();
  if (admin.id === userId) return;

  await sql`
    DELETE FROM users
    WHERE id = ${userId}
      AND role <> 'admin'
  `;

  revalidatePath('/admin');
  revalidatePath('/topics');
}

export async function toggleTopicStatusByAdmin(
  topicId: string,
  currentStatus: 'open' | 'completed'
) {
  await requireAdmin();

  const nextStatus = currentStatus === 'open' ? 'completed' : 'open';

  await sql`
    UPDATE topics
    SET 
      status = ${nextStatus},
      completed_at = ${nextStatus === 'completed' ? new Date().toISOString() : null}
    WHERE id = ${topicId}
  `;

  revalidatePath('/admin');
  revalidatePath('/topics');
}

export async function deleteTopicByAdmin(topicId: string) {
  await requireAdmin();

  await sql`
    DELETE FROM topics
    WHERE id = ${topicId}
  `;

  revalidatePath('/admin');
  revalidatePath('/topics');
}