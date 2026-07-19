import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listProducts, listCategories, adminUpsertProduct, adminDeleteProduct } from "@/lib/products.functions";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/admin/products")({ component: AdminProducts });

type Form = {
  id?: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  material: string;
  categoryId: string;
  images: string[];
  stockQuantity: number;
  isFeatured: boolean;
};

const EMPTY: Form = {
  slug: "",
  name: "",
  description: "",
  price: 0,
  material: "Gold",
  categoryId: "",
  images: [],
  stockQuantity: 0,
  isFeatured: false,
};

function AdminProducts() {
  const qc = useQueryClient();
  const listFn = useServerFn(listProducts);
  const catsFn = useServerFn(listCategories);
  const saveFn = useServerFn(adminUpsertProduct);
  const delFn = useServerFn(adminDeleteProduct);

  const { data: products } = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => listFn({ data: { limit: 100 } }),
  });
  const { data: cats } = useQuery({ queryKey: ["categories"], queryFn: () => catsFn() });

  const [editing, setEditing] = useState<Form | null>(null);
  const [imgInput, setImgInput] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await saveFn({ data: editing });
      toast.success("Saved");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin-products"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Save failed");
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      await delFn({ data: { id } });
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin-products"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Delete failed");
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Products</h1>
        <button
          onClick={() => setEditing({ ...EMPTY, categoryId: cats?.[0]?.id ?? "" })}
          className="border border-ink bg-ink px-4 py-2 text-sm uppercase tracking-wider text-ivory"
        >
          New product
        </button>
      </div>

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/15 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {products?.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-serif">{p.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.categoryName}</td>
                <td className="px-4 py-3">{formatPrice(p.price)}</td>
                <td className="px-4 py-3">{p.stockQuantity}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() =>
                      setEditing({
                        id: p.id,
                        slug: p.slug,
                        name: p.name,
                        description: p.description,
                        price: p.price,
                        material: p.material,
                        categoryId: p.categoryId,
                        images: p.images,
                        stockQuantity: p.stockQuantity,
                        isFeatured: p.isFeatured,
                      })
                    }
                    className="text-gold hover:underline"
                  >
                    Edit
                  </button>
                  <button onClick={() => del(p.id)} className="ml-3 text-destructive hover:underline">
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
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-ink bg-ivory p-6"
          >
            <h2 className="font-serif text-2xl">{editing.id ? "Edit product" : "New product"}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input label="Name" v={editing.name} on={(v) => setEditing({ ...editing, name: v })} />
              <Input label="Slug" v={editing.slug} on={(v) => setEditing({ ...editing, slug: v })} />
              <Input label="Material" v={editing.material} on={(v) => setEditing({ ...editing, material: v })} />
              <label className="text-sm">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Category</span>
                <select
                  value={editing.categoryId}
                  onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                >
                  {cats?.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <Input label="Price" type="number" v={String(editing.price)} on={(v) => setEditing({ ...editing, price: Number(v) })} />
              <Input label="Stock" type="number" v={String(editing.stockQuantity)} on={(v) => setEditing({ ...editing, stockQuantity: Number(v) })} />
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Description</span>
                <textarea
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  rows={3}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Images (URLs)</span>
                <div className="flex gap-2">
                  <input value={imgInput} onChange={(e) => setImgInput(e.target.value)} className="flex-1 border border-ink/30 bg-ivory px-3 py-2" placeholder="https://…" />
                  <button
                    type="button"
                    onClick={() => {
                      if (imgInput) {
                        setEditing({ ...editing, images: [...editing.images, imgInput] });
                        setImgInput("");
                      }
                    }}
                    className="border border-ink px-4 text-sm"
                  >
                    Add
                  </button>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {editing.images.map((u, i) => (
                    <li key={i} className="flex justify-between gap-2">
                      <span className="truncate">{u}</span>
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, images: editing.images.filter((_, j) => j !== i) })}
                        className="text-destructive"
                      >
                        remove
                      </button>
                    </li>
                  ))}
                </ul>
              </label>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                />
                Featured on home page
              </label>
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

function Input({ label, v, on, type = "text" }: { label: string; v: string; on: (v: string) => void; type?: string }) {
  return (
    <label className="text-sm">
      <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <input type={type} value={v} onChange={(e) => on(e.target.value)} className="w-full border border-ink/30 bg-ivory px-3 py-2" />
    </label>
  );
}
