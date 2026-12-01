import { useEffect, useState } from "react";
import { organizationService, type Organization } from "../api/organizations";
import { projectService, type Project } from "../api/projects";
import { taskService, type Task } from "../api/tasks";
import { membershipService, type Membership } from "../api/memberships";

export interface OrgTeam {
  organization: Organization;
  members: Membership[];
}

export function useDashboardData() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teams, setTeams] = useState<OrgTeam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const organizationsData = await organizationService.list();

        if (cancelled) return;
        setOrganizations(organizationsData);

        const [projectsByOrg, teamsData] = await Promise.all([
          Promise.all(
            organizationsData.map((org) =>
              projectService.listByOrganization(org.id)
            )
          ),
          Promise.all(
            organizationsData.map(async (organization) => ({
              organization,
              members: await membershipService
                .listByOrganization(organization.id)
                .catch(() => [] as Membership[]),
            }))
          ),
        ]);

        if (cancelled) return;

        const projectsData = projectsByOrg.flat();
        setProjects(projectsData);
        setTeams(teamsData);

        const tasksByProject = await Promise.all(
          projectsData.map((project) => taskService.listByProject(project.id))
        );

        if (cancelled) return;
        setTasks(tasksByProject.flat());
      } catch {
        if (!cancelled) {
          setErrorMsg("Não foi possível carregar os dados do painel.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  return { organizations, projects, tasks, teams, isLoading, errorMsg };
}