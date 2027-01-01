"use client";

import AddIcon from "@mui/icons-material/Add";
import CodeIcon from "@mui/icons-material/Code";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { SkillDialog } from "@/components/skills/SkillDialog";
import { useToast } from "@/context/ToastContext";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { skillService, type UpsertSkillPayload } from "@/services/skill.service";
import type { Skill } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import { SKILL_CATEGORIES } from "@/validators/dashboard.validator";

export default function SkillsPage() {
  const { showToast } = useToast();

  const {
    data: skillsData,
    loading,
    error,
    reload: loadSkills,
  } = useAsyncResource(
    async () => (await skillService.list()).skills,
    "Failed to load skills",
  );
  const skills = useMemo(() => skillsData ?? [], [skillsData]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [deletingSkill, setDeletingSkill] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredSkills = useMemo(() => {
    const query = search.trim().toLowerCase();
    return skills.filter((skill) => {
      const matchesCategory =
        categoryFilter === "all" || skill.category === categoryFilter;
      const matchesQuery =
        !query ||
        skill.name.toLowerCase().includes(query) ||
        skill.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [skills, search, categoryFilter]);

  const handleSaveSkill = async (payload: UpsertSkillPayload, skillId?: string) => {
    if (skillId) {
      await skillService.update(skillId, payload);
      showToast("Skill updated successfully", "success");
    } else {
      await skillService.create(payload);
      showToast("Skill added successfully", "success");
    }
    await loadSkills();
  };

  const handleDeleteSkill = async () => {
    if (!deletingSkill) return;
    setDeleting(true);
    try {
      await skillService.remove(deletingSkill.id);
      showToast("Skill deleted", "success");
      setDeletingSkill(null);
      await loadSkills();
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to delete skill"), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">Skills</h1>
          <p className="text-sm text-slate-400">
            {skills.length} skills organized by engineering domain.
          </p>
        </div>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingSkill(null);
            setDialogOpen(true);
          }}
        >
          Add Skill
        </Button>
      </div>

      <Card elevation={0}>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-12">
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            size="small"
            className="sm:col-span-7"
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

          <FormControl size="small" className="sm:col-span-5">
            <InputLabel>Category</InputLabel>
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>
              {SKILL_CATEGORIES.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadSkills()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rounded" height={124} />
          ))}
        </div>
      ) : filteredSkills.length === 0 ? (
        <EmptyState
          icon={<CodeIcon />}
          title={skills.length === 0 ? "No skills added yet" : "No matching skills"}
          description={
            skills.length === 0
              ? "Add at least 3 skills to boost your profile completion score."
              : "Try clearing your search or category filter."
          }
          actionLabel="Add Skill"
          onAction={() => {
            setEditingSkill(null);
            setDialogOpen(true);
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((skill) => (
            <Card key={skill.id} elevation={0}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      {skill.name}
                    </h3>
                    <Chip
                      label={skill.category}
                      size="small"
                      variant="outlined"
                      sx={{ mt: 0.75, fontSize: "0.7rem", height: 22 }}
                    />
                  </div>
                  <div className="flex items-center gap-0.5">
                    <IconButton
                      size="small"
                      aria-label={`Edit ${skill.name}`}
                      onClick={() => {
                        setEditingSkill(skill);
                        setDialogOpen(true);
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label={`Delete ${skill.name}`}
                      onClick={() => setDeletingSkill(skill)}
                    >
                      <DeleteOutlinedIcon fontSize="small" />
                    </IconButton>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Proficiency</span>
                    <span className="font-medium text-violet-300">
                      {skill.proficiency}%
                    </span>
                  </div>
                  <LinearProgress
                    variant="determinate"
                    value={skill.proficiency}
                    sx={{ height: 6, borderRadius: 999 }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <SkillDialog
        open={dialogOpen}
        skill={editingSkill}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveSkill}
      />

      <ConfirmDialog
        open={Boolean(deletingSkill)}
        title="Delete Skill"
        description={`Remove "${deletingSkill?.name ?? ""}" from your profile?`}
        loading={deleting}
        onClose={() => setDeletingSkill(null)}
        onConfirm={handleDeleteSkill}
      />
    </div>
  );
}
