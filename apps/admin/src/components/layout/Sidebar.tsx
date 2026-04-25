'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clsx } from 'clsx';

const NAV = [
  { href: '/dashboard',  label: 'Dashboard',   icon: '▦' },
  { href: '/discos',     label: 'Discos',       icon: '◉' },
  { href: '/categorias', label: 'Categorias',   icon: '≡' },
  { href: '/config',     label: 'Configurações',icon: '⚙' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <aside className="w-56 min-h-screen bg-near-black border-r border-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-border">
        <span className="font-display font-black text-lg tracking-tight">
          rasta<span className="text-muted font-light">.admin</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4">
        {NAV.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-6 py-3 text-sm transition-colors',
                active
                  ? 'text-white bg-mid border-r-2 border-white'
                  : 'text-muted hover:text-light-muted hover:bg-dark'
              )}
            >
              <span className="text-base w-4 text-center">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-6 py-5 border-t border-border">
        <button
          onClick={handleLogout}
          className="text-xs text-muted hover:text-white transition-colors tracking-widest uppercase"
        >
          Sair
        </button>
      </div>
    </aside>
  );
}
