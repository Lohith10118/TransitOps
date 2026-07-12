import { Outlet, Link } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { Zap } from "lucide-react";

export function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-base">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar — matches pages.png header */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-hairline bg-surface px-6">
          <span className="text-xs text-text-muted">
            Person: <span className="font-semibold text-text">{user?.name?.split(" ")[0] ?? "K"}</span>
          </span>
          <div className="flex items-center gap-3">
            {(user?.role === "Fleet Manager" || user?.role === "Driver") && (
              <Link
                to="/trips"
                className="flex items-center gap-1.5 rounded-lg bg-amber px-3 py-1.5 text-xs font-semibold text-base shadow hover:bg-amber/90 transition-colors"
              >
                <Zap className="h-3.5 w-3.5" />
                Dispatch
              </Link>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

