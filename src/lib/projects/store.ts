"use client";

import { z } from "zod";
import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { projectManifestProjectSchema, type EngineeringProject } from "./manifest";

export const projectStoreStateSchema = z.object({
  version: z.literal(1),
  activeProjectId: z.string().nullable(),
  projects: z.array(projectManifestProjectSchema).max(50),
});

export type ProjectStoreState = z.infer<typeof projectStoreStateSchema>;

export const projectStore = createLocalStore("secureai.projects.v1", projectStoreStateSchema, () => ({
  version: 1 as const,
  activeProjectId: null,
  projects: [],
}));

export function useProjectStore() {
  return useLocalStore(projectStore);
}

export function saveProject(project: EngineeringProject) {
  projectStore.set((state) => {
    const existing = state.projects.some((item) => item.id === project.id);
    return {
      ...state,
      activeProjectId: project.id,
      projects: existing
        ? state.projects.map((item) => item.id === project.id ? project : item)
        : [...state.projects, project],
    };
  });
}

export function deleteProject(projectId: string) {
  projectStore.set((state) => ({
    ...state,
    activeProjectId: state.activeProjectId === projectId ? null : state.activeProjectId,
    projects: state.projects.filter((project) => project.id !== projectId),
  }));
}

export function openProject(projectId: string) {
  projectStore.set((state) => ({ ...state, activeProjectId: projectId }));
}
