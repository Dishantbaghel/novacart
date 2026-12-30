"use client";

import { useState } from "react";
import { slugify } from "@/lib/utils";

type Category = { _id: string; name: string; slug: string; description: string };

export function AdminCategoriesClient({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description }),
      });
      const data = await res.json();
      if (!res.ok) { setMsg({ type: "error", text: data.errors?.join(" ") || data.message || "Could not create category." }); return; }
      setCategories((c) => [...c, data.data.category].sort((a, b) => a.name.localeCompare(b.name)));
      setName(""); setSlug(""); setDescription("");
      setMsg({ type: "success", text: "Category created." });
    } catch {
      setMsg({ type: "error", text: "Something went wrong." });
    } finally { setLoading(false); }
  }

  return (
    <div className="grid lg:grid-cols-[420px_1fr] gap-8 items-start">
      <div className="bg-white border border-[#e6e1d9] p-6 md:p-7">
        <h2 className="font-display text-[1.6rem] text-[#1a1a18] mb-6">Add category</h2>
        {msg && <div className={`notice ${msg.type === "error" ? "notice-error" : "notice-success"}`}>{msg.text}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input" value={name} onChange={(e) => { setName(e.target.value); setSlug(slugify(e.target.value)); }} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="slug">Slug</label>
            <input id="slug" className="input" value={slug} onChange={(e) => setSlug(e.target.value)} required pattern="[a-z0-9-]+" />
          </div>
          <div className="field">
            <label className="label" htmlFor="description">Description (optional)</label>
            <input id="description" className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Creating..." : "Create category"}
          </button>
        </form>
      </div>

      <div className="bg-white border border-[#e6e1d9]">
        <div className="p-5 md:p-6 border-b border-[#e6e1d9]">
          <h2 className="font-display text-[1.5rem] text-[#1a1a18]">Categories ({categories.length})</h2>
        </div>
        {categories.length === 0 ? (
          <div className="p-8 text-[#6f6c66]">No categories yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Slug</th><th>Description</th></tr></thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id}>
                    <td className="font-medium text-[#1a1a18]">{c.name}</td>
                    <td className="text-[#7a7772]">{c.slug}</td>
                    <td className="text-[#5f5c57]">{c.description || "—"}</td>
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
