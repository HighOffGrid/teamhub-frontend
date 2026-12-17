import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Users } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import {
  membershipService,
  type Membership,
  type MembershipRole,
} from "../api/memberships";
import { useApiData } from "../hooks/useApiData";
import { getErrorMessage } from "../lib/errors";

const ROLE_LABELS: Record<MembershipRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  member: "Membro",
  viewer: "Leitor",
};

const INVITE_ROLES: MembershipRole[] = ["member", "admin", "viewer"];
const CHANGEABLE_ROLES: MembershipRole[] = ["admin", "member", "viewer"];

const isMembershipRole = (value: string): value is MembershipRole =>
  value in ROLE_LABELS;

const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700";

const selectClass =
  "rounded-md border border-stone-300 bg-white px-2 py-1 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 disabled:opacity-60";

export default function Members() {
  const [searchParams] = useSearchParams();
  const organizationId = searchParams.get("organization_id") ?? "";

  const {
    data: members,
    isLoading,
    error: loadError,
    refetch,
  } = useApiData<Membership[]>(
    () => membershipService.listByOrganization(organizationId),
    [organizationId]
  );

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MembershipRole>("member");
  const [isSaving, setIsSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);

    try {
      await membershipService.add(organizationId, {
        user_email: email,
        role,
      });
      setEmail("");
      setRole("member");
      refetch();
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Não foi possível convidar o membro.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRoleChange = async (
    membershipId: string,
    newRole: MembershipRole
  ) => {
    setErrorMsg(null);
    setUpdatingId(membershipId);

    try {
      await membershipService.changeRole(membershipId, newRole);
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Não foi possível alterar o papel do membro.")
      );
    } finally {
      refetch();
      setUpdatingId(null);
    }
  };

  const displayError = errorMsg ?? loadError;

  return (
    <AppLayout>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Membros</h1>
        <p className="mt-1 text-sm text-stone-500">
          Gerencie os membros da organização selecionada.
        </p>
      </header>

      {displayError && (
        <p
          role="alert"
          className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {displayError}
        </p>
      )}

      {!organizationId ? (
        <section className="rounded-md border border-stone-300 bg-white px-5 py-5">
          <h2 className="text-sm font-semibold">
            Nenhuma organização selecionada
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Escolha uma organização para visualizar e convidar membros.
          </p>
        </section>
      ) : (
        <>
          <section className="mb-8 rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">Convidar membro</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
              <div>
                <label
                  htmlFor="invite-email"
                  className="mb-1 block text-xs font-medium text-stone-600"
                >
                  E-mail
                </label>
                <input
                  id="invite-email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  className={inputClass}
                  placeholder="exemplo@email.com"
                />
              </div>

              <div>
                <label
                  htmlFor="invite-role"
                  className="mb-1 block text-xs font-medium text-stone-600"
                >
                  Papel
                </label>
                <select
                  id="invite-role"
                  value={role}
                  onChange={(event) => {
                    if (isMembershipRole(event.target.value)) {
                      setRole(event.target.value);
                    }
                  }}
                  className={inputClass}
                >
                  {INVITE_ROLES.map((option) => (
                    <option key={option} value={option}>
                      {ROLE_LABELS[option]}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
              >
                {isSaving ? "Convidando..." : "Convidar membro"}
              </button>
            </form>
          </section>

          <section className="rounded-md border border-stone-300 bg-white">
            <div className="border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-semibold">
                Membros da organização{" "}
                <span className="font-normal text-stone-500">
                  ({members?.length ?? 0})
                </span>
              </h2>
            </div>

            {isLoading ? (
              <p className="px-5 py-4 text-sm text-stone-500">Carregando...</p>
            ) : !members || members.length === 0 ? (
              <p className="px-5 py-4 text-sm text-stone-500">
                Nenhum membro convidado ainda.
              </p>
            ) : (
              <ul className="divide-y divide-stone-200">
                {members.map((member) => (
                  <li key={member.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                          <Users size={18} strokeWidth={1.75} />
                        </span>
                        <p className="truncate font-medium">
                          {member.user_email}
                        </p>
                      </div>

                      {member.role === "owner" ? (
                        <span className="shrink-0 text-sm text-stone-500">
                          {ROLE_LABELS.owner}
                        </span>
                      ) : (
                        <select
                          value={member.role}
                          disabled={updatingId === member.id}
                          onChange={(event) => {
                            if (isMembershipRole(event.target.value)) {
                              handleRoleChange(member.id, event.target.value);
                            }
                          }}
                          aria-label={`Papel de ${member.user_email}`}
                          className={`${selectClass} shrink-0`}
                        >
                          {CHANGEABLE_ROLES.map((option) => (
                            <option key={option} value={option}>
                              {ROLE_LABELS[option]}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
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