import Link from 'next/link';
import { getCurrentUser } from '@/app/actions/auth';
import NavLinks from './navLinks';

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-neutral-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#FFC72C] flex items-center justify-center font-bold text-neutral-900 text-sm">
            PW
          </div>
          <span className="font-bold text-neutral-900 tracking-tight text-base sm:text-lg">
            Pathway SkillSwap
          </span>
        </Link>

        {/* Dynamic Navigation */}
        <NavLinks user={user} />
      </div>
    </header>
  );
}