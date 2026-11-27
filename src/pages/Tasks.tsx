import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  CircleDot,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { taskService, type Task } from "../api/tasks";
import type { ReactNode } from "react";

const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700";

const statusLabel: Record<Task["status"], string> = {
  todo: "A fazer",
  in_progress: "Em andamento",
  done: "Concluída",
};

const statusClass: Record<Task["status"], string> = {
  todo: "border-stone-200 bg-stone-100 text-stone-600",
  in_progress: "border-amber-200 bg-amber-50 text-amber-800",
  done: "border-teal-200 bg-teal-50 text-teal-800",
};

const priorityLabel: Record<Task["priority"], string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

const priorityClass: Record<Task["priority"], string> = {
  low: "border-stone-200 bg-stone-100 text-stone-600",
  medium: "border-amber-200 bg-amber-50 text-amber-800",
  high: "border-red-200 bg-red-50 text-red-700",
};

const statusIcon: Record<Task["status"], ReactNode> = {
  todo: <Circle size={16} strokeWidth={1.75} />,
  in_progress: <CircleDot size={16} strokeWidth={1.75} />,
  done: <CheckCircle2 size={16} strokeWidth={1.75} />,
};

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("project_id") ?? "";
  const organizationId = searchParams.get("organization_id") ?? "";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [dueDate, setDueDate] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<Task["status"]>("todo");
  const [editPriority, setEditPriority] = useState<Task["priority"]>("medium");

  const loadTasks = async () => {
    if (!projectId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await taskService.listByProject(projectId);
      setTasks(data);
    } catch {
      setErrorMsg("Não foi possível carregar as tarefas.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [projectId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);

    try {
      await taskService.create(projectId, {
        title,
        description: description || null,
        priority,
        due_date: dueDate || null,
      });

      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
      await loadTasks();
    } catch {
      setErrorMsg("Não foi possível criar a tarefa.");
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description ?? "");
    setEditStatus(task.status);
    setEditPriority(task.priority);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
    setEditStatus("todo");
    setEditPriority("medium");
  };

  const handleUpdate = async (taskId: string) => {
    setErrorMsg(null);
    setIsSaving(true);

    try {
      await taskService.update(taskId, {
        title: editTitle,
        description: editDescription || null,
        status: editStatus,
        priority: editPriority,
      });
      setEditingId(null);
      await loadTasks();
    } catch {
      setErrorMsg("Não foi possível atualizar a tarefa.");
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
      await loadTasks();
    } catch {
      setErrorMsg("Não foi possível excluir a tarefa.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tarefas</h1>
          <p className="mt-1 text-sm text-stone-500">
            Organize e acompanhe as tarefas do projeto selecionado.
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

      {errorMsg && (
        <p className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </p>
      )}

      {!projectId ? (
        <section className="rounded-md border border-stone-300 bg-white px-5 py-5">
          <h2 className="text-sm font-semibold">
            Nenhum projeto selecionado
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Escolha um projeto para visualizar e criar tarefas.
          </p>
          <Link
            to="/projects"
            className="mt-4 inline-block rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
          >
            Selecionar projeto
          </Link>
        </section>
      ) : (
        <>
          <section className="mb-8 rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">Nova tarefa</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Título
                </label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  className={inputClass}
                  placeholder="Ex.: Criar tela de login"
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

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">
                    Prioridade
                  </label>
                  <select
                    value={priority}
                    onChange={(event) =>
                      setPriority(event.target.value as Task["priority"])
                    }
                    className={inputClass}
                  >
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">
                    Prazo <span className="text-stone-400">(opcional)</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
              >
                <Plus size={15} strokeWidth={1.75} />
                {isSaving ? "Criando..." : "Criar tarefa"}
              </button>
            </form>
          </section>

          <section className="rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">
                Tarefas do projeto{" "}
                <span className="font-normal text-stone-500">
                  ({tasks.length})
                </span>
              </h2>
            </div>

            {isLoading ? (
              <p className="px-5 py-4 text-sm text-stone-500">Carregando...</p>
            ) : tasks.length === 0 ? (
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
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <select
                            value={editStatus}
                            onChange={(event) =>
                              setEditStatus(
                                event.target.value as Task["status"]
                              )
                            }
                            className={inputClass}
                          >
                            <option value="todo">A fazer</option>
                            <option value="in_progress">Em andamento</option>
                            <option value="done">Concluída</option>
                          </select>

                          <select
                            value={editPriority}
                            onChange={(event) =>
                              setEditPriority(
                                event.target.value as Task["priority"]
                              )
                            }
                            className={inputClass}
                          >
                            <option value="low">Baixa</option>
                            <option value="medium">Média</option>
                            <option value="high">Alta</option>
                          </select>
                        </div>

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
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                              task.status === "done"
                                ? "bg-teal-50 text-teal-700"
                                : task.status === "in_progress"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-stone-100 text-stone-500"
                            }`}
                          >
                            {statusIcon[task.status]}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{task.title}</p>
                              <span
                                className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  statusClass[task.status]
                                }`}
                              >
                                {statusLabel[task.status]}
                              </span>
                            </div>

                            {task.description && (
                              <p className="mt-0.5 text-sm text-stone-500">
                                {task.description}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  priorityClass[task.priority]
                                }`}
                              >
                                {priorityLabel[task.priority]}
                              </span>

                              {task.due_date && (
                                <span className="rounded-md border border-stone-200 bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                                  Prazo:{" "}
                                  {new Date(task.due_date).toLocaleDateString(
                                    "pt-BR"
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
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