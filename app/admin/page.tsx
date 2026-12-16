"use client";

import { Paged } from "@/components/app/Pagination";
import { useState } from "react";
import { Loadable } from "@/components/app/Loadable";
import { api } from "@/lib/api-client";
import { useApi, useMe } from "@/lib/hooks";
import { toast } from "@/lib/toast";

type Users = { total: number; users: { id: string; name: string; email: string; role: string; banned: boolean; createdAt: string }[] };

export default function AdminPage() {
  const { data: me } = useMe();
  const isAdmin = me?.user.role === "admin";
  // Only asked for once we know it's an admin; the API refuses everyone else anyway.
  const list = useApi<Users>(isAdmin ? "admin/users" : null);
  const [pending, setPending] = useState("");

  if (me && !isAdmin) return <p className="p-10 text-center text-sm text-muted">Not found.</p>;

  return (
    <Loadable swr={list}>
      {({ users, total }) => (
        <>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="mt-1 text-sm text-muted">{total > users.length ? `Newest ${users.length} of ${total}` : `${total} in total`}</p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-line">
            <Paged items={users}>{(pageRows) => (
<table className="w-full text-start text-sm">
              <thead className="bg-paper text-muted">
                <tr>
                  {["Name", "Email", "Role", "Joined", "Status", ""].map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((u) => (
                  <tr key={u.id} className="border-t border-line">
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{u.role}</td>
                    <td className="px-4 py-3">{new Date(u.createdAt).toLocaleDateString("en-GB")}</td>
                    <td className="px-4 py-3">{u.banned ? "Suspended" : "Active"}</td>
                    <td className="px-4 py-3 text-end">
                      {u.id !== me?.user.id && (
                        <button
                          type="button"
                          disabled={pending === u.id}
                          onClick={async () => {
                            setPending(u.id);
                            const { error } = await api(`admin/users/${u.id}/suspend`, { suspended: !u.banned });
                            setPending("");
                            if (error) return void toast.error("Couldn’t update the user", error);
                            toast.success(u.banned ? `${u.name} restored` : `${u.name} suspended`);
                            list.mutate();
                          }}
                          className="font-medium text-gold-deep"
                        >
                          {u.banned ? "Restore" : "Suspend"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
)}</Paged>
          </div>
        </>
      )}
    </Loadable>
  );
}
