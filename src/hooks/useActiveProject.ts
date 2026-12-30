import { useCallback, useEffect, useState } from 'react';
import { projectsApi, type ProjectRecord } from '../services/api/wismuApi.ts';

export function useActiveProject(initialProjectId?: number | null) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    initialProjectId ?? null,
  );
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState('');

  const refreshProjects = useCallback(async () => {
    setLoadingProjects(true);
    setProjectError('');
    try {
      const res = await projectsApi.list({ limit: 50 });
      setProjects(res.projects);
      setSelectedProjectId((current) => {
        if (initialProjectId && res.projects.some((p) => p.id === initialProjectId)) {
          return initialProjectId;
        }
        if (current && res.projects.some((p) => p.id === current)) {
          return current;
        }
        return res.projects[0]?.id ?? null;
      });
    } catch (err) {
      setProjectError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoadingProjects(false);
    }
  }, [initialProjectId]);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;

  return {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    projectError,
    refreshProjects,
  };
}
