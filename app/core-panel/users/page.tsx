import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import Link from "next/link";
import { Search, ShieldAlert, ShieldCheck, User as UserIcon } from "lucide-react";

export const metadata = {
  title: "User Directory | NetSec Academy Admin",
};

export default async function UserDirectoryPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams.q || "";

  // Require at least SUPER_ADMIN to see the full directory
  await requireRole("isSuperAdmin");

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      xp: true,
      isSuspended: true,
      lastStudyDate: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <UserIcon className="w-6 h-6 text-primary" />
            User Directory
          </h1>
          <p className="text-sm text-gray-500">Manage all academy registrations and access policies.</p>
        </div>

        {/* Server-Side Search Bar */}
        <form className="relative w-full sm:w-72" action="/core-panel/users" method="GET">
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search name or email..."
            suppressHydrationWarning
            className="w-full bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block pl-10 p-2.5 placeholder-gray-400 transition-colors shadow-sm"
          />

          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-4 h-4 text-gray-400" />
          </div>
          <button type="submit" className="hidden">Search</button>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">User</th>
                <th scope="col" className="px-6 py-4 font-semibold">Role</th>
                <th scope="col" className="px-6 py-4 font-semibold text-right">Total XP</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">Status</th>
                <th scope="col" className="px-6 py-4 font-semibold">Last Engagement</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-3 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 text-sm block">{user.name || "Anonymous User"}</span>
                      <span className="text-xs text-gray-500 font-mono">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border ${user.role === 'SUPER_ADMIN' ? 'bg-red-50 text-red-600 border-red-200' : user.role === 'CONTENT_ADMIN' ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-3 whitespace-nowrap text-right font-black text-primary">
                    {user.xp.toLocaleString()}
                  </td>
                  <td className="px-6 py-3 whitespace-nowrap text-center">
                    {user.isSuspended ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-200">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Suspended
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-600 border border-green-200">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">
                    {user.lastStudyDate ? new Date(user.lastStudyDate).toLocaleDateString() : "Never"}
                  </td>
                  <td className="px-6 py-3 whitespace-nowrap text-center">
                    <Link
                      href={`/core-panel/users/${user.id}`}
                      className="inline-flex items-center justify-center px-4 py-1.5 text-xs font-bold text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors border border-gray-700"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {query ? "No users mapping to that search query." : "No users found in the database."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 px-2">
        <span>Showing {users.length} user records matching query.</span>
        <span>Secure Next.js Server Rendering natively protected by Role-Based Access Controls (RBAC).</span>
      </div>
    </div>
  );
}
