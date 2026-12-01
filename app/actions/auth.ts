'use server';

import { sql } from '@/lib/db.config';
import bcrypt from 'bcryptjs';

export type UserRole = 'student' | 'admin';

export type LoginResult =
  | {
      success: true;
      user: {
        id: string;
        role: UserRole;
        name: string;
        email: string;
      };
    }
  | {
      success: false;
      error: string;
    };

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  studentLevel: 'freshman' | 'mentor';
  birthDate: string;
  course: string;
  courseStartDate: string;
  expectedGraduation: string;
  skills: string[];
  interests: string[];
}

export async function loginUser(email: string, password: string): Promise<LoginResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return { success: false, error: 'Please fill in both email and password.' };
  }

  try {
    const result = await sql`
      SELECT 
        id,
        role,
        name,
        email,
        password_hash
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

    return {
      success: true,
      user: {
        id: String(user.id),
        role: user.role as UserRole,
        name: String(user.name),
        email: String(user.email),
      },
    };
  } catch (error) {
    console.error('Login database error:', error);
    return { success: false, error: 'Unable to connect to the server. Please try again.' };
  }
}

export async function signupUser(data: SignUpInput): Promise<LoginResult> {
  const normalizedEmail = data.email.trim().toLowerCase();

  if (!data.name.trim() || !normalizedEmail || !data.password) {
    return { success: false, error: 'Please fill in all required fields.' };
  }

  if (data.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  try {
    const existing = await sql`
      SELECT id FROM users WHERE LOWER(email) = ${normalizedEmail} LIMIT 1
    `;

    if (existing.length > 0) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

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
        ${data.studentLevel},
        ${data.name.trim()},
        ${normalizedEmail},
        ${passwordHash},
        ${data.birthDate},
        ${data.course.trim()},
        ${data.courseStartDate},
        ${data.expectedGraduation},
        ${data.skills},
        ${data.interests}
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