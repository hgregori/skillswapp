'use server';

import { cookies } from 'next/headers';
import { sql } from '@/lib/db.config';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';

import {
  signUpSchema,
  updateProfileSchema,
  hasAtLeast18MonthsInCourse,
  type SignUpInput,
  type UpdateProfileInput,
} from '@/lib/validations/auth';



export type UserRole = 'student' | 'admin';

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
}

export type LoginResult =
  | { success: true; user: SessionUser }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

const SESSION_COOKIE = 'skillswap_session';

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function loginUser(email: string, password: string): Promise<LoginResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return { success: false, error: 'Please fill in both email and password.' };
  }

  try {
    const result = await sql`
      SELECT id, role, name, email, password_hash
      FROM users
      WHERE LOWER(email) = ${normalizedEmail}
      LIMIT 1
    `;

    const user = result[0];

    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const passwordMatch = await bcrypt.compare(password, String(user.password_hash));

    if (!passwordMatch) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const sessionUser: SessionUser = {
      id: String(user.id),
      role: user.role as UserRole,
      name: String(user.name),
      email: String(user.email),
    };

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, JSON.stringify(sessionUser), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return { success: true, user: sessionUser };
  } catch (error) {
    console.error('Login database error:', error);
    return { success: false, error: 'Unable to connect to the server. Please try again.' };
  }
}

export async function signupUser(data: SignUpInput): Promise<LoginResult> {
  // Validation layer: checks every field before running SQL
  const parsed = signUpSchema.safeParse(data);

  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    const firstMessage =
      Object.values(flattened.fieldErrors).flat()[0] ?? 'Please fill in all required fields.';

    return {
      success: false,
      error: firstMessage,
      fieldErrors: flattened.fieldErrors,
    };
  }

  const validData = parsed.data;

  try {
    const existing = await sql`
      SELECT id FROM users WHERE LOWER(email) = ${validData.email} LIMIT 1
    `;

    if (existing.length > 0) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const passwordHash = await bcrypt.hash(validData.password, 10);

    const result = await sql`
      INSERT INTO users (
        role,
        student_level,
        name,
        email,
        password_hash,
        birth_date,
        course,
        course_start_date,
        expected_graduation,
        skills,
        interests
      )
      VALUES (
        'student',
        ${validData.studentLevel},
        ${validData.name},
        ${validData.email},
        ${passwordHash},
        ${validData.birthDate},
        ${validData.course},
        ${validData.courseStartDate},
        ${validData.expectedGraduation},
        ${validData.skills}::text[],
        ${validData.interests}::text[]
      )
      RETURNING id, role, name, email
    `;

    const newUser = result[0];

    return {
      success: true,
      user: {
        id: String(newUser.id),
        role: newUser.role as UserRole,
        name: String(newUser.name),
        email: String(newUser.email),
      },
    };
  } catch (error) {
    console.error('Signup database error:', error);
    return { success: false, error: 'Unable to create account. Please try again.' };
  }
}

export interface StudentProfile {
  id: string;
  role: UserRole;
  student_level: 'freshman' | 'mentor' | null;
  name: string;
  email: string;
  birth_date: string | null;
  course: string | null;
  course_start_date: string | null;
  expected_graduation: string | null;
  skills: string[];
  interests: string[];
}

export async function getStudentProfile(): Promise<StudentProfile | null> {
  const session = await getCurrentUser();
  if (!session) return null;

  const result = await sql`
    SELECT 
      id,
      role,
      student_level,
      name,
      email,
      TO_CHAR(birth_date, 'YYYY-MM-DD') AS birth_date,
      course,
      TO_CHAR(course_start_date, 'YYYY-MM-DD') AS course_start_date,
      TO_CHAR(expected_graduation, 'YYYY-MM-DD') AS expected_graduation,
      COALESCE(skills, '{}') AS skills,
      COALESCE(interests, '{}') AS interests
    FROM users
    WHERE id = ${session.id}
    LIMIT 1
  `;

  return (result[0] as StudentProfile) ?? null;
}

export async function updateStudentPreferences(data: UpdateProfileInput) {
  const session = await getCurrentUser();
  if (!session) {
    return { success: false as const, error: 'You must be logged in.' };
  }

  const parsed = updateProfileSchema.safeParse(data);
  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    const firstMessage =
      Object.values(flattened.fieldErrors).flat()[0] ?? 'Please check your inputs.';
    return {
      success: false as const,
      error: firstMessage,
      fieldErrors: flattened.fieldErrors,
    };
  }

  const valid = parsed.data;

  try {
    // Check stored course_start_date before allowing Senior Mentor role
    if (valid.studentLevel === 'mentor') {
      const userRows = await sql`
        SELECT TO_CHAR(course_start_date, 'YYYY-MM-DD') AS course_start_date
        FROM users
        WHERE id = ${session.id}
        LIMIT 1
      `;

      const startDate = userRows[0]?.course_start_date as string | null;

      if (!startDate || !hasAtLeast18MonthsInCourse(startDate)) {
        return {
          success: false as const,
          error: 'You need at least 18 months in your course to become a Senior Mentor.',
          fieldErrors: {
            studentLevel: ['At least 18 months in your course are required for Senior Mentor.'],
          },
        };
      }
    }

    await sql`
      UPDATE users
      SET
        name = ${valid.name},
        student_level = ${valid.studentLevel},
        course = ${valid.course},
        expected_graduation = ${valid.expectedGraduation},
        skills = ${valid.skills}::text[],
        interests = ${valid.interests}::text[]
      WHERE id = ${session.id}
    `;

    const updatedSession: SessionUser = {
      ...session,
      name: valid.name,
    };
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, JSON.stringify(updatedSession), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    revalidatePath('/dashboard');
    revalidatePath('/topics');

    return { success: true as const };
  } catch (error) {
    console.error('Update preferences error:', error);
    return { success: false as const, error: 'Failed to save preferences. Please try again.' };
  }
}