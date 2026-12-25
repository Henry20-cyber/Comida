
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Store,
  MapPin,
  Phone,
  MoreHorizontal,
  X,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const emptyForm = {
  name: "",
  description: "",
  phone: "",
  whatsapp_phone: "",
  branch_name: "",
  address: "",
  city: "Owerri",
};

const statusLabels = {
  draft: "Draft",
  active: "Active",
  paused: "Paused",
  suspended: "Suspended",
};

const statusStyles = {
  active: "bg-[#e8f5ed] text-[#278052]",
  draft: "bg-[#fff3d9] text-[#91651c]",
  paused: "bg-[#eeeae6] text-[#776b63]",
  suspended: "bg-[#fff0ed] text-[#a63c2b]",
};

const primaryButtonClass =
  "vendors-primary-button inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-[9px] rounded-lg border-0 bg-brand-orange px-4 text-[12px] font-bold text-white [transition:background_.2s] enabled:hover:bg-[#cf5125] disabled:cursor-not-allowed disabled:opacity-60 bp520:min-h-[41px]";

const fieldClass =
  "w-full rounded-lg border border-[#eae2da] bg-white px-3 py-[11px] text-[12px] font-normal text-brand-ink outline-none focus:border-brand-orange focus:shadow-[0_0_0_3px_rgba(233,101,50,0.09)] disabled:bg-[#f7f3ef] disabled:text-[#93857c]";

const labelClass =
  "grid gap-[7px] text-[11px] font-bold text-[#49362e]";

