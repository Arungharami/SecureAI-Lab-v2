"use client";

import { useRef, useState } from "react";
import { Download, FolderPlus, Upload, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/components/common/download";
import { buildProjectManifest, parseProjectManifest, type EngineeringProject } from "@/lib/projects/manifest";
import { deleteProject, openProject as setActiveProject, saveProject, useProjectStore } from "@/lib/projects/store";

export function ProjectWorkspace({ labSlug }: { labSlug?: string }) {
  const [state] = useProjectStore();
  const [name, setName] = useState("SecureAI Cyber Defense Copilot");
  const [objectives, setObjectives] = useState("Build a grounded assistant\nApply least privilege\nEvaluate security and reliability");
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function createProject() {
    const manifest = buildProjectManifest({
      name,
      learningObjectives: objectives.split("\n").map((item) => item.trim()).filter(Boolean),
    });
    saveProject(manifest.project);
    setMessage(`Created project "${manifest.project.name}".`);
  }

  function openProject(project: EngineeringProject) {
    setActiveProject(project.id);
    setName(project.name);
    setObjectives(project.learningObjectives.join("\n"));
  }

  function saveOpenProject(project: EngineeringProject) {
    saveProject({
      ...project,
      name,
      learningObjectives: objectives.split("\n").map((item) => item.trim()).filter(Boolean),
      projectVersion: project.projectVersion + 1,
      updatedAt: new Date().toISOString(),
    });
    setMessage(`Saved project version ${project.projectVersion + 1}.`);
  }

  async function importProject(file: File) {
    const result = parseProjectManifest(await file.text());
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    saveProject(result.manifest.project);
    openProject(result.manifest.project);
    setMessage(`Imported project "${result.manifest.project.name}".`);
  }

  function exportProject(project: EngineeringProject) {
    const manifest = buildProjectManifest({ name: project.name });
    manifest.project = {
      ...project,
      promptConfiguration: {
        systemInstructions: project.promptConfiguration.systemInstructions,
        userMessageTemplate: project.promptConfiguration.userMessageTemplate,
      },
    };
    manifest.exportedAt = new Date().toISOString();
    downloadText(`${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.secureai.json`, JSON.stringify(manifest, null, 2), "application/json");
  }

  const active = state?.projects.find((project) => project.id === state.activeProjectId) ?? null;

  return (
    <>
      <PageHeader
        href={labSlug ? "/labs/project-studio" : "/studio/projects"}
        description="Create one credential-free project manifest and continue it across the model, RAG, agent, MCP, security, evaluation and deployment workspaces."
      />
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project files</CardTitle>
            <CardDescription>Saved locally in this browser.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {(state?.projects ?? []).map((project) => (
              <div key={project.id} className="rounded-md border p-2">
                <button type="button" className="block w-full text-left" onClick={() => openProject(project)}>
                  <span className="block text-sm font-medium">{project.name}</span>
                  <span className="text-xs text-muted-foreground">Version {project.projectVersion}</span>
                </button>
                <div className="mt-2 flex gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => exportProject(project)}><Download aria-hidden /> Export</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => deleteProject(project.id)}><Trash2 aria-hidden /> Delete</Button>
                </div>
              </div>
            ))}
            {!state?.projects.length && <p className="text-sm text-muted-foreground">No projects yet.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{active ? "Edit project" : "Create project"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project name</Label>
              <Input id="project-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={160} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-objectives">Learning objectives</Label>
              <Textarea id="project-objectives" rows={5} value={objectives} onChange={(event) => setObjectives(event.target.value)} />
            </div>
            {active && (
              <dl className="grid gap-2 rounded-md border p-3 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-muted-foreground">Model</dt><dd>{active.modelConfiguration.model}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Execution mode</dt><dd>{active.modelConfiguration.executionMode}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Workflow nodes</dt><dd>{active.workflow.nodes.length}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Experiment history</dt><dd>{active.experimentHistory.length}</dd></div>
              </dl>
            )}
            <div className="flex flex-wrap gap-2">
              {active
                ? <Button type="button" onClick={() => saveOpenProject(active)}><FolderPlus aria-hidden /> Save version</Button>
                : <Button type="button" onClick={createProject}><FolderPlus aria-hidden /> Create project</Button>}
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}><Upload aria-hidden /> Import JSON</Button>
              {active && <Button type="button" variant="outline" onClick={() => exportProject(active)}><Download aria-hidden /> Export project</Button>}
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void importProject(file);
                  event.target.value = "";
                }}
              />
            </div>
            {message && <p role="status" className="rounded-md border p-3 text-sm">{message}</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
