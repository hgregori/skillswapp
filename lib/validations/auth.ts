import { z } from 'zod';

export const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().toLowerCase().email('Please enter a valid student email.'),
  password: z.string().min(6, 'Password must be at least 6 characters long.'),
  studentLevel: z.enum(['freshman', 'mentor'], {
    message: 'Please select whether you are a Freshman or Senior Mentor.',
  }),
  birthDate: z.string().min(1, 'Birth date is required.'),
  course: z.string().trim().min(2, 'Course / Degree Program is required.'),
  courseStartDate: z.string().min(1, 'Course start date is required.'),
  expectedGraduation: z.string().min(1, 'Expected graduation date is required.'),
  skills: z.array(z.string().trim().min(1)).min(1, 'Select at least one current skill.'),
  interests: z.array(z.string().trim().min(1)).min(1, 'Select at least one topic you want to learn.'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  studentLevel: z.enum(['freshman', 'mentor']),
  course: z.string().trim().min(2, 'Course / Degree Program is required.'),
  expectedGraduation: z.string().min(1, 'Expected graduation date is required.'),
  skills: z.array(z.string().trim().min(1)).min(1, 'Select at least one current skill.'),
  interests: z.array(z.string().trim().min(1)).min(1, 'Select at least one topic you want to learn.'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;