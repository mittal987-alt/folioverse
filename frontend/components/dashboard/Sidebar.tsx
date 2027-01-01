"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CodeIcon from "@mui/icons-material/Code";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import WebOutlinedIcon from "@mui/icons-material/WebOutlined";
import WorkOutlinedIcon from "@mui/icons-material/WorkOutlined";
import FormatQuoteOutlinedIcon from "@mui/icons-material/FormatQuoteOutlined";
import Avatar from "@mui/material/Avatar";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";

export const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: DashboardOutlinedIcon },
  { label: "My Profile", href: "/dashboard/profile", icon: PersonOutlinedIcon },
  { label: "Projects", href: "/dashboard/projects", icon: FolderOpenOutlinedIcon },
  { label: "Skills", href: "/dashboard/skills", icon: CodeIcon },
  { label: "Education", href: "/dashboard/education", icon: SchoolOutlinedIcon },
  { label: "Experience", href: "/dashboard/experience", icon: WorkOutlinedIcon },
  { label: "Social Links", href: "/dashboard/social-links", icon: ShareOutlinedIcon },
  { label: "Portfolio Editor", href: "/dashboard/portfolio", icon: WebOutlinedIcon },
  { label: "Themes", href: "/dashboard/themes", icon: PaletteOutlinedIcon },
  { label: "3D Studio", href: "/dashboard/editor", icon: AutoAwesomeIcon },
  { label: "Resume Parser", href: "/dashboard/resume", icon: DescriptionOutlinedIcon },
  { label: "AI Assistant", href: "/dashboard/ai-assistant", icon: AutoAwesomeIcon },
  { label: "QR Code", href: "/dashboard/qr-code", icon: QrCode2OutlinedIcon },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChartOutlinedIcon },
  { label: "Contact Inbox", href: "/dashboard/inbox", icon: EmailOutlinedIcon },
  { label: "Testimonials", href: "/dashboard/testimonials", icon: FormatQuoteOutlinedIcon },
  { label: "Settings", href: "/dashboard/settings", icon: SettingsOutlinedIcon },
] as const;

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully", "info");
    router.replace("/login");
  };

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between bg-[#0B1124] text-slate-200">
      <div>
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600/25 text-violet-300 ring-1 ring-violet-500/40">
              <AutoAwesomeIcon fontSize="small" />
            </span>
            {!collapsed && (
              <span className="truncate text-base font-bold tracking-tight text-white">
                FolioVerse 3D
              </span>
            )}
          </Link>

          {onToggleCollapse && (
            <IconButton
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={onToggleCollapse}
              size="small"
              className="text-slate-400 hover:text-white"
            >
              {collapsed ? (
                <ChevronRightIcon fontSize="small" />
              ) : (
                <ChevronLeftIcon fontSize="small" />
              )}
            </IconButton>
          )}
        </div>

        {/* Navigation links */}
        <nav aria-label="Dashboard navigation" className="space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            const linkEl = (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-violet-600/20 text-violet-200 ring-1 ring-violet-500/40"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                } ${collapsed ? "justify-center px-2" : ""}`}
              >
                <Icon
                  fontSize="small"
                  className={
                    isActive
                      ? "text-violet-300"
                      : "text-slate-400 group-hover:text-slate-200"
                  }
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );

            return collapsed ? (
              <Tooltip key={item.href} title={item.label} placement="right">
                {linkEl}
              </Tooltip>
            ) : (
              linkEl
            );
          })}
        </nav>
      </div>

      {/* User summary & logout */}
      <div className="border-t border-slate-800/80 p-3">
        <div
          className={`flex items-center gap-3 rounded-xl bg-slate-900/60 p-2.5 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <Avatar
            src={user?.profile?.avatar ?? undefined}
            alt={user?.name ?? "User"}
            sx={{ width: 34, height: 34, bgcolor: "#7C3AED", fontSize: "0.8rem" }}
          >
            {initials}
          </Avatar>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-100">
                {user?.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                @{user?.profile?.username ?? "user"}
              </p>
            </div>
          )}
          {!collapsed && (
            <Tooltip title="Log out">
              <IconButton
                aria-label="Log out"
                onClick={() => void handleLogout()}
                size="small"
                className="text-slate-400 hover:text-rose-400"
              >
                <LogoutOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </div>

        {collapsed && (
          <Tooltip title="Log out" placement="right">
            <IconButton
              aria-label="Log out"
              onClick={() => void handleLogout()}
              size="small"
              className="mt-2 w-full text-slate-400 hover:text-rose-400"
            >
              <LogoutOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-800/80 transition-all duration-200 lg:block ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      <Drawer
        open={mobileOpen}
        onClose={onCloseMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", lg: "none" },
          "& .MuiDrawer-paper": {
            width: 264,
            backgroundColor: "#0B1124",
            borderRight: "1px solid rgba(148, 163, 184, 0.16)",
          },
        }}
      >
        <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
      </Drawer>
    </>
  );
}
