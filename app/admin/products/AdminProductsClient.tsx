"use client";

import { useState } from "react";
import { formatINR, slugify } from "@/lib/utils";
import type { ProductCard } from "@/lib/data";

type Category = { _id: string; name: string; slug: string };
type Product = ProductCard & { active: boolean };

const empty = {
  name: "", slug: "", description: "", price: "", compareAtPrice: "",
  image: "", category: "", stock: "", featured: false, active: true,
};

export function AdminProductsClient({ initialProducts, categories }: { initialProducts: Product[]; categories: Category[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function set<K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) {
    setForm((f) => ({ ...f, [k]: v, ...(k === "name" && !editingId ? { slug: slugify(String(v)) } : {}) }));
  }

  function startEdit(p: Product) {
    setEditingId(p._id);
    setForm({
      name: p.name, slug: p.slug, description: p.description, price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
      image: p.image, category: p.category?._id || "", stock: String(p.stock),
      featured: p.featured, active: p.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() { setEditingId(null); setForm(empty); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg(null);
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      stock: Number(form.stock),
    };
    try {
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { setMsg({ type: "error", text: data.errors?.join(" ") || data.message || "Save failed" }); return; }
      setMsg({ type: "success", text: editingId ? "Product updated." : "Product created." });
      reset();
      window.location.reload();
    } catch {
      setMsg({ type: "error", text: "Something went wrong." });
    } finally { setLoading(false); }
  }

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) setProducts((ps) => ps.filter((p) => p._id !== id));
    else alert("Could not delete product.");
  }

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#e6e1d9] p-6 md:p-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="font-display text-[1.6rem] text-[#1a1a18]">{editingId ? "Edit product" : "Add product"}</h2>
          {editingId && <button onClick={reset} className="btn btn-ghost btn-sm">Cancel edit</button>}
        </div>
        {msg && <div className={`notice ${msg.type === "error" ? "notice-error" : "notice-success"}`}>{msg.text}</div>}
        <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
          <div className="field">
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input" value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="slug">Slug</label>
            <input id="slug" className="input" value={form.slug} onChange={(e) => set("slug", e.target.value)} required pattern="[a-z0-9-]+" />
          </div>
          <div className="field md:col-span-2">
            <label className="label" htmlFor="description">Description</label>
            <textarea id="description" className="input min-h-[100px]" value={form.description} onChange={(e) => set("description", e.target.value)} required minLength={10} />
          </div>
          <div className="field">
            <label className="label" htmlFor="price">Price (INR)</label>
            <input id="price" type="number" min="0" step="1" className="input" value={form.price} onChange={(e) => set("price", e.target.value)} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="compareAtPrice">Compare-at price (optional)</label>
            <input id="compareAtPrice" type="number" min="0" step="1" className="input" value={form.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="image">Image URL</label>
            <input id="image" type="url" className="input" value={form.image} onChange={(e) => set("image", e.target.value)} required placeholder="https://..." />
          </div>
          <div className="field">
            <label className="label" htmlFor="category">Category</label>
            <select id="category" className="input" value={form.category} onChange={(e) => set("category", e.target.value)} required>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="stock">Stock</label>
            <input id="stock" type="number" min="0" step="1" className="input" value={form.stock} onChange={(e) => set("stock", e.target.value)} required />
          </div>
          <div className="field flex items-end gap-6 pb-2">
            <label className="inline-flex items-center gap-2 text-[0.9rem] text-[#3f3d3a]">
              <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="accent-[#c45d2c]" />
              Featured
            </label>
            <label className="inline-flex items-center gap-2 text-[0.9rem] text-[#3f3d3a]">
              <input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} className="accent-[#c45d2c]" />
              Active
            </label>
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? "Saving..." : editingId ? "Update product" : "Create product"}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-[#e6e1d9]">
        <div className="p-5 md:p-6 border-b border-[#e6e1d9]">
          <h2 className="font-display text-[1.5rem] text-[#1a1a18]">Products ({products.length})</h2>
        </div>
        {products.length === 0 ? (
          <div className="p-8 text-[#6f6c66]">No products yet. Add one above or run the seed.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt="" className="w-10 h-12 object-cover bg-[#f3efe9]" />
                        <div>
                          <p className="font-medium text-[#1a1a18]">{p.name}</p>
                          <p className="text-[0.75rem] text-[#8a8680]">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-[#5f5c57]">{p.category?.name || "—"}</td>
                    <td className="text-[#1a1a18]">{formatINR(p.price)}</td>
                    <td className="text-[#5f5c57]">{p.stock}</td>
                    <td>
                      <span className={`status ${p.active ? "status-delivered" : "status-cancelled"}`}>{p.active ? "Active" : "Inactive"}</span>
                      {p.featured && <span className="ml-2 badge">Featured</span>}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(p)} className="btn btn-ghost btn-sm">Edit</button>
                        <button onClick={() => remove(p._id)} className="btn btn-ghost btn-sm text-[#c0392b]">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
