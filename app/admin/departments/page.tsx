"use client";

import { Building2, Pencil, Plus, Power, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetDepartmentsQuery,
  useToggleDepartmentActiveMutation,
  useUpdateDepartmentMutation,
} from "@/lib/redux/slices/DepartmentSlice";
import type { Department, DepartmentPayload } from "@/lib/redux/types";

type DepartmentFormState = {
  name: string;
  code: string;
  description: string;
  is_active: boolean;
};

const emptyForm: DepartmentFormState = {
  name: "",
  code: "",
  description: "",
  is_active: true,
};

function DepartmentModal({
  title,
  submitLabel,
  initialValue,
  loading,
  onClose,
  onSubmit,
}: {
  title: string;
  submitLabel: string;
  initialValue: DepartmentFormState;
  loading: boolean;
  onClose: () => void;
  onSubmit: (values: DepartmentFormState) => Promise<void>;
}) {
  const [form, setForm] = useState(initialValue);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        <div className="mt-5 space-y-4">
          <input
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
            placeholder="Department name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
          <input
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
            placeholder="Department code"
            value={form.code}
            onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
          />
          <textarea
            className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
            placeholder="Description"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
            />
            Department is active and available for new workflows
          </label>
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

export default function AdminDepartmentsPage() {
  const { data: departments = [], isLoading, isError, refetch } = useGetDepartmentsQuery();
  const [createDepartment, { isLoading: creating }] = useCreateDepartmentMutation();
  const [updateDepartment, { isLoading: updating }] = useUpdateDepartmentMutation();
  const [deleteDepartment, { isLoading: deleting }] = useDeleteDepartmentMutation();
  const [toggleDepartmentActive, { isLoading: toggling }] = useToggleDepartmentActiveMutation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  const filteredDepartments = useMemo(() => {
    return departments.filter((department) => {
      const matchesSearch =
        department.name.toLowerCase().includes(search.toLowerCase()) ||
        department.code.toLowerCase().includes(search.toLowerCase());
      const active = department.is_active ?? true;
      const matchesStatus =
        statusFilter === "All" ? true : statusFilter === "Active" ? active : !active;
      return matchesSearch && matchesStatus;
    });
  }, [departments, search, statusFilter]);

  async function handleCreate(values: DepartmentFormState) {
    try {
      await createDepartment(values).unwrap();
      toast.success("Department created.");
      setCreateOpen(false);
      refetch();
    } catch (error) {
      toast.error("Failed to create department.");
      console.error(error);
    }
  }

  async function handleUpdate(values: DepartmentFormState) {
    if (!editingDepartment) {
      return;
    }

    try {
      await updateDepartment({
        id: editingDepartment.id,
        data: values as DepartmentPayload,
      }).unwrap();
      toast.success("Department updated.");
      setEditingDepartment(null);
      refetch();
    } catch (error) {
      toast.error("Failed to update department.");
      console.error(error);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this department? If it has history, the backend may block deletion.")) {
      return;
    }

    try {
      await deleteDepartment(id).unwrap();
      toast.success("Department deleted.");
      refetch();
    } catch (error) {
      toast.error("Failed to delete department. Used departments should be deactivated instead.");
      console.error(error);
    }
  }

  async function handleToggle(id: string) {
    try {
      const result = await toggleDepartmentActive(id).unwrap();
      toast.success(result.message);
      refetch();
    } catch (error) {
      toast.error("Failed to change department status.");
      console.error(error);
    }
  }

  if (isLoading) {
    return <div className="p-8 text-slate-600">Loading departments...</div>;
  }

  if (isError) {
    return <div className="p-8 text-red-600">Unable to load departments.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Administration</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Department Management</h1>
            <p className="mt-2 text-sm text-slate-500">Manage active organizational units before they are used in workflow routing.</p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Department
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_180px]">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              className="w-full bg-transparent text-sm outline-none"
              placeholder="Search by department name or code"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as "All" | "Active" | "Inactive")}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active only</option>
            <option value="Inactive">Inactive only</option>
          </select>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-700">
              <Building2 className="h-4 w-4" />
              <span className="text-sm font-medium">Total departments</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{departments.length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-700">
              <Power className="h-4 w-4" />
              <span className="text-sm font-medium">Active</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{departments.filter((item) => item.is_active).length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-700">
              <Power className="h-4 w-4" />
              <span className="text-sm font-medium">Inactive</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{departments.filter((item) => !item.is_active).length}</p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-medium">Department</th>
                <th className="py-3 pr-4 font-medium">Code</th>
                <th className="py-3 pr-4 font-medium">Description</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments.map((department) => (
                <tr key={department.id} className="border-b border-slate-100">
                  <td className="py-4 pr-4">
                    <div className="font-medium text-slate-900">{department.name}</div>
                  </td>
                  <td className="py-4 pr-4 text-slate-700">{department.code}</td>
                  <td className="py-4 pr-4 text-slate-600">{department.description || "No description"}</td>
                  <td className="py-4 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        department.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {department.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button className="rounded-xl border border-slate-200 p-2 text-slate-700" onClick={() => setEditingDepartment(department)}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button className="rounded-xl border border-slate-200 p-2 text-slate-700" disabled={toggling} onClick={() => handleToggle(department.id)}>
                        <Power className="h-4 w-4" />
                      </button>
                      <button className="rounded-xl border border-rose-200 p-2 text-rose-700" disabled={deleting} onClick={() => handleDelete(department.id)}>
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
        <DepartmentModal
          title="Create department"
          submitLabel="Create"
          initialValue={emptyForm}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
          loading={creating}
        />
      ) : null}

      {editingDepartment ? (
        <DepartmentModal
          title="Edit department"
          submitLabel="Save changes"
          initialValue={{
            name: editingDepartment.name,
            code: editingDepartment.code,
            description: editingDepartment.description || "",
            is_active: editingDepartment.is_active ?? true,
          }}
          onClose={() => setEditingDepartment(null)}
          onSubmit={handleUpdate}
          loading={updating}
        />
      ) : null}
    </main>
  );
}
