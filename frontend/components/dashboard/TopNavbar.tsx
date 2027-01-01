"use client";

import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import WebOutlinedIcon from "@mui/icons-material/WebOutlined";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { useDashboardTheme } from "@/context/DashboardThemeContext";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { DASHBOARD_PALETTES } from "@/theme/theme";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Overview",
  profile: "My Profile",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  experience: "Experience",
  "social-links": "Social Links",
  portfolio: "Portfolio Editor",
  themes: "Themes",
  analytics: "Analytics",
  settings: "Settings",
};

export function TopNavbar({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const { paletteId, setPaletteId } = useDashboardTheme();

  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const [notifAnchor, setNotifAnchor] = useState<HTMLElement | null>(null);
  const [paletteAnchor, setPaletteAnchor] = useState<HTMLElement | null>(null);

  const segments = pathname.split("/").filter(Boolean);
  const isPublished = Boolean(user?.profile?.portfolio?.isPublished);

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleOpenProfile = (event: MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const handleOpenNotif = (event: MouseEvent<HTMLElement>) => {
    setNotifAnchor(event.currentTarget);
  };

  const handleLogout = async () => {
    setProfileAnchor(null);
    await logout();
    showToast("Signed out successfully", "info");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#070B19]/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <IconButton
          aria-label="Open navigation menu"
          onClick={onOpenMobileMenu}
          className="text-slate-300 lg:hidden"
          size="small"
        >
          <MenuIcon />
        </IconButton>

        <Breadcrumbs aria-label="breadcrumb" className="text-sm">
          {segments.map((segment, index) => {
            const href = `/${segments.slice(0, index + 1).join("/")}`;
            const label = SEGMENT_LABELS[segment] ?? segment;
            const isLast = index === segments.length - 1;

            return isLast ? (
              <span key={href} className="font-medium text-slate-100">
                {label}
              </span>
            ) : (
              <Link
                key={href}
                href={href}
                className="text-slate-400 transition-colors hover:text-slate-200"
              >
                {label}
              </Link>
            );
          })}
        </Breadcrumbs>
      </div>

      <div className="flex items-center gap-2">
        <IconButton
          aria-label="Dashboard color theme"
          onClick={(e) => setPaletteAnchor(e.currentTarget)}
          size="small"
          className="text-slate-300 hover:text-white"
        >
          <PaletteOutlinedIcon fontSize="small" />
        </IconButton>

        <Menu
          anchorEl={paletteAnchor}
          open={Boolean(paletteAnchor)}
          onClose={() => setPaletteAnchor(null)}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          slotProps={{ paper: { sx: { width: 220, mt: 1 } } }}
        >
          <div className="px-4 py-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Color Theme
            </p>
          </div>
          <Divider />
          {DASHBOARD_PALETTES.map((preset) => (
            <MenuItem
              key={preset.id}
              selected={paletteId === preset.id}
              onClick={() => {
                setPaletteId(preset.id);
                setPaletteAnchor(null);
                showToast(`Switched to ${preset.name}`, "info");
              }}
            >
              <span
                className="mr-3 inline-block h-3.5 w-3.5 rounded-full ring-1 ring-white/30"
                style={{ backgroundColor: preset.primary }}
              />
              <span className="text-sm">{preset.name}</span>
            </MenuItem>
          ))}
        </Menu>

        <IconButton
          aria-label="Notifications"
          onClick={handleOpenNotif}
          size="small"
          className="text-slate-300 hover:text-white"
        >
          <Badge color="primary" variant="dot" invisible={isPublished}>
            <NotificationsNoneOutlinedIcon fontSize="small" />
          </Badge>
        </IconButton>

        <Menu
          anchorEl={notifAnchor}
          open={Boolean(notifAnchor)}
          onClose={() => setNotifAnchor(null)}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          slotProps={{ paper: { sx: { width: 300, mt: 1 } } }}
        >
          <div className="px-4 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Workspace Status
            </p>
          </div>
          <Divider />
          <MenuItem
            onClick={() => {
              setNotifAnchor(null);
              router.push("/dashboard/portfolio");
            }}
            sx={{ whiteSpace: "normal", py: 1.5 }}
          >
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-slate-100">
                {isPublished
                  ? "Portfolio is published"
                  : "Portfolio is currently a draft"}
              </p>
              <p className="text-[11px] text-slate-400">
                {isPublished
                  ? `Live slug: /${user?.profile?.portfolio?.slug}`
                  : "Open Portfolio Editor to review and publish when ready."}
              </p>
            </div>
          </MenuItem>
        </Menu>

        <IconButton
          aria-label="User menu"
          onClick={handleOpenProfile}
          size="small"
          className="ml-1"
        >
          <Avatar
            src={user?.profile?.avatar ?? undefined}
            alt={user?.name ?? "User"}
            sx={{ width: 32, height: 32, bgcolor: "#7C3AED", fontSize: "0.75rem" }}
          >
            {initials}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={profileAnchor}
          open={Boolean(profileAnchor)}
          onClose={() => setProfileAnchor(null)}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          slotProps={{ paper: { sx: { width: 220, mt: 1 } } }}
        >
          <div className="px-4 py-2.5">
            <p className="truncate text-sm font-semibold text-slate-100">
              {user?.name}
            </p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <Divider />
          <MenuItem
            onClick={() => {
              setProfileAnchor(null);
              router.push("/dashboard/profile");
            }}
          >
            <ListItemIcon>
              <PersonOutlinedIcon fontSize="small" />
            </ListItemIcon>
            My Profile
          </MenuItem>
          <MenuItem
            onClick={() => {
              setProfileAnchor(null);
              router.push("/dashboard/portfolio");
            }}
          >
            <ListItemIcon>
              <WebOutlinedIcon fontSize="small" />
            </ListItemIcon>
            Portfolio Editor
          </MenuItem>
          <MenuItem
            onClick={() => {
              setProfileAnchor(null);
              router.push("/dashboard/settings");
            }}
          >
            <ListItemIcon>
              <SettingsOutlinedIcon fontSize="small" />
            </ListItemIcon>
            Settings
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => void handleLogout()}>
            <ListItemIcon>
              <LogoutOutlinedIcon fontSize="small" color="error" />
            </ListItemIcon>
            <span className="text-rose-400">Log out</span>
          </MenuItem>
        </Menu>
      </div>
    </header>
  );
}
