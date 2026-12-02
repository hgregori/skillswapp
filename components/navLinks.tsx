'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logoutUser, type SessionUser } from '@/app/actions/auth';

interface NavLinksProps {
  user: SessionUser | null;
}

export default function NavLinks({ user }: NavLinksProps) {
  const pathname = usePathname();
  const router = useRouter();

  const publicLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/topics', label: 'Topics' },
  ];

  async function handleLogout() {
    await logoutUser();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="flex items-center gap-2 sm:gap-5 text-sm">
      {/* Always visible links */}
      {publicLinks.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`font-medium transition-colors ${
              isActive
                ? 'text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {link.label}
          </Link>
        );
      })}

      {/* Authenticated vs Guest controls */}
      {user ? (
        <>
          <Link
            href={user.role === 'admin' ? '/admin' : '/dashboard'}
            className={`font-medium transition-colors ${
              pathname === '/dashboard' || pathname === '/admin'
                ? 'text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {user.role === 'admin' ? 'Admin' : 'Dashboard'}
          </Link>

          <span className="hidden md:inline-block text-xs text-neutral-500 border-l border-neutral-200 pl-3">
            Hi, <strong className="text-neutral-800">{user.name.split(' ')[0]}</strong>
          </span>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-lg border border-neutral-300 hover:border-neutral-900 text-neutral-800 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Log out
          </button>
        </>
      ) : (
        <div className="flex items-center gap-2 sm:gap-3 pl-1">
          <Link
            href="/login"
            className={`font-medium transition-colors ${
              pathname === '/login'
                ? 'text-neutral-900 underline decoration-[#FFC72C] decoration-2 underline-offset-4'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="px-3.5 py-1.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-xs sm:text-sm transition-colors shadow-2xs"
          >
            Sign Up
          </Link>
        </div>
      )}
    </nav>
  );
}