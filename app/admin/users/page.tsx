"use client";

import { Pencil, Power, Search, Trash2, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useGetAllUsersQuery,
  useToggleUserActiveMutation,
  useUpdateUserMutation,
} from "@/lib/redux/slices/AuthSlice";
import { useGetDepartmentsQuery } from "@/lib/redux/slices/DepartmentSlice";
import type { User } from "@/lib/redux/types";
import { USER_ROLES } from "@/lib/admin";

type UserFormState = {
  username: string;
  email: string;
  role: (typeof USER_ROLES)[number];
  department: string;
};

const emptyForm: UserFormState = {
  username: "",
  email: "",
  role: "Staff",
  department: "",
};

function UserModal({
  title,
  submitLabel,
  initialValue,
  onClose,
  onSubmit,
  loading,
}: {
  title: string;
  submitLabel: string;
  initialValue: UserFormState;
  onClose: () => void;
  onSubmit: (values: UserFormState) => Promise<void>;
  loading: boolean;
}) {
  const { data: departments = [] } = useGetDepartmentsQuery({ active: true });
  const [form, setForm] = useState<UserFormState>(initialValue);
  const departmentRequired = form.role === "Staff";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        <div className="mt-5 space-y-4">
          <input
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 transition focus:border-slate-400"
            placeholder="Full name"
            value={form.username}
            onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
          />
          <input
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 transition focus:border-slate-400"
            placeholder="Email address"
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
          <select
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 transition focus:border-slate-400"
            value={form.role}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                role: event.target.value as UserFormState["role"],
                department: event.target.value === "Staff" ? current.department : "",
              }))
            }
          >
            {USER_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <select
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 transition focus:border-slate-400"
            value={form.department}
            disabled={!departmentRequired}
            onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))}
          >
            <option value="">{departmentRequired ? "Select department" : "Department not required for this role"}</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-6 flex gap-3">
          <button className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-slate-700" onClick={onClose}>
            Cancel
          </button>
          <button
            className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
            disabled={loading}
            onClick={() => onSubmit(form)}
          >
            {loading ? "Saving..." : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const { data: users = [], isLoading, isError, refetch } = useGetAllUsersQuery({});
  const [createUser, { isLoading: creating }] = useCreateUserMutation();
  const [updateUser, { isLoading: updating }] = useUpdateUserMutation();
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation();
  const [toggleUserActive, { isLoading: toggling }] = useToggleUserActiveMutation();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.username.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === "All" ? true : user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  async function handleCreate(values: UserFormState) {
    try {
      await createUser({
        username: values.username,
        email: values.email,
        role: values.role,
        department: values.department || undefined,
      }).unwrap();
      toast.success("User created and credentials email triggered.");
      setCreateOpen(false);
      refetch();
    } catch (error) {
      toast.error("Failed to create user.");
      console.error(error);
    }
  }

  async function handleUpdate(values: UserFormState) {
    if (!editingUser) {
      return;
    }

    try {
      await updateUser({
        id: editingUser.id,
        data: {
          username: values.username,
          email: values.email,
          role: values.role,
          department: values.department || null,
        },
      }).unwrap();
      toast.success("User updated.");
      setEditingUser(null);
      refetch();
    } catch (error) {
      toast.error("Failed to update user.");
      console.error(error);
    }
  }

  async function handleDelete(userId: number) {
    if (!window.confirm("Delete this user?")) {
      return;
    }

    try {
      await deleteUser(userId).unwrap();
      toast.success("User deleted.");
      refetch();
    } catch (error) {
      toast.error("Failed to delete user.");
      console.error(error);
    }
  }

  async function handleToggle(userId: number) {
    try {
      await toggleUserActive(userId).unwrap();
      toast.success("User status updated.");
      refetch();
    } catch (error) {
      toast.error("Failed to change user status.");
      console.error(error);
    }
  }

  if (isLoading) {
    return <div className="p-8 text-slate-600">Loading users...</div>;
  }

  if (isError) {
    return <div className="p-8 text-red-600">Unable to load users.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Administration</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">User Access Control</h1>
            <p className="mt-2 text-sm text-slate-500">Create, update, deactivate, and review DGIT platform accounts with department membership for staff.</p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white"
            onClick={() => setCreateOpen(true)}
          >
            <UserPlus className="h-4 w-4" />
            Add User
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_180px]">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              className="w-full bg-transparent text-sm outline-none"
              placeholder="Search by name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            <option value="All">All roles</option>
            {USER_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-medium">User</th>
                <th className="py-3 pr-4 font-medium">Role</th>
                <th className="py-3 pr-4 font-medium">Department</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 pr-4 font-medium">Email</th>
                <th className="py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-slate-100">
                  <td className="py-4 pr-4">
                    <div className="font-medium text-slate-900">{user.username}</div>
                    <div className="text-xs text-slate-500">ID #{user.id}</div>
                  </td>
                  <td className="py-4 pr-4 text-slate-700">{user.role}</td>
                  <td className="py-4 pr-4 text-slate-600">{user.department_name || "Not assigned"}</td>
                  <td className="py-4 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        user.is_active ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-4 pr-4 text-slate-600">{user.email}</td>
                  <td className="py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button className="rounded-xl border border-slate-200 p-2 text-slate-700" onClick={() => setEditingUser(user)}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button className="rounded-xl border border-slate-200 p-2 text-slate-700" disabled={toggling} onClick={() => handleToggle(user.id)}>
                        <Power className="h-4 w-4" />
                      </button>
                      <button className="rounded-xl border border-rose-200 p-2 text-rose-700" disabled={deleting} onClick={() => handleDelete(user.id)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {createOpen ? (
        <UserModal
          title="Create user"
          submitLabel="Create"
          initialValue={emptyForm}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
          loading={creating}
        />
      ) : null}

      {editingUser ? (
        <UserModal
          title="Edit user"
          submitLabel="Save changes"
          initialValue={{
            username: editingUser.username,
            email: editingUser.email,
            role: (editingUser.role as UserFormState["role"]) || "Staff",
            department: editingUser.department || "",
          }}
          onClose={() => setEditingUser(null)}
          onSubmit={handleUpdate}
          loading={updating}
        />
      ) : null}
    </main>
  );
}
