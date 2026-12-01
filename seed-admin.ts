import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const sql = neon(process.env.DATABASE_URL!);

async function createAdmin() {
  const name = 'Admin SkillSwap';
  const email = 'admin@skillswap.com';
  const plainPassword = 'ChangeMe123!'; // Troque para a senha desejada

  const passwordHash = await bcrypt.hash(plainPassword, 10);

  const result = await sql`
    INSERT INTO users (
      role,
      name,
      email,
      password_hash
    )
    VALUES (
      'admin',
      ${name},
      ${email},
      ${passwordHash}
    )
    ON CONFLICT (email) DO NOTHING
    RETURNING id, role, name, email, created_at;
  `;

  if (result.length > 0) {
    console.log('Admin created successfully:', result[0]);
  } else {
    console.log('Admin with this email already exists.');
  }
}

createAdmin();