import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import {
  adminListInquiries,
  adminUpdateInquiryStatus,
  adminDeleteInquiry,
} from "@/lib/contact.functions";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/admin/contact-inquiries")({
  head: () => ({
    meta: [
      { title: "Contact Inquiries — Admin — HM Jewellery" },
      { name: "description", content: "Manage contact inquiries at HM Jewellery." },
      { property: "og:title", content: "Contact Inquiries — HM Jewellery" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Contact Inquiries — HM Jewellery" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/admin/contact-inquiries` }],
  }),
  component: AdminContactInquiries,
});

function AdminContactInquiries() {
  const qc = useQueryClient();
  const listFn = useServerFn(adminListInquiries);
  const updateFn = useServerFn(adminUpdateInquiryStatus);
  const deleteFn = useServerFn(adminDeleteInquiry);

  const [search, setSearch] = useState("");
  const { data: inquiries } = useQuery({
    queryKey: ["admin-contact-inquiries", search],
    queryFn: () => listFn({ data: search || undefined }),
  });

  const [viewing, setViewing] = useState<any>(null);

  async function toggleRead(id: string, current: boolean) {
    try {
      await updateFn({ data: { id, read: !current } });
      toast.success(current ? "Marked as Unread" : "Marked as Read");
      qc.invalidateQueries({ queryKey: ["admin-contact-inquiries"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Update failed");
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this inquiry?")) return;
    try {
      await deleteFn({ data: { id } });
      toast.success("Deleted");
      setViewing(null);
      qc.invalidateQueries({ queryKey: ["admin-contact-inquiries"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Delete failed");
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Contact Inquiries</h1>
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64 border border-ink/30 bg-ivory px-3 py-2 text-sm"
        />
      </div>

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/15 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {inquiries?.map((i) => (
              <tr key={i.id} className={i.read ? "" : "bg-ink/5"}>
                <td className="px-4 py-3 font-serif">{i.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{i.email}</td>
                <td className="max-w-xs truncate px-4 py-3 text-muted-foreground">{i.message}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                  {new Date(i.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs uppercase tracking-wider ${i.read ? "text-muted-foreground" : "font-semibold text-gold"}`}
                  >
                    {i.read ? "Read" : "Unread"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={() => setViewing(i)} className="text-gold hover:underline">
                    View
                  </button>
                  <button
                    onClick={() => toggleRead(i.id, i.read)}
                    className="ml-3 text-muted-foreground hover:underline"
                  >
                    {i.read ? "Unread" : "Read"}
                  </button>
                  <button
                    onClick={() => del(i.id)}
                    className="ml-3 text-destructive hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewing ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setViewing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-ink bg-ivory p-6"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="font-serif text-xl">{viewing.name}</h2>
                <p className="text-sm text-muted-foreground">{viewing.email}</p>
              </div>
              <span
                className={`text-xs uppercase tracking-wider ${viewing.read ? "text-muted-foreground" : "font-semibold text-gold"}`}
              >
                {viewing.read ? "Read" : "Unread"}
              </span>
            </div>
            <p className="mb-4 text-xs text-muted-foreground">
              {new Date(viewing.createdAt).toLocaleString()}
            </p>
            <div className="border-t border-ink/10 pt-4">
              <p className="whitespace-pre-wrap text-sm">{viewing.message}</p>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => toggleRead(viewing.id, viewing.read)}
                className="border border-ink/30 px-4 py-2 text-sm"
              >
                {viewing.read ? "Mark as Unread" : "Mark as Read"}
              </button>
              <button
                onClick={() => del(viewing.id)}
                className="border border-destructive/30 px-4 py-2 text-sm text-destructive"
              >
                Delete
              </button>
              <button
                onClick={() => setViewing(null)}
                className="border border-ink bg-ink px-4 py-2 text-sm uppercase tracking-wider text-ivory"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
