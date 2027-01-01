"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Chip from "@mui/material/Chip";
import { useEffect, useState } from "react";
import { aiAssistantService, type AISuggestion, type ContentSuggestion, type HeadlineSuggestion, type ProjectSuggestion, type SkillsSuggestion } from "@/services/ai-assistant.service";
import { experienceService } from "@/services/experience.service";
import { profileService } from "@/services/profile.service";
import { projectService } from "@/services/project.service";
import type { Experience, ProfileDetails, Project } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";

const TABS = ["Profile", "Project", "Experience", "Skills", "Portfolio content"] as const;
type TabName = (typeof TABS)[number];

export default function AIAssistantPage() {
  const [profile, setProfile] = useState<ProfileDetails | null>(null);
  const [tab, setTab] = useState<TabName>("Profile");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [bio, setBio] = useState("");
  const [headline, setHeadline] = useState("");
  const [bioSuggestion, setBioSuggestion] = useState<AISuggestion | null>(null);
  const [headlineSuggestion, setHeadlineSuggestion] = useState<HeadlineSuggestion | null>(null);
  const [projectId, setProjectId] = useState("");
  const [projectFacts, setProjectFacts] = useState("");
  const [projectRole, setProjectRole] = useState("");
  const [projectSuggestion, setProjectSuggestion] = useState<ProjectSuggestion | null>(null);
  const [experienceId, setExperienceId] = useState("");
  const [experienceDescription, setExperienceDescription] = useState("");
  const [experienceSuggestion, setExperienceSuggestion] = useState<AISuggestion | null>(null);
  const [skillsSuggestion, setSkillsSuggestion] = useState<SkillsSuggestion | null>(null);
  const [contentSuggestion, setContentSuggestion] = useState<ContentSuggestion | null>(null);

  useEffect(() => {
    let active = true;
    profileService.getProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setBio(data.bio ?? "");
        setHeadline(data.headline ?? "");
        setProjectId(data.projects[0]?.id ?? "");
        setExperienceId(data.experience[0]?.id ?? "");
        setExperienceDescription(data.experience[0]?.description ?? "");
      })
      .catch((reason: unknown) => {
        if (active) setError(extractApiErrorMessage(reason, "Could not load profile facts."));
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => { active = false; };
  }, []);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "AI request failed. Check provider configuration and try again."));
    } finally {
      setBusy(false);
    }
  };

  const applyProfile = async (payload: { bio?: string; headline?: string }) => {
    const updated = await profileService.updateProfile(payload);
    setProfile(updated);
    setBio(updated.bio ?? "");
    setHeadline(updated.headline ?? "");
    setNotice("Approved suggestion saved to your profile.");
  };

  const selectedProject: Project | undefined = profile?.projects.find(({ id }) => id === projectId);
  const selectedExperience: Experience | undefined = profile?.experience.find(({ id }) => id === experienceId);

  const generateBio = () => run(async () => {
    setBioSuggestion(await aiAssistantService.improveBio(bio));
  });
  const generateHeadline = () => run(async () => {
    const facts = [
      ...(profile?.skills.map(({ name }) => name) ?? []),
      ...(profile?.projects.map(({ title }) => title) ?? []),
      ...(profile?.experience.map(({ position }) => position) ?? []),
    ].filter((value): value is string => Boolean(value?.trim()));
    if (facts.length === 0) throw new Error("Add profile facts before generating a headline.");
    setHeadlineSuggestion(await aiAssistantService.improveHeadline(facts, headline));
  });
  const generateProject = () => run(async () => {
    if (!selectedProject) throw new Error("Choose a project from your profile.");
    const technologies = selectedProject.techStack;
    const suggestion = await aiAssistantService.improveProject(
      selectedProject.title,
      technologies,
      projectFacts,
      projectRole,
    );
    setProjectSuggestion(suggestion);
  });
  const applyProject = () => run(async () => {
    if (!selectedProject || !projectSuggestion) return;
    await projectService.update(selectedProject.id, { description: projectSuggestion.description });
    setNotice("Approved project description saved.");
  });
  const generateExperience = () => run(async () => {
    if (!selectedExperience) throw new Error("Choose an experience entry from your profile.");
    setExperienceSuggestion(await aiAssistantService.improveExperience(
      selectedExperience.company,
      selectedExperience.position,
      experienceDescription,
    ));
  });
  const applyExperience = () => run(async () => {
    if (!selectedExperience || !experienceSuggestion) return;
    await experienceService.update(selectedExperience.id, {
      description: experienceSuggestion.suggestion,
    });
    setNotice("Approved experience description saved.");
  });
  const generateSkills = () => run(async () => {
    if (!profile) return;
    setSkillsSuggestion(await aiAssistantService.suggestSkills(
      profile.skills.map(({ name }) => name),
      profile.projects.flatMap(({ techStack }) => techStack),
      profile.projects.map(({ title, description }) => `${title}: ${description ?? ""}`),
    ));
  });
  const generateContent = () => run(async () => {
    if (!profile) return;
    setContentSuggestion(await aiAssistantService.suggestPortfolioContent(
      headline,
      bio,
      profile.skills.map(({ name }) => name),
      profile.projects.map(({ title }) => title),
      profile.experience.map(({ position, company }) => `${position} at ${company}`),
    ));
  });

  const requestButton = (label: string, handler: () => void) => (
    <Button
      variant="contained"
      onClick={handler}
      disabled={busy || loadingProfile}
      startIcon={busy ? <CircularProgress size={16} /> : <AutoAwesomeIcon />}
    >
      {label}
    </Button>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm font-medium text-violet-300">AI tools</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Profile assistant</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          Suggestions use only information you provide. Review every result; nothing is saved until you choose an explicit apply action.
        </p>
      </header>
      {error && <Alert severity="error">{error}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}

      <Card elevation={0}>
        <Tabs
          value={tab}
          onChange={(_event, value: TabName) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="AI assistant tools"
        >
          {TABS.map((item) => <Tab key={item} value={item} label={item} />)}
        </Tabs>
        <CardContent className="space-y-5 p-5 sm:p-6">
          {tab === "Profile" && (
            <div className="grid gap-6 md:grid-cols-2">
              <section className="space-y-3">
                <h2 className="font-semibold text-slate-100">Biography</h2>
                <TextField label="Your current biography" value={bio} onChange={(event) => setBio(event.target.value)} multiline minRows={5} fullWidth />
                {requestButton("Improve biography", () => void generateBio())}
                {bioSuggestion && (
                  <SuggestionCard
                    text={bioSuggestion.suggestion}
                    notes={bioSuggestion.notes}
                    onApply={() => void run(() => applyProfile({ bio: bioSuggestion.suggestion }))}
                    applyLabel="Approve and save biography"
                    busy={busy}
                  />
                )}
              </section>
              <section className="space-y-3">
                <h2 className="font-semibold text-slate-100">Professional headline</h2>
                <TextField label="Current headline" value={headline} onChange={(event) => setHeadline(event.target.value)} fullWidth />
                {requestButton("Generate headline", () => void generateHeadline())}
                {headlineSuggestion && (
                  <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-900/60 p-4">
                    <p className="font-medium text-slate-100">{headlineSuggestion.headline}</p>
                    <div className="flex flex-wrap gap-2">
                      {headlineSuggestion.alternatives.map((alternative) => (
                        <Chip key={alternative} label={alternative} onClick={() => setHeadlineSuggestion({ ...headlineSuggestion, headline: alternative })} />
                      ))}
                    </div>
                    <Button size="small" variant="outlined" disabled={busy} onClick={() => void run(() => applyProfile({ headline: headlineSuggestion.headline }))}>
                      Approve and save headline
                    </Button>
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === "Project" && (
            <section className="space-y-4">
              <h2 className="font-semibold text-slate-100">Project description</h2>
              {profile?.projects.length ? (
                <FormControl fullWidth>
                  <InputLabel id="ai-project-label">Project</InputLabel>
                  <Select labelId="ai-project-label" label="Project" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
                    {profile.projects.map((project) => <MenuItem key={project.id} value={project.id}>{project.title}</MenuItem>)}
                  </Select>
                </FormControl>
              ) : <Alert severity="info">Add a project to your profile first.</Alert>}
              <TextField label="What does it do? Include only verifiable functionality." value={projectFacts} onChange={(event) => setProjectFacts(event.target.value)} multiline minRows={3} fullWidth />
              <TextField label="Your role (what you personally contributed)" value={projectRole} onChange={(event) => setProjectRole(event.target.value)} fullWidth />
              {requestButton("Generate project description", () => void generateProject())}
              {projectSuggestion && (
                <SuggestionCard
                  text={projectSuggestion.description}
                  notes={[projectSuggestion.technologySummary, ...projectSuggestion.keyFeatures]}
                  onApply={() => void applyProject()}
                  applyLabel="Approve and save to project"
                  busy={busy}
                />
              )}
            </section>
          )}

          {tab === "Experience" && (
            <section className="space-y-4">
              <h2 className="font-semibold text-slate-100">Experience description</h2>
              {profile?.experience.length ? (
                <FormControl fullWidth>
                  <InputLabel id="ai-experience-label">Experience entry</InputLabel>
                  <Select
                    labelId="ai-experience-label"
                    label="Experience entry"
                    value={experienceId}
                    onChange={(event) => {
                      const selected = profile.experience.find(({ id }) => id === event.target.value);
                      setExperienceId(event.target.value);
                      setExperienceDescription(selected?.description ?? "");
                      setExperienceSuggestion(null);
                    }}
                  >
                    {profile.experience.map((item) => <MenuItem key={item.id} value={item.id}>{item.position} · {item.company}</MenuItem>)}
                  </Select>
                </FormControl>
              ) : <Alert severity="info">Add experience details to your profile first.</Alert>}
              <TextField label="Your existing description and factual details" value={experienceDescription} onChange={(event) => setExperienceDescription(event.target.value)} multiline minRows={4} fullWidth />
              {requestButton("Improve experience description", () => void generateExperience())}
              {experienceSuggestion && (
                <SuggestionCard
                  text={experienceSuggestion.suggestion}
                  notes={experienceSuggestion.notes}
                  onApply={() => void applyExperience()}
                  applyLabel="Approve and save description"
                  busy={busy}
                />
              )}
            </section>
          )}

          {tab === "Skills" && (
            <section className="space-y-4">
              <h2 className="font-semibold text-slate-100">Skill organization</h2>
              <p className="text-sm text-slate-400">
                The assistant may only reorganize skills already listed in your profile or project technology stacks.
              </p>
              {requestButton("Suggest relevant skills", () => void generateSkills())}
              {skillsSuggestion && (
                <div className="grid gap-3 md:grid-cols-2">
                  {skillsSuggestion.suggestions.map((item) => (
                    <div key={`${item.name}-${item.category}`} className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-slate-100">{item.name}</p>
                        <Chip size="small" label={item.category} />
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{item.rationale}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "Portfolio content" && (
            <section className="space-y-4">
              <h2 className="font-semibold text-slate-100">Portfolio content review</h2>
              <p className="text-sm text-slate-400">Get heading ideas and prompts for missing facts. This does not invent or save profile information.</p>
              {requestButton("Review portfolio content", () => void generateContent())}
              {contentSuggestion && <ContentResult result={contentSuggestion} />}
            </section>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SuggestionCard({
  text,
  notes,
  onApply,
  applyLabel,
  busy,
}: {
  text: string;
  notes: string[];
  onApply: () => void;
  applyLabel: string;
  busy: boolean;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-violet-500/30 bg-violet-500/5 p-4">
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{text}</p>
      {notes.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-xs text-slate-400">
          {notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      )}
      <Button size="small" variant="outlined" disabled={busy} onClick={onApply}>{applyLabel}</Button>
    </div>
  );
}

function ContentResult({ result }: { result: ContentSuggestion }) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/60 p-4">
      <h3 className="text-sm font-semibold text-slate-100">Section heading ideas</h3>
      <div className="flex flex-wrap gap-2">
        {result.sectionHeadings.map((heading) => <Chip key={heading} label={heading} />)}
      </div>
      {result.introduction && <p className="text-sm text-slate-300">{result.introduction}</p>}
      {result.professionalSummary && <p className="text-sm text-slate-300">{result.professionalSummary}</p>}
      {result.missingInformation.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Useful facts to add</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
            {result.missingInformation.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
