# Pathway SkillSwap

A peer-mentorship web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Neon PostgreSQL** that connects incoming freshmen with experienced senior students for study support and academic mentorship.

---

## Product Demo Summary

**Pathway SkillSwap** is a peer-mentorship web application built to solve a common challenge in university and online learning environments: incoming freshmen often struggle to get timely, personalized help outside of lectures, while experienced senior students rarely have a structured way to share their knowledge and build leadership skills. By creating a dedicated hub for student-to-student support, the platform bridges the gap between starting a new academic program and mastering foundational coursework.

The application is designed for **BYU-Pathway students** in two primary roles: **Freshmen** seeking guidance on subjects like HTML & CSS, JavaScript, TypeScript, React, Next.js, SQL, and Git, and **Senior Mentors** (students with at least 18 months in their degree program) who are ready to teach and guide others, alongside **Platform Administrators** who oversee users and study topics.

The core user flow centers on the **Topic Request & Mentorship Swap**: a student signs up, selects their current skills and learning interests, and requests a study topic with a category, difficulty level, and description. Eligible Senior Mentors browse open requests on the **Topics** board, volunteer to mentor a topic, and connect with the requester; once the study session is finished, the requester marks the topic as **Completed**, updating both students' mentorship stats on their personal **Dashboard**. Through this two-way exchange, freshmen gain practical academic confidence from day one while senior mentors reinforce their own knowledge and develop real teaching and leadership experience.

---

## Team Members

* **Henrique Gregório** — Full-Stack Developer (`Hgregorio@byupathway.edu`)

---

## Tech Stack

* **Framework:** Next.js 16 (App Router, Turbopack, Server & Client Components, Server Actions)
* **Language:** TypeScript (strict mode)
* **Styling:** Tailwind CSS v4
* **Database:** Neon Serverless PostgreSQL (`@neondatabase/serverless`)
* **Validation & Auth:** Zod, `bcryptjs`, HTTP-only session cookies

---

## Setup & Local Development

### 1. Prerequisites
* Node.js 20+
* A [Neon](https://neon.tech/) PostgreSQL database

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root:
```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
```

### 4. Seed Admin Account (Optional)
Run the admin seed script (`seed-admin.ts`) after ensuring your `users` and `topics` tables exist in Neon:
```bash
npx tsx seed-admin.ts
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deployment (Vercel)

1. Push your code to GitHub (`main` branch).
2. Import the repository in [Vercel](https://vercel.com/).
3. Add `DATABASE_URL` under **Project Settings → Environment Variables** for Production, Preview, and Development.
4. Deploy. Vercel automatically runs `npm run build` (`next build`).

---

## API & Server Action Documentation

All data mutations are handled server-side via Next.js Server Actions (`'use server'`) in `app/actions/`:

### Authentication & Profile (`app/actions/auth.ts`)
* `signupUser(data: SignUpInput): Promise<LoginResult>` — Validates input with `signUpSchema` (including the 18-month course requirement for Senior Mentors), hashes the password with `bcryptjs`, and inserts a new student into `users`.
* `loginUser(email: string, password: string): Promise<LoginResult>` — Verifies credentials against `users` and sets the `skillswap_session` HTTP-only cookie.
* `logoutUser(): Promise<void>` — Deletes the `skillswap_session` cookie.
* `getCurrentUser(): Promise<SessionUser | null>` — Reads the current session from cookies.
* `getStudentProfile(): Promise<StudentProfile | null>` — Fetches the authenticated student's full profile from `users`.
* `updateStudentPreferences(data: UpdateProfileInput)` — Validates with `updateProfileSchema`, verifies 18-month eligibility for `mentor`, and updates `users`.

### Study Topics (`app/actions/topics.ts`)
* `createTopicRequest(data: CreateTopicInput)` — Inserts a new `open` topic into `topics` and redirects to `/topics`.
* `assignMentorToTopic(topicId: string, slug: string): Promise<void>` — Assigns the current user as `mentor_id` on an open topic.
* `completeTopic(topicId: string, slug?: string): Promise<void>` — Marks an open topic as `completed` (restricted to the topic creator).

### Admin Management (`app/actions/admin.ts`)
* `updateStudentLevelByAdmin(userId: string, newLevel: 'freshman' | 'mentor')` — Promotes or demotes a student's mentorship level.
* `deleteUserByAdmin(userId: string)` — Removes a non-admin user.
* `toggleTopicStatusByAdmin(topicId: string, currentStatus: 'open' | 'completed')` — Toggles a topic between `open` and `completed`.
* `deleteTopicByAdmin(topicId: string)` — Deletes a topic from `topics`.

---

## Known Issues & Future Opportunities

* **Session Signing:** `skillswap_session` currently stores JSON in an `httpOnly` cookie; signing/encrypting it with HMAC or JWT (e.g., `jose`) would further harden role verification.
* **REST API Route Handlers:** Adding `app/api/topics/route.ts` for client-side live search and filtering would complement the existing Server Actions.
* **Scheduling & Notifications:** Future versions could add session scheduling, email notifications when a mentor volunteers, and password reset flows.
* **Reusable UI Components:** Extracting shared UI primitives (e.g., `TagPicker`, `StatusBadge`, `AlertBanner`) will reduce form duplication between `/signup` and `/dashboard`.
