import React, { useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, Utensils, Tags, LoaderCircle } from "lucide-react";
import { supabase } from "../../lib/supabase";

const field = "w-full rounded-lg border border-[#eae2da] bg-white px-3 py-[11px] text-[12px] text-brand-ink outline-none focus:border-brand-orange";
const label = "grid gap-[7px] text-[11px] font-bold text-[#49362e]";
const button = "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border-0 bg-brand-orange px-4 text-[11px] font-bold text-white disabled:opacity-50";

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function Menu() {
  const [tab, setTab] = useState("items");
  const [items, setItems] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [itemForm, setItemForm] = useState({ vendor_id: "", branch_id: "", category_id: "", name: "", description: "", price: "", image_url: "" });
  const [categoryName, setCategoryName] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    const [itemResult, vendorResult, categoryResult] = await Promise.all([
      supabase.from("menu_items").select("id,name,price_kobo,is_active,image_url,vendor_id,branch_id,category_id,vendor:vendors!menu_items_vendor_id_fkey(name),branch:vendor_branches!menu_items_branch_vendor_fkey(name,city),category:food_categories!menu_items_category_id_fkey(name)").order("created_at", { ascending: false }),
      supabase.from("vendors").select("id,name,status,vendor_branches(id,name,city,is_active)").order("name"),
      supabase.from("food_categories").select("id,name,slug,is_active,sort_order").order("sort_order").order("name"),
    ]);
    const firstError = itemResult.error || vendorResult.error || categoryResult.error;
    if (firstError) {
      console.error("Menu management load failed:", firstError);
      setError("Unable to load menu data. Check your administrator access and refresh.");
    } else {
      setItems(itemResult.data || []);
      setVendors(vendorResult.data || []);
      setCategories(categoryResult.data || []);
    }
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  const selectedVendor = vendors.find((vendor) => vendor.id === itemForm.vendor_id);
  const branches = useMemo(() => (selectedVendor?.vendor_branches || []).filter((branch) => branch.is_active), [selectedVendor]);
  const activeItems = items.filter((item) => item.is_active).length;

  function changeItem(fieldName, value) {
    setItemForm((current) => ({
      ...current,
      [fieldName]: value,
      ...(fieldName === "vendor_id" ? { branch_id: "" } : {}),
    }));
  }

  async function createCategory(event) {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name) return;
    setSaving(true);
    setError("");
    setNotice("");
    const { error: insertError } = await supabase.from("food_categories").insert({ name, slug: slugify(name), sort_order: categories.length, is_active: true });
    if (insertError) {
      console.error(insertError);
      setError(insertError.code === "23505" ? "That category already exists." : "Could not create category. Check your permissions and try again.");
    } else {
      setCategoryName("");
      setNotice("Category created.");
      await loadData();
    }
    setSaving(false);
  }

  async function createItem(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const priceNaira = Number(itemForm.price);
    if (!Number.isFinite(priceNaira) || priceNaira <= 0 || !Number.isInteger(priceNaira * 100)) {
      setError("Enter a valid price in naira (up to 2 decimal places).");
      setSaving(false);
      return;
    }
    const { error: insertError } = await supabase.from("menu_items").insert({
      vendor_id: itemForm.vendor_id,
      branch_id: itemForm.branch_id,
      category_id: itemForm.category_id || null,
      name: itemForm.name.trim(),
      slug: slugify(itemForm.name),
      description: itemForm.description.trim() || null,
      image_url: itemForm.image_url.trim() || null,
      price_kobo: Math.round(priceNaira * 100),
      is_active: true,
    });
    if (insertError) {
      console.error(insertError);
      setError("Could not save this menu item. Verify the vendor, branch, category and your admin permissions.");
    } else {
      setItemForm({ vendor_id: "", branch_id: "", category_id: "", name: "", description: "", price: "", image_url: "" });
      setNotice("Menu item added. It will appear publicly when its vendor is active.");
      await loadData();
    }
    setSaving(false);
  }

  async function toggleItem(item) {
    setError("");
    const { error: updateError } = await supabase.from("menu_items").update({ is_active: !item.is_active }).eq("id", item.id);
    if (updateError) {
      console.error(updateError);
      setError("Unable to update this menu item.");
    } else {
      setItems((current) => current.map((row) => row.id === item.id ? { ...row, is_active: !row.is_active } : row));
    }
  }

  return (
    <div className="text-brand-ink">
      <div className="mb-7 flex items-center justify-between gap-4 bp600:flex-col bp600:items-start">
        <div>
          <span className="text-[10px] font-extrabold tracking-[1.5px] text-brand-orange">MARKETPLACE MANAGEMENT</span>
          <h1 className="mb-2 mt-2 font-display text-[28px] font-bold">Menu management</h1>
          <p className="m-0 text-[13px] text-[#776b63]">Manage food categories and the items vendors publish.</p>
        </div>
        <button className={button} onClick={loadData} disabled={loading}><RefreshCw size={15} /> Refresh</button>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-3 bp600:grid-cols-1">
        <div className="rounded-xl border border-[#eae2da] bg-white p-4"><span className="text-[11px] text-[#776b63]">Menu items</span><strong className="mt-1 block text-[25px]">{items.length}</strong></div>
        <div className="rounded-xl border border-[#eae2da] bg-white p-4"><span className="text-[11px] text-[#776b63]">Published items</span><strong className="mt-1 block text-[25px]">{activeItems}</strong></div>
        <div className="rounded-xl border border-[#eae2da] bg-white p-4"><span className="text-[11px] text-[#776b63]">Categories</span><strong className="mt-1 block text-[25px]">{categories.length}</strong></div>
      </div>

      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("items")} className={tab === "items" ? button : "rounded-lg border border-[#eae2da] bg-white px-4 py-2 text-[11px] font-bold"}><Utensils size={15} className="inline mr-1" /> Menu items</button>
        <button onClick={() => setTab("categories")} className={tab === "categories" ? button : "rounded-lg border border-[#eae2da] bg-white px-4 py-2 text-[11px] font-bold"}><Tags size={15} className="inline mr-1" /> Categories</button>
      </div>

      {error && <div role="alert" className="mb-4 rounded-lg border border-[#f0c7bf] bg-[#fff3f0] px-4 py-3 text-[12px] text-[#a63c2b]">{error}</div>}
      {notice && <div role="status" className="mb-4 rounded-lg border border-[#cde6d4] bg-[#eff8f1] px-4 py-3 text-[12px] text-[#278052]">{notice}</div>}

      {loading ? <div className="flex min-h-[220px] items-center justify-center gap-2 text-[12px] text-[#776b63]"><LoaderCircle className="animate-spin" size={20} /> Loading menu data…</div> : tab === "items" ? (
        <div className="grid grid-cols-[minmax(280px,0.8fr)_1.2fr] gap-5 bp900:grid-cols-1">
          <form onSubmit={createItem} className="h-max rounded-xl border border-[#eae2da] bg-white p-5">
            <h2 className="mb-4 mt-0 text-[15px] font-bold">Add menu item</h2>
            <div className="grid gap-3">
              <label className={label}>Vendor *
                <select className={field} required value={itemForm.vendor_id} onChange={(e) => changeItem("vendor_id", e.target.value)}>
                  <option value="">Choose vendor</option>
                  {vendors.map((vendor) => <option key={vendor.id} value={vendor.id}>{vendor.name} ({vendor.status})</option>)}
                </select>
              </label>
              <label className={label}>Branch *
                <select className={field} required value={itemForm.branch_id} onChange={(e) => changeItem("branch_id", e.target.value)} disabled={!itemForm.vendor_id}>
                  <option value="">Choose branch</option>
                  {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name} — {branch.city}</option>)}
                </select>
              </label>
              <label className={label}>Category
                <select className={field} value={itemForm.category_id} onChange={(e) => changeItem("category_id", e.target.value)}>
                  <option value="">Uncategorised</option>
                  {categories.filter((category) => category.is_active).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
              <label className={label}>Meal name *
                <input className={field} required maxLength={120} value={itemForm.name} onChange={(e) => changeItem("name", e.target.value)} placeholder="e.g. Jollof rice and chicken" />
              </label>
              <label className={label}>Description
                <textarea className={field} rows={3} value={itemForm.description} onChange={(e) => changeItem("description", e.target.value)} placeholder="Describe the meal…" />
              </label>
              <label className={label}>Price (₦) *
                <input className={field} type="number" min="0.01" step="0.01" required value={itemForm.price} onChange={(e) => changeItem("price", e.target.value)} placeholder="2500" />
              </label>
              <label className={label}>Image URL
                <input className={field} type="url" value={itemForm.image_url} onChange={(e) => changeItem("image_url", e.target.value)} placeholder="https://…" />
              </label>
              <button className={button} type="submit" disabled={saving || !vendors.length}>{saving ? "Saving…" : <><Plus size={16} /> Add menu item</>}</button>
            </div>
            <p className="mb-0 mt-3 text-[10px] leading-[1.6] text-[#93857c]">New items are marked active. They become visible on the public storefront only when their vendor is active and their branch is active.</p>
          </form>

          <section className="overflow-hidden rounded-xl border border-[#eae2da] bg-white">
            <div className="border-b border-[#eee8e2] p-4"><h2 className="m-0 text-[14px] font-bold">Existing menu items</h2></div>
            {items.length ? <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left text-[11px]">
              <thead className="bg-[#fffaf5] text-[9px] tracking-wide text-[#93857c]"><tr><th className="p-3">ITEM</th><th className="p-3">VENDOR / BRANCH</th><th className="p-3">PRICE</th><th className="p-3">STATUS</th><th className="p-3">ACTION</th></tr></thead>
              <tbody>{items.map((item) => <tr key={item.id} className="border-t border-[#f0ebe6]"><td className="p-3"><strong>{item.name}</strong><small className="mt-1 block text-[#93857c]">{item.category?.name || "Uncategorised"}</small></td><td className="p-3">{item.vendor?.name || "—"}<small className="mt-1 block text-[#93857c]">{item.branch?.name || item.branch?.city || "—"}</small></td><td className="p-3">₦{(Number(item.price_kobo || 0) / 100).toLocaleString("en-NG")}</td><td className="p-3">{item.is_active ? "Active" : "Hidden"}</td><td className="p-3"><button className="rounded-md border border-[#eae2da] px-3 py-2" onClick={() => toggleItem(item)}>{item.is_active ? "Hide" : "Publish"}</button></td></tr>)}</tbody>
            </table></div> : <div className="px-4 py-12 text-center text-[12px] text-[#93857c]">No menu items yet. Add the first item using the form.</div>}
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(280px,0.7fr)_1.3fr] gap-5 bp900:grid-cols-1">
          <form onSubmit={createCategory} className="h-max rounded-xl border border-[#eae2da] bg-white p-5">
            <h2 className="mb-4 mt-0 text-[15px] font-bold">Add food category</h2>
            <label className={label}>Category name *
              <input className={field} required maxLength={80} value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="e.g. Rice dishes" />
            </label>
            <button className={button + " mt-4"} type="submit" disabled={saving}>{saving ? "Saving…" : <><Plus size={16} /> Add category</>}</button>
          </form>
          <section className="rounded-xl border border-[#eae2da] bg-white">
            <div className="border-b border-[#eee8e2] p-4"><h2 className="m-0 text-[14px] font-bold">Food categories</h2></div>
            {categories.length ? categories.map((category) => <div key={category.id} className="flex items-center justify-between border-t border-[#f0ebe6] px-4 py-3 text-[12px]"><span>{category.name}</span><span className={category.is_active ? "text-[#278052]" : "text-[#93857c]"}>{category.is_active ? "Active" : "Inactive"}</span></div>) : <p className="px-4 py-10 text-center text-[12px] text-[#93857c]">No categories yet. Create your first category.</p>}
          </section>
        </div>
      )}
    </div>
  );
}
