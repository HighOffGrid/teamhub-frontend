import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Trash2, UserPlus } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import {
    membershipService,
    type Membership,
    type MembershipRole,
} from "../api/memberships";

const roleLabel: Record<MembershipRole, string> = {
    owner: "Proprietário",
    admin: "Administrador",
    member: "Membro",
    viewer: "Visualizador",
};

const roleBadgeClass: Record<MembershipRole, string> = {
    owner: "bg-teal-50 text-teal-800 border-teal-200",
    admin: "bg-amber-50 text-amber-800 border-amber-200",
    member: "bg-stone-100 text-stone-700 border-stone-200",
    viewer: "bg-stone-50 text-stone-500 border-stone-200",
};

const inputClass =
    "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700";

function getErrorDetail(error: unknown, fallback: string) {
    const detail = (error as { response?: { data?: { detail?: unknown } } })
        ?.response?.data?.detail;
    return typeof detail === "string" ? detail : fallback;
}

export default function Members() {
    const [searchParams] = useSearchParams();
    const organizationId = searchParams.get("organization_id") ?? "";

    const [members, setMembers] = useState<Membership[]>([]);
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<MembershipRole>("member");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const loadMembers = async () => {
        if (!organizationId) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            const data = await membershipService.listByOrganization(organizationId);
            setMembers(data);
        } catch (error) {
            setErrorMsg(getErrorDetail(error, "Não foi possível carregar os membros."));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadMembers();
    }, [organizationId]);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setErrorMsg(null);
        setIsSaving(true);

        try {
            await membershipService.add(organizationId, { user_email: email, role });
            setEmail("");
            setRole("member");
            await loadMembers();
        } catch (error) {
            setErrorMsg(getErrorDetail(error, "Não foi possível adicionar o membro."));
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangeRole = async (
        membershipId: string,
        newRole: MembershipRole
    ) => {
        setErrorMsg(null);
        setIsSaving(true);

        try {
            await membershipService.changeRole(membershipId, newRole);
            await loadMembers();
        } catch (error) {
            setErrorMsg(getErrorDetail(error, "Não foi possível alterar o papel."));
        } finally {
            setIsSaving(false);
        }
    };

    const handleRemove = async (membershipId: string) => {
        const confirmed = window.confirm(
            "Tem certeza que deseja remover este membro da organização?"
        );
        if (!confirmed) return;

        setErrorMsg(null);
        setIsSaving(true);

        try {
            await membershipService.remove(membershipId);
            await loadMembers();
        } catch (error) {
            setErrorMsg(getErrorDetail(error, "Não foi possível remover o membro."));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AppLayout>
            <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Membros</h1>
                    <p className="mt-1 text-sm text-stone-500">
                        Gerencie quem tem acesso a esta organização e com qual papel.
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

            {errorMsg && (
                <p className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorMsg}
                </p>
            )}

            {!organizationId ? (
                <section className="rounded-md border border-stone-300 bg-white px-5 py-5">
                    <h2 className="text-sm font-semibold">Nenhuma organização selecionada</h2>
                    <p className="mt-1 text-sm text-stone-500">
                        Escolha uma organização para gerenciar seus membros.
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
                            <h2 className="text-sm font-semibold">Adicionar membro</h2>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-wrap items-end gap-3 px-5 py-4"
                        >
                            <div className="min-w-64 flex-1">
                                <label className="mb-1 block text-xs font-medium text-stone-600">
                                    E-mail do usuário
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                    className={inputClass}
                                    placeholder="usuario@exemplo.com"
                                />
                            </div>

                            <div className="w-48">
                                <label className="mb-1 block text-xs font-medium text-stone-600">
                                    Papel
                                </label>
                                <select
                                    value={role}
                                    onChange={(event) =>
                                        setRole(event.target.value as MembershipRole)
                                    }
                                    className={inputClass}
                                >
                                    <option value="viewer">Visualizador</option>
                                    <option value="member">Membro</option>
                                    <option value="admin">Administrador</option>
                                    <option value="owner">Proprietário</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={isSaving}
                                className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
                            >
                                <UserPlus size={15} strokeWidth={1.75} />
                                {isSaving ? "Salvando..." : "Adicionar"}
                            </button>
                        </form>
                    </section>

                    <section className="rounded-md border border-stone-300 bg-white">
                        <div className="border-b border-stone-200 px-5 py-3">
                            <h2 className="text-sm font-semibold">
                                Membros da organização{" "}
                                <span className="font-normal text-stone-500">
                                    ({members.length})
                                </span>
                            </h2>
                        </div>

                        {isLoading ? (
                            <p className="px-5 py-4 text-sm text-stone-500">Carregando...</p>
                        ) : members.length === 0 ? (
                            <p className="px-5 py-4 text-sm text-stone-500">
                                Nenhum membro encontrado.
                            </p>
                        ) : (
                            <ul className="divide-y divide-stone-200">
                                {members.map((member) => {
                                    const displayName =
                                        member.user_name ??
                                        member.user_email ??
                                        `Usuário ${member.user_id.slice(0, 8)}`;

                                    return (
                                        <li
                                            key={member.id}
                                            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-200 text-sm font-semibold text-stone-700">
                                                    {displayName.charAt(0).toUpperCase()}
                                                </span>

                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">{displayName}</p>
                                                    {member.user_email && (
                                                        <p className="truncate text-sm text-stone-500">
                                                            {member.user_email}
                                                        </p>
                                                    )}
                                                    <p className="mt-0.5 text-xs text-stone-400">
                                                        Entrou em{" "}
                                                        {new Date(member.joined_at).toLocaleDateString(
                                                            "pt-BR"
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`rounded-md border px-2 py-0.5 text-xs font-medium ${roleBadgeClass[member.role] ?? roleBadgeClass.member
                                                        }`}
                                                >
                                                    {roleLabel[member.role] ?? member.role}
                                                </span>

                                                <select
                                                    value={member.role}
                                                    disabled={isSaving}
                                                    onChange={(event) =>
                                                        handleChangeRole(
                                                            member.id,
                                                            event.target.value as MembershipRole
                                                        )
                                                    }
                                                    className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-teal-700"
                                                >
                                                    <option value="viewer">Visualizador</option>
                                                    <option value="member">Membro</option>
                                                    <option value="admin">Administrador</option>
                                                    <option value="owner">Proprietário</option>
                                                </select>

                                                <button
                                                    onClick={() => handleRemove(member.id)}
                                                    disabled={isSaving}
                                                    title="Remover"
                                                    aria-label="Remover membro"
                                                    className="rounded-md p-2 text-stone-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                                                >
                                                    <Trash2 size={16} strokeWidth={1.75} />
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </>
            )}
        </AppLayout>
    );
}