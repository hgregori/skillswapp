'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db.config';
import { getCurrentUser } from '@/app/actions/auth';

export interface CreateTopicInput {
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
}

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80);

  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base}-${suffix}`;
}

export async function createTopicRequest(data: CreateTopicInput) {
  const user = await getCurrentUser();

  if (!user) {
    return { success: false, error: 'You must be logged in to request a topic.' };
  }

  if (!data.title.trim() || !data.category.trim() || !data.description.trim()) {
    return { success: false, error: 'Please fill in all fields.' };
  }

  const slug = generateSlug(data.title);

  try {
    await sql`
      INSERT INTO topics (
        slug,
        category,
        title,
        description,
        level,
        status,
        created_by
      )
      VALUES (
        ${slug},
        ${data.category.trim()},
        ${data.title.trim()},
        ${data.description.trim()},
        ${data.level},
        'open',
        ${user.id}
      )
    `;
  } catch (error) {
    console.error('Error creating topic:', error);
    return { success: false, error: 'Could not save your topic request. Please try again.' };
  }

  revalidatePath('/topics');
  redirect('/topics');
}

export async function completeTopic(topicId: string, slug?: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;

  try {
    await sql`
      UPDATE topics
      SET 
        status = 'completed',
        mentor_id = COALESCE(mentor_id, ${user.id}),
        completed_at = CURRENT_TIMESTAMP
      WHERE id = ${topicId}
        AND created_by = ${user.id}
        AND status = 'open'
    `;
  } catch (error) {
    console.error('Error completing topic:', error);
    return;
  }

  revalidatePath('/topics');
  if (slug) {
    revalidatePath(`/topics/${slug}`);
  }
  revalidatePath('/topics/[slug]', 'page');
  revalidatePath('/topics/[id]', 'page');
}

export async function assignMentorToTopic(topicId: string, slug: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;

  try {
    await sql`
      UPDATE topics
      SET mentor_id = ${user.id}
      WHERE id = ${topicId}
        AND status = 'open'
    `;
  } catch (error) {
    console.error('Error assigning mentor:', error);
    return;
  }

  revalidatePath('/topics');
  revalidatePath(`/topics/${slug}`);
  revalidatePath('/topics/[slug]', 'page');
  revalidatePath('/topics/[id]', 'page');
}