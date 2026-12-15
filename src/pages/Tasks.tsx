import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Circle, Pencil, Trash2 } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import {
  taskService,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "../api/tasks";
import { useApiData } from "../hooks/useApiData";
import { taskSchema } from "../lib/validation";
import { getErrorMessage } from "../lib/errors";

const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700";

const statusLabel: Record<string, string> = {
  todo: "A fazer",
  in_progress: "Em progresso",
  done: "Concluída",
};

const priorityLabel: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("project_id") ?? "";
  const organizationId = searchParams.get("organization_id") ?? "";

  const {
    data: tasks,
    isLoading,
    error: loadError,
    refetch,
  } = useApiData<Task[]>(
    () => taskService.listByProject(projectId),
    [projectId]
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<TaskStatus>("todo");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const result = taskSchema.safeParse({
      title,
      description: description || undefined,
      priority,
    });
    if (!result.success) {
      setErrorMsg(result.error.issues[0].message);
      return;
    }

    setIsSaving(true);
    try {
      await taskService.create(projectId, {
        title: result.data.title,
        description: result.data.description ?? null,
        priority: result.data.priority,
      });
      setTitle("");
      setDescription("");
      setPriority("medium");
      refetch();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Não foi possível criar a tarefa."));
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description ?? "");
    setEditStatus(task.status);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
    setEditStatus("todo");
  };

  const handleUpdate = async (taskId: string) => {
    setErrorMsg(null);
    setIsSaving(true);

    try {
      await taskService.update(taskId, {
        title: editTitle,
        description: editDescription || null,
        status: editStatus,
      });
      setEditingId(null);
      refetch();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Não foi possível atualizar a tarefa."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (taskId: string) => {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir esta tarefa?"
    );
    if (!confirmed) return;

    setErrorMsg(null);
    setIsSaving(true);

    try {
      await taskService.remove(taskId);
      refetch();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Não foi possível excluir a tarefa."));
    } finally {
      setIsSaving(false);
    }
  };

  const displayError = errorMsg ?? loadError;

  return (
    <AppLayout>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tarefas</h1>
          <p className="mt-1 text-sm text-stone-500">
            Gerencie as tarefas do projeto selecionado.
          </p>
        </div>

        <Link
          to={`/projects?organization_id=${organizationId}`}
          className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-50"
        >
          <ArrowLeft size={15} strokeWidth={1.75} />
          Projetos
        </Link>
      </header>

      {displayError && (
        <p className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {displayError}
        </p>
      )}

      {!projectId ? (
        <section className="rounded-md border border-stone-300 bg-white px-5 py-5">
          <h2 className="text-sm font-semibold">Nenhum projeto selecionado</h2>
          <p className="mt-1 text-sm text-stone-500">
            Escolha um projeto para visualizar e criar tarefas.
          </p>
        </section>
      ) : (
        <>
          <section className="mb-8 rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">Nova tarefa</h2>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 py-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Título
                </label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  className={inputClass}
                  placeholder="Ex.: Implementar login"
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
                  placeholder="O que precisa ser feito?"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Prioridade
                </label>
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as TaskPriority)}
                  className={inputClass}
                >
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
              >
                {isSaving ? "Criando..." : "Criar tarefa"}
              </button>
            </form>
          </section>

          <section className="rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">
                Tarefas do projeto{" "}
                <span className="font-normal text-stone-500">
                  ({tasks?.length ?? 0})
                </span>
              </h2>
            </div>

            {isLoading ? (
              <p className="px-5 py-4 text-sm text-stone-500">Carregando...</p>
            ) : !tasks || tasks.length === 0 ? (
              <p className="px-5 py-4 text-sm text-stone-500">
                Nenhuma tarefa criada ainda.
              </p>
            ) : (
              <ul className="divide-y divide-stone-200">
                {tasks.map((task) => (
                  <li key={task.id} className="px-5 py-4">
                    {editingId === task.id ? (
                      <div className="space-y-3">
                        <input
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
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
                        <select
                          value={editStatus}
                          onChange={(event) =>
                            setEditStatus(event.target.value as TaskStatus)
                          }
                          className={inputClass}
                        >
                          <option value="todo">A fazer</option>
                          <option value="in_progress">Em progresso</option>
                          <option value="done">Concluída</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdate(task.id)}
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
                          <span className="mt-0.5 text-stone-400">
                            {task.status === "done" ? (
                              <CheckCircle2 size={18} strokeWidth={1.75} />
                            ) : (
                              <Circle size={18} strokeWidth={1.75} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium">{task.title}</p>
                            {task.description && (
                              <p className="mt-0.5 text-sm text-stone-500">
                                {task.description}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-stone-400">
                              {statusLabel[task.status] ?? task.status} ·{" "}
                              {priorityLabel[task.priority] ?? task.priority}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <button
                            onClick={() => startEditing(task)}
                            title="Editar"
                            aria-label="Editar tarefa"
                            className="rounded-md p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                          >
                            <Pencil size={16} strokeWidth={1.75} />
                          </button>
                          <button
                            onClick={() => handleDelete(task.id)}
                            disabled={isSaving}
                            title="Excluir"
                            aria-label="Excluir tarefa"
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