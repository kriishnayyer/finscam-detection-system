import { Link, NavLink } from "react-router-dom";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Live Monitoring", to: "/monitor" },
  { label: "Dashboard", to: "/dashboard" },
];

export function AppShell({ children }) {
  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <header className="glass-panel sticky top-4 z-20 mb-8 flex items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-lg font-bold text-white">
              VS
            </div>
            <div>
              <h1 className="text-lg font-bold text-ink">Voice Scam Detector</h1>
            </div>
          </Link>
          <nav className="hidden gap-2 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-ink text-white" : "text-ink/70 hover:bg-white/70"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
