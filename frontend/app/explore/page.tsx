"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import LaunchIcon from "@mui/icons-material/Launch";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SearchIcon from "@mui/icons-material/Search";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Pagination from "@mui/material/Pagination";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { portfolioService } from "@/services/portfolio.service";
import { extractApiErrorMessage } from "@/utils/api-error";

type ExploreResponse = Awaited<ReturnType<typeof portfolioService.explorePublic>>;

export default function ExplorePortfoliosPage() {
  const [data, setData] = useState<ExploreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    portfolioService
      .explorePublic({
        page,
        limit: 12,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      })
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Could not load published portfolios."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, debouncedSearch]);

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-50">
      <header className="border-b border-slate-800/80 bg-[#070B19]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-white">
            <AutoAwesomeIcon fontSize="small" className="text-violet-400" />
            <span>FolioVerse 3D</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button component={Link} href="/login" size="small" color="inherit">
              Sign In
            </Button>
            <Button component={Link} href="/register" size="small" variant="contained">
              Create Portfolio
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
            Community Showcase
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Explore Developer Portfolios
          </h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Discover published 2D and 3D developer portfolios built on FolioVerse.
          </p>
        </div>

        <TextField
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by developer name, @username, headline, location, or skill..."
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" className="text-slate-400" />
                </InputAdornment>
              ),
            },
          }}
        />

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Skeleton key={item} variant="rounded" height={210} />
            ))}
          </div>
        ) : !data || data.portfolios.length === 0 ? (
          <Card elevation={0} className="border-dashed">
            <CardContent className="py-14 text-center">
              <p className="text-base font-semibold text-slate-100">
                No published portfolios found
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {debouncedSearch
                  ? "Try a different search term or skill."
                  : "Be the first to publish your FolioVerse portfolio!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.portfolios.map((item) => {
                const initials = item.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <Card
                    key={item.username}
                    elevation={0}
                    className="flex flex-col transition-colors hover:border-violet-500/50"
                  >
                    <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <Avatar
                            src={item.avatar ?? undefined}
                            alt={item.name}
                            sx={{ width: 46, height: 46, bgcolor: "#7C3AED" }}
                          >
                            {initials}
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <h2 className="truncate text-base font-semibold text-slate-100">
                              {item.name}
                            </h2>
                            <p className="truncate text-xs text-violet-300">
                              @{item.username}
                            </p>
                          </div>
                        </div>

                        {item.headline && (
                          <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
                            {item.headline}
                          </p>
                        )}

                        {item.location && (
                          <p className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <LocationOnOutlinedIcon fontSize="inherit" />
                            {item.location}
                          </p>
                        )}

                        {item.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {item.skills.map((skill) => (
                              <Chip
                                key={skill.id}
                                label={skill.name}
                                size="small"
                                variant="outlined"
                                sx={{ height: 22, fontSize: "0.7rem" }}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                          <FolderOpenOutlinedIcon fontSize="inherit" />
                          {item.projectCount} projects
                        </span>
                        <Button
                          component={Link}
                          href={`/u/${item.username}`}
                          size="small"
                          endIcon={<LaunchIcon fontSize="inherit" />}
                        >
                          View Portfolio
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {data.pagination.totalPages > 1 && (
              <div className="flex justify-center pt-2">
                <Pagination
                  count={data.pagination.totalPages}
                  page={page}
                  onChange={(_e, val) => setPage(val)}
                  color="primary"
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
