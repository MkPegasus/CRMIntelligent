import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { taskService } from "@/lib/services";
import { useCrmStore } from "@/store/crmStore";
import type { UserRole } from "@/types";
import {
  LayoutDashboard,
  Users,
  Contact,
  Kanban,
  MessageSquare,
  CheckSquare,
  BarChart3,
  Sparkles,
  Settings,
  UserCog,
  ChevronLeft,
  ChevronRight,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavItemConfig {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  badge?: number;
}

const navItems: NavItemConfig[] = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "Leads",
    path: "/leads",
    icon: Users,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "Pipeline",
    path: "/pipeline",
    icon: Kanban,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "Contacts",
    path: "/contacts",
    icon: Contact,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "Interactions",
    path: "/interactions",
    icon: MessageSquare,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "Tasks",
    path: "/tasks",
    icon: CheckSquare,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: BarChart3,
    roles: ["manager", "admin"],
  },
  {
    label: "AI Assistant",
    path: "/ai-assistant",
    icon: Sparkles,
    roles: ["sales_rep", "manager", "admin"],
  },
  {
    label: "User Management",
    path: "/users",
    icon: UserCog,
    roles: ["admin"],
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
    roles: ["admin"],
  },
];

export function Sidebar() {
  const { user } = useAuth();
  const { sidebarCollapsed, toggleSidebar } = useCrmStore();
  const location = useLocation();

  if (!user) return null;

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(user.role),
  );
  const [pendingTasksCount, setPendingTasksCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    taskService
      .getAll()
      .then((res) => {
        const count = res.data.filter(
          (t: any) => t.statut !== "completed" && t.statut !== "fait",
        ).length;
        setPendingTasksCount(count);
      })
      .catch(() => {});
  }, [user]);

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen flex-col bg-sidebar text-sidebar-foreground transition-all duration-300",
          sidebarCollapsed ? "w-16" : "w-64",
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
                <Zap className="h-5 w-5 text-sidebar-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">IntelliCRM</span>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
              <Zap className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            const navLink = (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    isActive && "text-sidebar-primary",
                  )}
                />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1.5 text-xs font-medium text-sidebar-primary-foreground">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );

            if (sidebarCollapsed) {
              return (
                <Tooltip key={item.path}>
                  <TooltipTrigger asChild>{navLink}</TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="flex items-center gap-2"
                  >
                    {item.label}
                    {item.path === "/tasks" && pendingTasksCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1.5 text-xs font-medium text-sidebar-primary-foreground">
                        {pendingTasksCount}
                      </span>
                    )}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return navLink;
          })}
        </nav>

        {/* Collapse Toggle */}
        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className={cn(
              "w-full justify-center text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              !sidebarCollapsed && "justify-start",
            )}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 mr-2" />
                <span>Collapse</span>
              </>
            )}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