const errorClass =
  "vendors-error m-[15px_20px] rounded-lg border border-[#f0c7bf] bg-[#fff3f0] px-[14px] py-3 text-[12px] text-[#a63c2b]";

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [pendingStatusIds, setPendingStatusIds] = useState(() => new Set());

  const loadControllerRef = useRef(null);
  const loadRequestIdRef = useRef(0);
  const mutationVersionRef = useRef(0);

  const loadVendors = useCallback(async () => {
    loadControllerRef.current?.abort();

    const controller = new AbortController();
    const requestId = ++loadRequestIdRef.current;
    const mutationVersion = mutationVersionRef.current;
    loadControllerRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("vendors")
        .select(`
          id,
          name,
          slug,
          phone,
          status,
          vendor_branches (
            address,
            city
          )
        `)
        .order("created_at", { ascending: false })
        .abortSignal(controller.signal);

      if (
        controller.signal.aborted ||
        requestId !== loadRequestIdRef.current
      ) {
        return;
      }

      if (mutationVersion !== mutationVersionRef.current) return;

      if (fetchError) {
        setError("Unable to load vendors. Please refresh and try again.");
        console.error(fetchError);
      } else {
        setVendors(data || []);
      }
    } catch (fetchError) {
      if (
        controller.signal.aborted ||
        requestId !== loadRequestIdRef.current
      ) {
        return;
      }

      setError("Unable to load vendors. Please refresh and try again.");
      console.error(fetchError);
    } finally {
      if (
        requestId === loadRequestIdRef.current &&
        !controller.signal.aborted
      ) {
        setLoading(false);

        if (loadControllerRef.current === controller) {
          loadControllerRef.current = null;
        }
      }
    }
  }, []);

  useEffect(() => {
    loadVendors();

    return () => {
      loadControllerRef.current?.abort();
      loadControllerRef.current = null;
      loadRequestIdRef.current += 1;
    };
  }, [loadVendors]);

  const filteredVendors = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return vendors;

    return vendors.filter((vendor) => {
      const branch = vendor.vendor_branches?.[0];

      return [
        vendor.name,
        vendor.phone,
        vendor.status,
        branch?.city,
        branch?.address,
      ].some((value) => value?.toLowerCase().includes(term));
    });
  }, [vendors, search]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setForm(emptyForm);
    setError("");
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const name = form.name.trim();
    const slug = createSlug(name);

    if (!slug) {
      setError("Enter a valid business name.");
      setSaving(false);
      return;
    }

    let createdVendorId = null;

    try {
      const { data: vendor, error: vendorError } = await supabase
        .from("vendors")
        .insert({
          name,
          slug,
          description: form.description.trim() || null,
          phone: form.phone.trim() || null,
          whatsapp_phone: form.whatsapp_phone.trim() || null,
          status: "draft",
        })
        .select("id, name, slug, phone, status")
        .single();

      if (vendorError) throw vendorError;

      createdVendorId = vendor.id;

      const branch = {
        name: form.branch_name.trim() || name,
        address: form.address.trim(),
        city: form.city.trim(),
      };

      const { error: branchError } = await supabase
        .from("vendor_branches")
        .insert({
          vendor_id: vendor.id,
          name: branch.name,
          address: branch.address,
          city: branch.city,
          state: "Imo",
          country: "Nigeria",
          is_active: true,
        });

      if (branchError) {
        const { error: rollbackError } = await supabase
          .from("vendors")
          .delete()
          .eq("id", createdVendorId);

        if (rollbackError) {
          console.error("Vendor rollback failed:", rollbackError);
        }

        throw branchError;
      }

      mutationVersionRef.current += 1;

      const createdVendor = {
        id: vendor.id,
        name: vendor.name ?? name,
        slug: vendor.slug ?? slug,
        phone: vendor.phone ?? (form.phone.trim() || null),
        status: vendor.status ?? "draft",
        vendor_branches: [
          {
            address: branch.address,
            city: branch.city,
          },
        ],
      };

      setVendors((current) => [
        createdVendor,
        ...current.filter((item) => item.id !== createdVendor.id),
      ]);
      setShowForm(false);
      setForm(emptyForm);
    } catch (err) {
      console.error("Vendor creation failed:", err);

      setError(
        err.code === "23505"
          ? "A vendor with this business URL already exists. Try a different name."
          : "Could not save the vendor. Check the information and try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(vendor) {
    const nextStatus =
      vendor.status === "active" ? "paused" : "active";

    const confirmed = window.confirm(
      `${nextStatus === "active" ? "Activate" : "Pause"} ${vendor.name}?`
    );

    if (!confirmed) return;

    setPendingStatusIds((current) => {
      const next = new Set(current);
      next.add(vendor.id);
      return next;
    });
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("vendors")
        .update({ status: nextStatus })
        .eq("id", vendor.id);

      if (updateError) {
        console.error(updateError);
        setError("Unable to update vendor status.");
      } else {
        mutationVersionRef.current += 1;
        setVendors((current) =>
          current.map((item) =>
            item.id === vendor.id
              ? { ...item, status: nextStatus }
              : item,
          ),
        );
      }
    } finally {
      setPendingStatusIds((current) => {
        const next = new Set(current);
        next.delete(vendor.id);
        return next;
      });
    }
  }

  const counts = {
    total: vendors.length,
    active: vendors.filter((v) => v.status === "active").length,
    draft: vendors.filter((v) => v.status === "draft").length,
    paused: vendors.filter((v) => v.status === "paused").length,
  };

  return (
    <div className="vendors-page text-brand-ink">
      <div className="vendors-heading mb-7 flex items-center justify-between gap-5 bp520:flex-col bp520:items-start">
        <div>
          <span className="vendors-eyebrow text-[10px] font-extrabold tracking-[1.5px] text-brand-orange">
            MARKETPLACE MANAGEMENT
          </span>
          <h1 className="mb-2 mt-2 font-display text-[28px] font-bold tracking-[-0.8px] bp520:text-[25px]">
            Vendors
          </h1>
          <p className="m-0 text-[13px] text-[#776b63]">
            Manage the businesses serving food through Comida.
          </p>
        </div>

        <button
          className={primaryButtonClass}
          onClick={() => {
            setError("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add vendor
        </button>
      </div>

      <div className="vendor-stats mb-[25px] grid grid-cols-4 gap-[15px] bp800:grid-cols-2">
        <div className="vendor-stat rounded-[12px] border border-[#eae2da] bg-white px-5 py-[19px]">
          <span className="mb-[10px] block text-[12px] text-[#776b63]">
            Total vendors
          </span>
          <strong className="font-display text-[27px]">{counts.total}</strong>
        </div>

        <div className="vendor-stat rounded-[12px] border border-[#eae2da] bg-white px-5 py-[19px]">
          <span className="mb-[10px] block text-[12px] text-[#776b63]">
            Active
          </span>
          <strong className="font-display text-[27px]">{counts.active}</strong>
        </div>

        <div className="vendor-stat rounded-[12px] border border-[#eae2da] bg-white px-5 py-[19px]">
          <span className="mb-[10px] block text-[12px] text-[#776b63]">
            Drafts
          </span>
          <strong className="font-display text-[27px]">{counts.draft}</strong>
        </div>

        <div className="vendor-stat rounded-[12px] border border-[#eae2da] bg-white px-5 py-[19px]">
          <span className="mb-[10px] block text-[12px] text-[#776b63]">
            Paused
          </span>
          <strong className="font-display text-[27px]">{counts.paused}</strong>
        </div>
      </div>

      <section className="vendors-panel overflow-hidden rounded-[13px] border border-[#eae2da] bg-white">
        <div className="vendors-toolbar flex items-center gap-3 border-b border-[#eee8e2] p-[21px] bp800:flex-wrap">
          <div className="mr-auto bp800:w-full">
            <h2 className="mb-[5px] mt-0 text-[15px] font-bold">All vendors</h2>
            <p className="m-0 text-[11px] text-[#776b63]">
              Your registered marketplace businesses
            </p>
          </div>

          <div className="vendors-search flex min-h-10 w-[min(260px,35%)] items-center gap-[9px] rounded-lg border border-[#eae2da] px-[11px] text-[#93857c] bp800:w-auto bp800:flex-1">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vendors..."
              className="w-full border-0 bg-transparent px-0.5 py-px text-[12px] text-brand-ink outline-none"
            />
          </div>

          <button
            className="vendors-refresh grid h-[39px] w-[39px] cursor-pointer place-items-center rounded-lg border border-[#eae2da] bg-white px-[6px] py-px text-[#776b63] disabled:opacity-50"
            onClick={loadVendors}
            disabled={loading || saving || pendingStatusIds.size > 0}
            aria-label="Refresh vendors"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {error && (
          <div className={errorClass} role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="vendors-loading flex min-h-[260px] flex-col items-center justify-center gap-3 px-5 py-[35px] text-center text-[12px] text-[#776b63]">
            <LoaderCircle className="vendors-spinner animate-vendor-spin" size={25} />
            Loading vendors...
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="vendors-empty flex min-h-[260px] flex-col items-center justify-center px-5 py-[35px] text-center">
            <div className="vendors-empty-icon grid h-[58px] w-[58px] place-items-center rounded-[16px] bg-[#fce5d5] text-brand-orange">
              <Store size={27} />
            </div>

            <h3 className="mx-0 mb-[7px] mt-[17px] text-[16px] font-bold">
              {search ? "No matching vendors" : "No vendors yet"}
            </h3>

            <p className="mb-5 mt-0 max-w-[340px] text-[12px] leading-[1.7] text-[#776b63]">
              {search
                ? "Try another search term."
                : "Start building your marketplace by onboarding your first vendor."}
            </p>

            {!search && (
              <button
                className={primaryButtonClass}
                onClick={() => setShowForm(true)}
              >
                <Plus size={17} />
                Add your first vendor
              </button>
            )}
          </div>
        ) : (
          <div className="vendors-table-wrap w-full overflow-x-auto">
            <table className="vendors-table w-full border-collapse whitespace-nowrap text-left">
              <thead>
                <tr>
                  <th className="bg-[#fffaf5] px-[19px] py-[14px] text-[9px] font-extrabold tracking-[0.8px] text-[#93857c]">
                    BUSINESS
                  </th>
                  <th className="bg-[#fffaf5] px-[19px] py-[14px] text-[9px] font-extrabold tracking-[0.8px] text-[#93857c]">
                    LOCATION
                  </th>
                  <th className="bg-[#fffaf5] px-[19px] py-[14px] text-[9px] font-extrabold tracking-[0.8px] text-[#93857c]">
                    PHONE
                  </th>
                  <th className="bg-[#fffaf5] px-[19px] py-[14px] text-[9px] font-extrabold tracking-[0.8px] text-[#93857c]">
                    STATUS
                  </th>
                  <th className="bg-[#fffaf5] px-[19px] py-[14px] text-[9px] font-extrabold tracking-[0.8px] text-[#93857c]">
                    ACTION
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredVendors.map((vendor) => {
                  const branch = vendor.vendor_branches?.[0];

                  return (
                    <tr key={vendor.id}>
                      <td className="border-t border-[#f0ebe6] px-[19px] py-[17px] text-[12px]">
                        <div className="vendor-business flex items-center gap-[11px]">
                          <div className="vendor-table-icon grid h-[37px] w-[37px] place-items-center rounded-[9px] bg-[#fce5d5] text-brand-orange">
                            <Store size={18} />
                          </div>

                          <div>
                            <strong className="mb-1 block text-[12px]">
                              {vendor.name}
                            </strong>
                            <span className="block text-[10px] text-[#93857c]">
                              /{vendor.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="border-t border-[#f0ebe6] px-[19px] py-[17px] text-[12px]">
                        <div className="vendor-location flex items-center gap-[7px] text-[#776b63]">
                          <MapPin size={15} />
                          <span className="grid gap-1">
                            {branch?.city || "Not specified"}
                            <small className="text-[10px] text-[#a3978f]">
                              {branch?.address || "No address"}
                            </small>
                          </span>
                        </div>
                      </td>

                      <td className="border-t border-[#f0ebe6] px-[19px] py-[17px] text-[12px]">
                        <span className="vendor-phone flex items-center gap-[7px] text-[#776b63]">
                          <Phone size={14} />
                          {vendor.phone || "Not provided"}
                        </span>
                      </td>

                      <td className="border-t border-[#f0ebe6] px-[19px] py-[17px] text-[12px]">
                        <span
                          className={`vendor-status inline-flex rounded-[20px] px-[9px] py-[6px] text-[10px] font-bold ${statusStyles[vendor.status] || ""}`}
                        >
                          {statusLabels[vendor.status] || vendor.status}
                        </span>
                      </td>

                      <td className="border-t border-[#f0ebe6] px-[19px] py-[17px] text-[12px]">
                        {vendor.status !== "suspended" && (
                          <button
                            className="vendor-action-button cursor-pointer rounded-[7px] border border-[#eae2da] bg-white px-[11px] py-[7px] text-[11px] text-[#49362e] enabled:hover:border-brand-orange enabled:hover:text-brand-orange disabled:cursor-wait disabled:opacity-50"
                            disabled={pendingStatusIds.has(vendor.id)}
                            onClick={() => changeStatus(vendor)}
                          >
                            {pendingStatusIds.has(vendor.id)
                              ? "Updating..."
                              : vendor.status === "active"
                                ? "Pause"
                                : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div
          className="vendor-modal-backdrop fixed inset-0 z-[200] grid place-items-center overflow-y-auto bg-[rgba(35,25,21,0.58)] p-5"
          onMouseDown={closeForm}
        >
          <section
            className="vendor-modal max-h-[calc(100vh_-_40px)] w-[min(100%,620px)] overflow-y-auto rounded-[15px] bg-white p-[27px] shadow-[0_25px_80px_rgba(0,0,0,0.2)] bp520:p-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vendor-form-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="vendor-modal-header mb-6 flex items-start justify-between gap-[15px]">
              <div>
                <span className="vendors-eyebrow text-[10px] font-extrabold tracking-[1.5px] text-brand-orange">
                  NEW BUSINESS
                </span>
                <h2
                  id="vendor-form-title"
                  className="mb-[5px] mt-[7px] font-display text-[22px] font-bold"
                >
                  Add a vendor
                </h2>
                <p className="m-0 text-[12px] text-[#776b63]">
                  Register a business and its first branch.
                </p>
              </div>

              <button
                className="vendor-modal-close grid h-[35px] w-[35px] cursor-pointer place-items-center rounded-lg border border-[#eae2da] bg-white px-[6px] py-px text-[#776b63]"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="vendor-form-section grid gap-[15px] border-t border-[#eee8e2] py-[19px]">
                <h3 className="m-0 text-[13px] font-bold">
                  Business information
                </h3>

                <label className={labelClass}>
                  Business name *
                  <input
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g. Mama's Kitchen"
                    required
                    maxLength={120}
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Description
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    placeholder="Tell customers about this food business..."
                    rows={3}
                    className={`${fieldClass} resize-y`}
                  />
                </label>

                <div className="vendor-form-grid grid grid-cols-[1fr_1fr] gap-[13px] bp520:grid-cols-[1fr]">
                  <label className={labelClass}>
                    Phone number
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="080..."
                      className={fieldClass}
                    />
                  </label>

                  <label className={labelClass}>
                    WhatsApp number
                    <input
                      type="tel"
                      value={form.whatsapp_phone}
                      onChange={(e) =>
                        updateField("whatsapp_phone", e.target.value)
                      }
                      placeholder="080..."
                      className={fieldClass}
                    />
                  </label>
                </div>
              </div>

              <div className="vendor-form-section grid gap-[15px] border-t border-[#eee8e2] py-[19px]">
                <h3 className="m-0 text-[13px] font-bold">First branch</h3>

                <label className={labelClass}>
                  Branch name
                  <input
                    value={form.branch_name}
                    onChange={(e) =>
                      updateField("branch_name", e.target.value)
                    }
                    placeholder="Main branch"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Street address *
                  <input
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Street, landmark or building"
                    required
                    className={fieldClass}
                  />
                </label>

                <div className="vendor-form-grid grid grid-cols-[1fr_1fr] gap-[13px] bp520:grid-cols-[1fr]">
                  <label className={labelClass}>
                    City *
                    <input
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      required
                      className={fieldClass}
                    />
                  </label>

                  <label className={labelClass}>
                    State
                    <input value="Imo" disabled className={fieldClass} />
                  </label>
                </div>
              </div>

              {error && (
                <div className={errorClass} role="alert">
                  {error}
                </div>
              )}

              <div className="vendor-form-note rounded-lg bg-brand-cream p-3 text-[11px] leading-[1.6] text-[#776b63]">
                New vendors are saved as drafts. You can activate them after
                verifying their details and obtaining permission to publish
                their business information.
              </div>

              <div className="vendor-form-actions mt-5 flex justify-end gap-[10px]">
                <button
                  type="button"
                  className="vendor-cancel-button min-h-[43px] cursor-pointer rounded-lg border border-[#eae2da] bg-white px-4 text-[12px] text-[#49362e]"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={primaryButtonClass}
                  disabled={saving}
                >
                  {saving ? "Saving vendor..." : "Save vendor"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
