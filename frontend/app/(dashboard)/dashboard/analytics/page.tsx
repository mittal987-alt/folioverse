"use client";

import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import ContactMailOutlinedIcon from "@mui/icons-material/ContactMailOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import {
  analyticsService,
  type AnalyticsFilter,
  type AnalyticsOverview,
  type AnalyticsRange,
} from "@/services/analytics.service";
import { extractApiErrorMessage } from "@/utils/api-error";

const SOURCE_COLORS = ["#8b5cf6", "#38bdf8", "#34d399", "#f59e0b", "#f472b6"];
const rangeOptions: Array<{ value: AnalyticsRange | "custom"; label: string }> = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "custom", label: "Custom range" },
];

export default function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange | "custom">("30");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [appliedFilter, setAppliedFilter] = useState<AnalyticsFilter>({ range: "30" });
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [views, setViews] = useState<Array<{ date: string; views: number }>>([]);
  const [sources, setSources] = useState<Array<{ source: string; visits: number }>>([]);
  const [projects, setProjects] = useState<Array<{ projectId: string | null; title: string; clicks: number }>>([]);
  const [devices, setDevices] = useState<Array<{ device: string; visits: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async (filter: AnalyticsFilter) => {
    const [overviewData, viewData, sourceData, projectData, deviceData] = await Promise.all([
      analyticsService.getOverview(filter),
      analyticsService.getViews(filter),
      analyticsService.getSources(filter),
      analyticsService.getProjects(filter),
      analyticsService.getDevices(filter),
    ]);
    return { overviewData, viewData, sourceData, projectData, deviceData };
  }, []);

  const applyData = useCallback((data: Awaited<ReturnType<typeof fetchData>>) => {
    setOverview(data.overviewData);
    setViews(data.viewData.views);
    setSources(data.sourceData.sources);
    setProjects(data.projectData.projects);
    setDevices(data.deviceData.devices);
  }, []);

  const loadData = useCallback(async (filter: AnalyticsFilter) => {
    setLoading(true);
    setError(null);
    try {
      applyData(await fetchData(filter));
      setLastUpdated(new Date());
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not load portfolio analytics."));
    } finally {
      setLoading(false);
    }
  }, [applyData, fetchData]);

  useEffect(() => {
    let active = true;
    fetchData(appliedFilter)
      .then((data) => {
        if (active) {
          applyData(data);
          setLastUpdated(new Date());
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(extractApiErrorMessage(reason, "Could not load portfolio analytics."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [appliedFilter, applyData, fetchData]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      fetchData(appliedFilter)
        .then((data) => {
          applyData(data);
          setLastUpdated(new Date());
        })
        .catch((reason: unknown) => {
          setError(extractApiErrorMessage(reason, "Could not refresh portfolio analytics."));
        });
    }, 30_000);

    return () => window.clearInterval(interval);
  }, [appliedFilter, applyData, fetchData]);

  const applyRange = () => {
    if (range === "custom") {
      if (!from || !to || from > to) {
        setError("Choose a valid start and end date.");
        return;
      }
      setAppliedFilter({ from, to });
    } else {
      setAppliedFilter({ range });
    }
    setLoading(true);
  };

  const metrics = overview?.metrics;
  const viewTotal = views.reduce((total, item) => total + item.views, 0);
  const trafficTotal = sources.reduce((total, item) => total + item.visits, 0);
  const projectTotal = projects.reduce((total, item) => total + item.clicks, 0);
  const deviceTotal = devices.reduce((total, item) => total + item.visits, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-violet-300">Real event data</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Portfolio analytics</h1>
          <p className="mt-2 text-sm text-slate-400">
            Visitors are approximate counts of opted-in browsers, not verified people.
            {lastUpdated
              ? ` Updated ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}.`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <TextField
            select
            size="small"
            label="Time range"
            value={range}
            onChange={(event) => setRange(event.target.value as AnalyticsRange | "custom")}
            sx={{ minWidth: 170 }}
          >
            {rangeOptions.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
          </TextField>
          {range === "custom" && (
            <>
              <TextField size="small" type="date" label="From" value={from} onChange={(event) => setFrom(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
              <TextField size="small" type="date" label="To" value={to} onChange={(event) => setTo(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            </>
          )}
          <Button variant="outlined" onClick={applyRange} disabled={loading}>Apply</Button>
          <Button
            variant="outlined"
            startIcon={<RefreshOutlinedIcon />}
            onClick={() => void loadData(appliedFilter)}
            disabled={loading}
          >
            Refresh
          </Button>
        </div>
      </header>

      {error && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void loadData(appliedFilter)}>Retry</Button>}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => <Skeleton key={item} variant="rounded" height={112} />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard label="Portfolio views" value={metrics?.totalViews ?? 0} icon={<VisibilityOutlinedIcon fontSize="small" />} accent="violet" />
            <StatsCard label="Unique browsers" value={metrics?.uniqueVisitors ?? 0} subtitle="Consent-based, approximate" icon={<BarChartOutlinedIcon fontSize="small" />} accent="sky" />
            <StatsCard label="Project clicks" value={metrics?.projectClicks ?? 0} icon={<FolderOpenOutlinedIcon fontSize="small" />} accent="emerald" />
            <StatsCard label="QR visits" value={metrics?.qrVisits ?? 0} icon={<QrCode2OutlinedIcon fontSize="small" />} accent="amber" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard label="Visitors today" value={metrics?.dailyVisitors ?? 0} icon={<VisibilityOutlinedIcon fontSize="small" />} accent="sky" />
            <StatsCard label="Visitors this month" value={metrics?.monthlyVisitors ?? 0} icon={<BarChartOutlinedIcon fontSize="small" />} accent="violet" />
            <StatsCard label="Resume downloads" value={metrics?.resumeDownloads ?? 0} icon={<FolderOpenOutlinedIcon fontSize="small" />} accent="amber" />
            <StatsCard label="Contact clicks" value={metrics?.contactClicks ?? 0} icon={<ContactMailOutlinedIcon fontSize="small" />} accent="emerald" />
          </div>
        </>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Daily portfolio views" description="Views are recorded only after visitor consent.">
          {loading ? <ChartSkeleton /> : viewTotal === 0 ? <EmptyChart text="No portfolio views in this period yet." /> : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={views} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(value: string) => value.slice(5)} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }} />
                <Line type="monotone" dataKey="views" name="Views" stroke="#a78bfa" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Traffic sources" description="Referrers are grouped into broad categories.">
          {loading ? <ChartSkeleton /> : trafficTotal === 0 ? <EmptyChart text="Traffic source data will appear after consented visits." /> : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sources} dataKey="visits" nameKey="source" cx="50%" cy="50%" outerRadius={100} innerRadius={55} paddingAngle={3}>
                  {sources.map((entry, index) => <Cell key={entry.source} fill={SOURCE_COLORS[index % SOURCE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          {!loading && trafficTotal > 0 && <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-400">{sources.map((entry, index) => <span key={entry.source} className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: SOURCE_COLORS[index % SOURCE_COLORS.length] }} />{entry.source} · {entry.visits}</span>)}</div>}
        </ChartCard>

        <ChartCard title="Project engagement" description="Clicks recorded from project cards or links.">
          {loading ? <ChartSkeleton /> : projectTotal === 0 ? <EmptyChart text="No project clicks recorded in this period." /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projects} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="title" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }} />
                <Bar dataKey="clicks" name="Clicks" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Device categories" description="Device type is a coarse user-agent category.">
          {loading ? <ChartSkeleton /> : deviceTotal === 0 ? <EmptyChart text="No device data recorded in this period." /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={devices} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="device" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }} />
                <Bar dataKey="visits" name="Visits" fill="#34d399" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
      {!loading && !metrics && (
        <Alert severity="info">Publish a portfolio to start receiving analytics.</Alert>
      )}
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card elevation={0}>
      <CardContent className="space-y-2 p-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <div className="h-64 min-w-0">{children}</div>
      </CardContent>
    </Card>
  );
}

function ChartSkeleton() {
  return <Skeleton variant="rounded" height="100%" />;
}

function EmptyChart({ text }: { text: string }) {
  return <div className="flex h-full items-center justify-center px-6 text-center text-sm text-slate-500">{text}</div>;
}
