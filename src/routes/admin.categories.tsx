import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listCategories, adminUpsertCategory, adminDeleteCategory } from "@/lib/products.functions";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/admin/categories")({
  head: () => ({
    meta: [
      { title: "Categories — Admin — HM Jewellery" },
      { name: "description", content: "Manage categories at HM Jewellery." },
      { property: "og:title", content: "Categories — HM Jewellery" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Categories — HM Jewellery" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/admin/categories` }],
  }),
  component: AdminCategories,
});

type Form = {
  id?: string;
  slug: string;
  name: string;
};

const EMPTY: Form = {
  slug: "",
  name: "",
};

function AdminCategories() {
  const qc = useQueryClient();
  const listFn = useServerFn(listCategories);
  const saveFn = useServerFn(adminUpsertCategory);
  const delFn = useServerFn(adminDeleteCategory);

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => listFn(),
  });

  const [editing, setEditing] = useState<Form | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await saveFn({ data: editing });
      toast.success("Saved");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Save failed");
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this category?")) return;
    try {
      await delFn({ data: { id } });
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Delete failed");
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Categories</h1>
        <button
          onClick={() => setEditing({ ...EMPTY })}
          className="border border-ink bg-ink px-4 py-2 text-sm uppercase tracking-wider text-ivory"
        >
          New category
        </button>
      </div>

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/15 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Product count</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {categories?.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-serif">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.slug}</td>
                <td className="px-4 py-3">{c.productCount}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() =>
                      setEditing({
                        id: c.id,
                        slug: c.slug,
                        name: c.name,
                      })
                    }
                    className="text-gold hover:underline"
                  >
                    Edit
                  </button>
                  <button onClick={() => del(c.id)} className="ml-3 text-destructive hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={() => setEditing(null)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-ink bg-ivory p-6"
          >
            <h2 className="font-serif text-2xl">{editing.id ? "Edit category" : "New category"}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-sm">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Name</span>
                  <input
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full border border-ink/30 bg-ivory px-3 py-2"
                  />
                </label>
              </div>
              <div>
                <label className="text-sm">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Slug</span>
                  <input
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="w-full border border-ink/30 bg-ivory px-3 py-2"
                  />
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="border border-ink/30 px-4 py-2 text-sm">
                Cancel
              </button>
              <button className="border border-ink bg-ink px-4 py-2 text-sm uppercase tracking-wider text-ivory">
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}