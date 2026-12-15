import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderKanban,
  ListChecks,
  Pencil,
  Trash2,
} from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { projectService, type Project } from "../api/projects";
import { useApiData } from "../hooks/useApiData";
import { projectSchema } from "../lib/validation";
import { getErrorMessage } from "../lib/errors";

const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700";

const statusLabel: Record<string, string> = {
  active: "Ativo",
  archived: "Arquivado",
};

const statusClass: Record<string, string> = {
  active: "border-teal-200 bg-teal-50 text-teal-800",
  archived: "border-stone-200 bg-stone-100 text-stone-600",
};

export default function Projects() {
  const [searchParams] = useSearchParams();
  const organizationId = searchParams.get("organization_id") ?? "";

  const {
    data: projects,
    isLoading,
    error: loadError,
    refetch,
  } = useApiData<Project[]>(
    () => projectService.listByOrganization(organizationId),
    [organizationId]
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const result = projectSchema.safeParse({
      name,
      description: description || undefined,
    });
    if (!result.success) {
      setErrorMsg(result.error.issues[0].message);
      return;
    }

    setIsSaving(true);
    try {
      await projectService.create(organizationId, {
        name: result.data.name,
        description: result.data.description ?? null,
      });
      setName("");
      setDescription("");
      refetch();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Não foi possível criar o projeto."));
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (project: Project) => {
    setEditingId(project.id);
    setEditName(project.name);
    setEditDescription(project.description ?? "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
  };

  const handleUpdate = async (projectId: string) => {
    setErrorMsg(null);
    setIsSaving(true);

    try {
      await projectService.update(projectId, {
        name: editName,
        description: editDescription || null,
      });
      setEditingId(null);
      refetch();
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Não foi possível atualizar o projeto.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (projectId: string) => {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este projeto? As tarefas vinculadas também serão excluídas."
    );
    if (!confirmed) return;

    setErrorMsg(null);
    setIsSaving(true);

    try {
      await projectService.remove(projectId);
      refetch();
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Não foi possível excluir o projeto.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const displayError = errorMsg ?? loadError;

  return (
    <AppLayout>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projetos</h1>
          <p className="mt-1 text-sm text-stone-500">
            Gerencie os projetos da organização selecionada.
          </p>
        </div>

        <Link
          to="/organizations"
          className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-50"
        >
          <ArrowLeft size={15} strokeWidth={1.75} />
          Organizações
        </Link>
      </header>

      {displayError && (
        <p className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {displayError}
        </p>
      )}

      {!organizationId ? (
        <section className="rounded-md border border-stone-300 bg-white px-5 py-5">
          <h2 className="text-sm font-semibold">
            Nenhuma organização selecionada
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Escolha uma organização para visualizar e criar projetos.
          </p>
          <Link
            to="/organizations"
            className="mt-4 inline-block rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
          >
            Selecionar organização
          </Link>
        </section>
      ) : (
        <>
          <section className="mb-8 rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">Novo projeto</h2>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 py-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Nome
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  className={inputClass}
                  placeholder="Ex.: Site institucional"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Descrição <span className="text-stone-400">(opcional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={2}
                  className={inputClass}
                  placeholder="O que este projeto entrega?"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
              >
                {isSaving ? "Criando..." : "Criar projeto"}
              </button>
            </form>
          </section>

          <section className="rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">
                Projetos da organização{" "}
                <span className="font-normal text-stone-500">
                  ({projects?.length ?? 0})
                </span>
              </h2>
            </div>

            {isLoading ? (
              <p className="px-5 py-4 text-sm text-stone-500">Carregando...</p>
            ) : !projects || projects.length === 0 ? (
              <p className="px-5 py-4 text-sm text-stone-500">
                Nenhum projeto criado ainda.
              </p>
            ) : (
              <ul className="divide-y divide-stone-200">
                {projects.map((project) => (
                  <li key={project.id} className="px-5 py-4">
                    {editingId === project.id ? (
                      <div className="space-y-3">
                        <input
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          className={inputClass}
                        />
                        <textarea
                          value={editDescription}
                          onChange={(event) =>
                            setEditDescription(event.target.value)
                          }
                          rows={2}
                          className={inputClass}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdate(project.id)}
                            disabled={isSaving}
                            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
                          >
                            {isSaving ? "Salvando..." : "Salvar"}
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700 transition hover:bg-stone-50"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                            <FolderKanban size={18} strokeWidth={1.75} />
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{project.name}</p>
                              <span
                                className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  statusClass[project.status] ??
                                  statusClass.archived
                                }`}
                              >
                                {statusLabel[project.status] ?? project.status}
                              </span>
                            </div>

                            {project.description && (
                              <p className="mt-0.5 text-sm text-stone-500">
                                {project.description}
                              </p>
                            )}

                            <p className="mt-1 text-xs text-stone-400">
                              Criado em{" "}
                              {new Date(project.created_at).toLocaleDateString(
                                "pt-BR"
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <Link
                            to={`/tasks?project_id=${project.id}&organization_id=${organizationId}`}
                            className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 px-3 py-1.5 text-stone-700 transition hover:bg-stone-50"
                          >
                            <ListChecks size={15} strokeWidth={1.75} />
                            Tarefas
                          </Link>
                          <button
                            onClick={() => startEditing(project)}
                            title="Editar"
                            aria-label="Editar projeto"
                            className="rounded-md p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                          >
                            <Pencil size={16} strokeWidth={1.75} />
                          </button>
                          <button
                            onClick={() => handleDelete(project.id)}
                            disabled={isSaving}
                            title="Excluir"
                            aria-label="Excluir projeto"
                            className="rounded-md p-2 text-stone-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                          >
                            <Trash2 size={16} strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </AppLayout>
  );
}