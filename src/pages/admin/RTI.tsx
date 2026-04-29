import { useEffect, useRef, useState } from "react";
import { Plus, Edit2, Trash2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface RTIItem {
  _id: string;
  title: string;
  content: string;
  description: string;
  icon: string;
}

interface RTIFeatureItem {
  _id: string;
  name: string;
  url: string;
  description: string;
  iconUrl?: string;
  order?: number;
}

export default function RTI() {
  const [rtiEntries, setRtiEntries] = useState<RTIItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  // RTI Feature Icons (Transparency/Access/Share cards)
  const [rtiFeatures, setRtiFeatures] = useState<RTIFeatureItem[]>([]);
  const [featuresLoading, setFeaturesLoading] = useState(true);
  const [iconsMessage, setIconsMessage] = useState("");
  const [iconsSaving, setIconsSaving] = useState(false);
  const [iconsFormOpen, setIconsFormOpen] = useState(false);
  const [iconsEditingId, setIconsEditingId] = useState<string | null>(null);
  const [iconsFormFile, setIconsFormFile] = useState<File | null>(null);
  const [iconsForm, setIconsForm] = useState({
    name: "",
    url: "",
    description: "",
    iconUrl: "",
  });

  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [formData, setFormData] = useState({
    title: "Right to Information (RTI)",
    content: "",
    description: "",
    icon: "FileText",
  });

  useEffect(() => {
    fetchRTI();
  }, []);

  useEffect(() => {
    fetchRTIFeatures();
  }, []);

  useEffect(() => {
    const onUpdate = () => fetchRTIFeatures();
    window.addEventListener("rtiFeaturesUpdated", onUpdate);
    return () => window.removeEventListener("rtiFeaturesUpdated", onUpdate);
  }, []);

  const fetchRTIFeatures = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/rti-features`);
      const data = response.ok ? await response.json() : [];
      setRtiFeatures(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Error fetching RTI features:", e);
    } finally {
      setFeaturesLoading(false);
    }
  };

  const uploadFileToCloudinary = async (file: File) => {
    const formDataObj = new FormData();
    formDataObj.append("file", file);

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      body: formDataObj,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.message || "File upload failed");
    return data as { url: string };
  };

  const applyInlineWrap = (tag: "b" | "i" | "u") => {
    const el = contentTextareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const value = formData.content ?? "";

    const openTag = `<${tag}>`;
    const closeTag = `</${tag}>`;

    // No selection: insert tags at caret
    if (start === end) {
      const next = value.slice(0, start) + openTag + closeTag + value.slice(end);
      setFormData((prev) => ({ ...prev, content: next }));
      requestAnimationFrame(() => {
        el.focus();
        const caretPos = start + openTag.length;
        el.setSelectionRange(caretPos, caretPos);
      });
      return;
    }

    const selected = value.slice(start, end);
    const next = value.slice(0, start) + openTag + selected + closeTag + value.slice(end);
    setFormData((prev) => ({ ...prev, content: next }));
    requestAnimationFrame(() => {
      el.focus();
      const newStart = start + openTag.length;
      const newEnd = end + openTag.length;
      el.setSelectionRange(newStart, newEnd);
    });
  };

  const fetchRTI = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/rti`);
      const data = response.ok ? await response.json() : [];
      setRtiEntries(data);
      if (data.length > 0) {
        const firstEntry = data[0];
        setFormData({
          title: firstEntry.title || "Right to Information (RTI)",
          content: firstEntry.content || "",
          description: firstEntry.description || "",
          icon: firstEntry.icon || "FileText",
        });
        setEditingId(firstEntry._id);
      }
    } catch (error) {
      console.error("Error fetching RTI:", error);
      setMessage("Error fetching RTI");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetIconsForm = () => {
    setIconsFormFile(null);
    setIconsEditingId(null);
    setIconsForm({
      name: "",
      url: "",
      description: "",
      iconUrl: "",
    });
  };

  const openAddIconsForm = () => {
    resetIconsForm();
    setIconsFormOpen(true);
    setIconsMessage("");
  };

  const openEditIconsForm = (item: RTIFeatureItem) => {
    setIconsEditingId(item._id);
    setIconsFormFile(null);
    setIconsForm({
      name: item.name || "",
      url: item.url || "",
      description: item.description || "",
      iconUrl: item.iconUrl || "",
    });
    setIconsFormOpen(true);
    setIconsMessage("");
  };

  const handleSaveIcons = async (e: React.FormEvent) => {
    e.preventDefault();
    setIconsMessage("");

    if (!iconsForm.name.trim() || !iconsForm.url.trim()) {
      setIconsMessage("Name and URL are required.");
      return;
    }

    const token = localStorage.getItem("adminToken");
    if (!token) {
      setIconsMessage("Admin authentication required.");
      return;
    }

    setIconsSaving(true);
    try {
      const payload: {
        name: string;
        url: string;
        description: string;
        iconUrl?: string;
      } = {
        name: iconsForm.name.trim(),
        url: iconsForm.url.trim(),
        description: iconsForm.description || "",
      };

      // Upload icon only when user selected a new file.
      if (iconsFormFile) {
        const uploaded = await uploadFileToCloudinary(iconsFormFile);
        payload.iconUrl = uploaded.url;
      } else if (!iconsEditingId) {
        setIconsMessage("Please upload an icon image for new entries.");
        return;
      }

      if (iconsEditingId) {
        if (!payload.iconUrl && iconsForm.iconUrl) {
          payload.iconUrl = iconsForm.iconUrl;
        }
        const response = await fetch(
          `${API_BASE_URL}/api/rti-features/${iconsEditingId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to update RTI icon");
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/api/rti-features`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to create RTI icon");
        }
      }

      setIconsFormOpen(false);
      resetIconsForm();
      await fetchRTIFeatures();
      // also refresh rti page quickly on frontend (if it is open in another tab)
      window.dispatchEvent(new CustomEvent("rtiFeaturesUpdated"));
      setIconsMessage("RTI icon updated successfully!");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setIconsMessage(msg || "Error saving RTI icon.");
    } finally {
      setIconsSaving(false);
    }
  };

  const handleDeleteIcons = async (id: string) => {
    if (!window.confirm("Delete this RTI icon feature?")) return;
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setIconsMessage("Admin authentication required.");
      return;
    }

    setIconsSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/rti-features/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to delete RTI icon");
      }
      await fetchRTIFeatures();
      window.dispatchEvent(new CustomEvent("rtiFeaturesUpdated"));
      setIconsMessage("RTI icon deleted successfully!");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setIconsMessage(msg || "Error deleting RTI icon.");
    } finally {
      setIconsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.content.trim()) return;
    setSaving(true);
    setMessage("");

    try {
      const url = editingId
        ? `${API_BASE_URL}/api/rti/${editingId}`
        : `${API_BASE_URL}/api/rti`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to save RTI");
      }

      const savedRTI = await response.json();

      if (editingId) {
        setRtiEntries((prev) =>
          prev.map((item) => (item._id === editingId ? savedRTI : item))
        );
      } else {
        setRtiEntries((prev) => [savedRTI, ...prev]);
      }

      setMessage(
        editingId
          ? "RTI information updated successfully."
          : "RTI information added successfully."
      );
      setEditingId(null);
      setFormData({
        title: "Right to Information (RTI)",
        content: "",
        description: "",
        icon: "FileText",
      });
      fetchRTI();
    } catch (error: any) {
      console.error("Error saving RTI:", error);
      setMessage(error.message || "Error saving RTI");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: RTIItem) => {
    setFormData({
      title: item.title,
      content: item.content,
      description: item.description,
      icon: item.icon,
    });
    setEditingId(item._id);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this RTI entry?"))
      return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/rti/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete RTI");
      }

      setRtiEntries((prev) => prev.filter((item) => item._id !== id));
      setMessage("RTI deleted successfully.");
      if (editingId === id) {
        setEditingId(null);
        setFormData({
          title: "Right to Information (RTI)",
          content: "",
          description: "",
          icon: "FileText",
        });
      }
    } catch (error: any) {
      console.error("Error deleting RTI:", error);
      setMessage(error.message || "Error deleting RTI");
    }
  };

  const handleReset = () => {
    setEditingId(null);
    setFormData({
      title: "Right to Information (RTI)",
      content: "",
      description: "",
      icon: "FileText",
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              RTI (Right to Information) Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage RTI information and content about PEIMA
            </p>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {message && (
          <div
            className={`rounded-lg p-4 text-sm ${
              message.toLowerCase().includes("error") ||
              message.toLowerCase().includes("failed")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? "Edit RTI Information" : "Add RTI Information"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Right to Information (RTI)"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (Optional)
              </label>
              <Input
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Short description"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <div className="flex gap-2 mb-2">
                <Button type="button" onClick={() => applyInlineWrap("b")} variant="outline" size="sm" className="border-gray-300">
                  Bold
                </Button>
                <Button type="button" onClick={() => applyInlineWrap("i")} variant="outline" size="sm" className="border-gray-300">
                  Italic
                </Button>
                <Button type="button" onClick={() => applyInlineWrap("u")} variant="outline" size="sm" className="border-gray-300">
                  Underline
                </Button>
              </div>
              <Textarea
                ref={contentTextareaRef}
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                placeholder="Enter RTI information about PEIMA..."
                rows={8}
                required
              />
            </div>

            <div className="flex gap-2 justify-end">
              {editingId && (
                <Button
                  type="button"
                  onClick={handleReset}
                  className="bg-gray-400 hover:bg-gray-500 text-white"
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update"
                  : "Add Information"}
              </Button>
            </div>
          </form>
        </div>

        {/* RTI Icons Management */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                RTI Icons (Transparency / Access / Share)
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Admin can control which icons show up on the RTI page.
              </p>
            </div>
            <Button type="button" onClick={() => (iconsFormOpen ? setIconsFormOpen(false) : openAddIconsForm())} disabled={iconsSaving} className="bg-blue-600 hover:bg-blue-700 text-white">
              {iconsFormOpen ? "Close" : "Add Icons"}
            </Button>
          </div>

          {iconsMessage && (
            <div className={`mb-4 p-4 rounded text-sm ${iconsMessage.toLowerCase().includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {iconsMessage}
            </div>
          )}

          {iconsFormOpen && (
            <form onSubmit={handleSaveIcons} className="space-y-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Icon</label>
                  <Input type="file" accept="image/*" onChange={(e) => setIconsFormFile(e.target.files?.[0] || null)} />
                  {iconsEditingId && (
                    <div className="mt-3">
                      {iconsForm.iconUrl ? (
                        <img src={iconsForm.iconUrl} alt="Current icon" className="h-12 w-12 object-contain bg-gray-50 rounded border border-gray-200" />
                      ) : null}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <Input value={iconsForm.name} onChange={(e) => setIconsForm((p) => ({ ...p, name: e.target.value }))} placeholder="Transparency / Access / Share" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL Link</label>
                  <Input value={iconsForm.url} onChange={(e) => setIconsForm((p) => ({ ...p, url: e.target.value }))} placeholder="https://example.com" type="url" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <Textarea value={iconsForm.description} onChange={(e) => setIconsForm((p) => ({ ...p, description: e.target.value }))} placeholder="Short description" rows={4} />
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => { setIconsFormOpen(false); resetIconsForm(); }} className="border-gray-300 hover:bg-gray-50">
                  Cancel
                </Button>
                <Button type="submit" disabled={iconsSaving} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {iconsSaving ? "Saving..." : iconsEditingId ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          )}

          {featuresLoading ? (
            <div className="text-center py-6 text-gray-500">Loading icons...</div>
          ) : rtiFeatures.length === 0 ? (
            <div className="text-center py-6 text-gray-500">No RTI icons added yet.</div>
          ) : (
            <div className="space-y-3">
              {rtiFeatures.map((item, index) => (
                <div key={item._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {item.iconUrl ? (
                          <img src={item.iconUrl} alt={item.name} className="h-6 w-6 object-contain" />
                        ) : (
                          <FileText className="h-6 w-6 text-gray-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
                          <span className="text-xs text-muted-foreground">{index + 1}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 break-words">{item.description}</p>
                        <p className="text-xs text-gray-500 mt-1 break-all">{item.url}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button type="button" variant="outline" size="sm" className="border-yellow-300 text-yellow-700 hover:bg-yellow-50" onClick={() => openEditIconsForm(item)}>
                        Edit
                      </Button>
                      <Button type="button" variant="outline" size="sm" className="border-red-300 text-red-600 hover:bg-red-50" onClick={() => handleDeleteIcons(item._id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            RTI Entries
          </h3>

          {loading ? (
            <div className="text-center py-10 text-gray-500">
              Loading RTI entries...
            </div>
          ) : rtiEntries.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <FileText className="mx-auto h-8 w-8 mb-2" />
              No RTI entries added yet.
            </div>
          ) : (
            <div className="space-y-3">
              {rtiEntries.map((entry) => (
                <div
                  key={entry._id}
                  className={`rounded-lg border p-4 ${
                    editingId === entry._id
                      ? "bg-blue-50 border-blue-300"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">
                          {entry.title}
                        </h4>
                      </div>
                      {entry.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {entry.description}
                        </p>
                      )}
                      <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                        {entry.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-blue-300 text-blue-600 hover:bg-blue-50"
                        onClick={() => handleEdit(entry)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(entry._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
