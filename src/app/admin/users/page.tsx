import { Suspense } from "react";
import { getAdminUsers } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import AdminLoading from "../loading";

async function AdminUsersContent() {
  await requireAdmin("/admin/users");
  const users = await getAdminUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Users ({users.length})
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Registered storefront accounts, roles, and total orders placed.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Wishlist</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3 font-medium text-white">
                  {user.name}
                </td>
                <td className="px-4 py-3 text-slate-300">{user.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      user.role === "ADMIN"
                        ? "rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase text-indigo-300"
                        : "rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-300"
                    }
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold text-white">
                  {user.orderCount ?? 0}
                </td>
                <td className="px-4 py-3 text-slate-300">
                  {user.wishlist.length} items
                </td>
                <td className="px-4 py-3 text-xs text-slate-400">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminUsersContent />
    </Suspense>
  );
}
