import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { useAuth } from "../context/AuthContext";
import { organizationService, type Organization } from "../api/organizations";
import { projectService, type Project } from "../api/projects";
import { taskService, type Task } from "../api/tasks";
import { membershipService, type Membership } from "../api/memberships";
import { Building2, FolderKanban, ListChecks, Users } from "lucide-react";

interface OrgTeam {
  organization: Organization;
  members: Membership[];
}

const roleLabel: Record<string, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  member: "Membro",
  viewer: "Visualizador",
};

const taskStatusLabel: Record<string, string> = {
  todo: "A fazer",
  in_progress: "Em andamento",
  done: "Concluída",
};

export default function Dashboard() {
  const { user } = useAuth();

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teams, setTeams] = useState<OrgTeam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);

      const organizationsData = await organizationService.list();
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

      const projectsData = projectsByOrg.flat();
      setProjects(projectsData);
      setTeams(teamsData);

      const tasksByProject = await Promise.all(
        projectsData.map((project) => taskService.listByProject(project.id))
      );
      setTasks(tasksByProject.flat());
    } catch {
      setErrorMsg("Não foi possível carregar os dados do painel.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const todo = tasks.filter((t) => t.status === "todo").length;
  const inProgress = tasks.filter((t) => t.status === "in_progress").length;
  const done = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const pct = (value: number) => (total ? (value / total) * 100 : 0);

  const uniqueMembers = new Set(
    teams.flatMap((team) => team.members.map((m) => m.user_id))
  ).size;

  const projectsById = Object.fromEntries(projects.map((p) => [p.id, p]));

  const byNewest = <T extends { created_at: string }>(items: T[]) =>
    [...items].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  const recentProjects = byNewest(projects).slice(0, 5);
  const recentTasks = byNewest(tasks).slice(0, 6);

  const stats = [
    { label: "Organizações", value: organizations.length, icon: Building2 },
    { label: "Projetos", value: projects.length, icon: FolderKanban },
    { label: "Tarefas", value: tasks.length, icon: ListChecks },
    { label: "Pessoas", value: uniqueMembers, icon: Users },
  ];

  return (
    <AppLayout>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Painel</h1>
        <p className="mt-1 text-sm text-stone-500">
          Conectado como {user?.email}
        </p>
      </header>

      {errorMsg && (
        <p className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-stone-500">Carregando...</p>
      ) : (
        <>
          <section className="mb-6 grid grid-cols-2 divide-x divide-stone-200 rounded-md border border-stone-300 bg-white md:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-start justify-between px-5 py-4"
              >
                <div>
                  <p className="text-xs uppercase tracking-wide text-stone-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <stat.icon size={18} strokeWidth={1.75} className="mt-0.5 text-stone-400" />
              </div>
            ))}
          </section>

          <section className="mb-8 rounded-md border border-stone-300 bg-white px-5 py-4">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold">Andamento das tarefas</h2>
              <p className="text-xs text-stone-500">
                {done} de {total} concluídas
              </p>
            </div>

            <div className="flex h-2 overflow-hidden rounded-sm bg-stone-200">
              <div className="bg-teal-700" style={{ width: `${pct(done)}%` }} />
              <div
                className="bg-amber-500"
                style={{ width: `${pct(inProgress)}%` }}
              />
            </div>

            <div className="mt-3 flex gap-6 text-xs text-stone-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-teal-700" />
                Concluídas {done}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-amber-500" />
                Em andamento {inProgress}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-stone-300" />
                A fazer {todo}
              </span>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="space-y-6 lg:col-span-3">
              <section className="rounded-md border border-stone-300 bg-white">
                <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3">
                  <h2 className="text-sm font-semibold">Projetos recentes</h2>
                  <Link
                    to="/organizations"
                    className="text-xs text-teal-700 hover:underline"
                  >
                    Organizações
                  </Link>
                </div>

                {recentProjects.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-stone-500">
                    Nenhum projeto criado ainda.
                  </p>
                ) : (
                  <ul className="divide-y divide-stone-200">
                    {recentProjects.map((project) => (
                      <li key={project.id}>
                        <Link
                          to={`/tasks?project_id=${project.id}&organization_id=${project.organization_id}`}
                          className="flex items-center justify-between px-5 py-3 text-sm transition hover:bg-stone-50"
                        >
                          <span className="font-medium">{project.name}</span>
                          <span className="text-xs text-stone-500">
                            {project.status === "active" ? "Ativo" : "Arquivado"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-md border border-stone-300 bg-white">
                <div className="border-b border-stone-200 px-5 py-3">
                  <h2 className="text-sm font-semibold">Tarefas recentes</h2>
                </div>

                {recentTasks.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-stone-500">
                    Nenhuma tarefa criada ainda.
                  </p>
                ) : (
                  <ul className="divide-y divide-stone-200">
                    {recentTasks.map((task) => {
                      const project = projectsById[task.project_id];
                      return (
                        <li key={task.id}>
                          <Link
                            to={`/tasks?project_id=${task.project_id}&organization_id=${project?.organization_id ?? ""
                              }`}
                            className="flex items-center justify-between gap-4 px-5 py-3 text-sm transition hover:bg-stone-50"
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-medium">
                                {task.title}
                              </span>
                              <span className="block text-xs text-stone-500">
                                {project?.name ?? "—"}
                              </span>
                            </span>
                            <span className="shrink-0 text-xs text-stone-600">
                              {taskStatusLabel[task.status] ?? task.status}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>

            <section className="h-fit rounded-md border border-stone-300 bg-white lg:col-span-2">
              <div className="border-b border-stone-200 px-5 py-3">
                <h2 className="text-sm font-semibold">Equipe</h2>
              </div>

              {teams.length === 0 ? (
                <p className="px-5 py-4 text-sm text-stone-500">
                  Nenhuma organização ainda.
                </p>
              ) : (
                <div className="divide-y divide-stone-200">
                  {teams.map(({ organization, members }) => (
                    <div key={organization.id} className="px-5 py-4">
                      <div className="mb-2 flex items-baseline justify-between">
                        <p className="text-sm font-medium">
                          {organization.name}
                        </p>
                        <Link
                          to={`/members?organization_id=${organization.id}`}
                          className="text-xs text-teal-700 hover:underline"
                        >
                          Gerenciar
                        </Link>
                      </div>

                      <ul className="space-y-1.5">
                        {members.map((member) => (
                          <li
                            key={member.id}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <span className="min-w-0 truncate text-stone-700">
                              {member.user_name ??
                                member.user_email ??
                                member.user_id.slice(0, 8)}
                            </span>
                            <span className="shrink-0 text-xs text-stone-500">
                              {roleLabel[member.role] ?? member.role}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </AppLayout>
  );
}