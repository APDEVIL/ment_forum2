import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { MobileNav } from "./MobileNav";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Main application shell used by (app)/layout.tsx.
 * Desktop: persistent sidebar on the left + top navbar + scrollable main area.
 * Mobile: top navbar + bottom sheet nav, no sidebar.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[var(--surface-0)]">
      {/* Sidebar — hidden on mobile */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col xl:w-72">
        <Sidebar />
      </aside>

      {/* Right panel: navbar + page content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />

        <main
          id="main-content"
          className="flex-1 px-4 py-6 md:px-6 lg:px-8"
          tabIndex={-1}
        >
          <div className="mx-auto max-w-4xl">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
}