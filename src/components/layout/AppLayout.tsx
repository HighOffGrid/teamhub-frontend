import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Building2, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const orgSectionPaths = ["/organizations", "/projects", "/tasks", "/members"];

export function AppLayout({ children }: { children: ReactNode }) {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();

    const isDashboard = pathname === "/dashboard";
    const isOrgSection = orgSectionPaths.some((path) =>
        pathname.startsWith(path)
    );

    const linkClass = (active: boolean) =>
        `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition ${active
            ? "bg-stone-800 font-medium text-white"
            : "text-stone-400 hover:bg-stone-800/60 hover:text-stone-100"
        }`;

    return (
        <div className="flex min-h-screen bg-stone-100 text-stone-900">
            <aside className="flex w-60 shrink-0 flex-col bg-stone-900 px-4 py-6">
                <div className="mb-8 px-3">
                    <p className="text-lg font-semibold tracking-tight text-white">
                        TeamHub
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                        Projetos e equipes
                    </p>
                </div>

                <nav className="space-y-1">
                    <Link to="/dashboard" className={linkClass(isDashboard)}>
                        <LayoutDashboard size={16} strokeWidth={1.75} />
                        Painel
                    </Link>
                    <Link to="/organizations" className={linkClass(isOrgSection)}>
                        <Building2 size={16} strokeWidth={1.75} />
                        Organizações
                    </Link>
                </nav>

                <div className="mt-auto border-t border-stone-800 px-3 pt-5">
                    <p className="truncate text-sm text-stone-300">{user?.email}</p>
                    <button
                        onClick={logout}
                        className="mt-2 flex items-center gap-2 text-sm text-stone-500 transition hover:text-stone-200"
                    >
                        <LogOut size={14} strokeWidth={1.75} />
                        Sair
                    </button>
                </div>
            </aside>

            <main className="min-w-0 flex-1 px-10 py-8">{children}</main>
        </div>
    );
}