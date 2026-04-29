import { useEffect, useState } from "react";
import { Plus, ExternalLink, Link2, Globe, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface QuickLinkItem {
  _id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  addInMenu?: boolean;
}

export default function Training() {
  const [links, setLinks] = useState<QuickLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    category: "General", // backend default-friendly fields (UI me show nahi hote)
    description: "",
    addInMenu: false,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ title: "", url: "" });
  const [editExtra, setEditExtra] = useState({ category: "General", description: "", addInMenu: false });
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    fetchQuickLinks();
  }, []);

  const fetchQuickLinks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/quick-links`);
      const data = response.ok ? await response.json() : [];
      setLinks(data);
    } catch (error) {
      console.error("Error fetching quick links:", error);
      setMessage("Error fetching quick links");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.url.trim()) return;
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/quick-links`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create quick link");
      }

      const savedLink = await response.json();
      setLinks((prev) => [savedLink, ...prev]);
      setFormData({
        title: "",
        url: "",
        category: "General",
        description: "",
        addInMenu: false,
      });
      setMessage("Quick link added successfully.");
      setAddMenuOpen(false);
      window.dispatchEvent(new CustomEvent("quickLinksUpdated"));
    } catch (error) {
      console.error("Error creating quick link:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(msg || "Error creating quick link");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this quick link?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/quick-links/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete quick link");
      }

      setLinks((prev) => prev.filter((link) => link._id !== id));
      setMessage("Quick link deleted successfully.");
      window.dispatchEvent(new CustomEvent("quickLinksUpdated"));
    } catch (error) {
      console.error("Error deleting quick link:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(msg || "Error deleting quick link");
    }
  };

  const startEdit = (link: QuickLinkItem) => {
    setEditingId(link._id);
    setEditData({ title: link.title, url: link.url });
    setEditExtra({
      category: link.category || "General",
      description: link.description || "",
      addInMenu: Boolean(link.addInMenu),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({ title: "", url: "" });
    setEditExtra({ category: "General", description: "", addInMenu: false });
    setMessage("");
  };

  const handleEditSave = async (id: string) => {
    if (!editData.title.trim() || !editData.url.trim()) return;
    setEditSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/quick-links/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editData.title.trim(),
          url: editData.url.trim(),
          category: editExtra.category,
          description: editExtra.description,
          addInMenu: editExtra.addInMenu,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update quick link");
      }

      const updated = await response.json();
      setLinks((prev) => prev.map((l) => (l._id === id ? updated : l)));
      setMessage("Quick link updated successfully.");
      setEditingId(null);
      setEditData({ title: "", url: "" });
      setEditExtra({ category: "General", description: "", addInMenu: false });
      window.dispatchEvent(new CustomEvent("quickLinksUpdated"));
    } catch (error) {
      console.error("Error updating quick link:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(msg || "Error updating quick link");
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Quick Links Management</h2>
            <p className="mt-1 text-sm text-gray-500">
              Add external website links to display as quick links.
            </p>
          </div>
         
        </div>
      </header>

      <div className="p-6 space-y-6">
        {message && (
          <div className={`rounded-lg p-4 text-sm ${message.toLowerCase().includes("error") || message.toLowerCase().includes("failed") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
            {message}
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quick Link Menu</h3>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddMenuOpen((v) => !v)}
              className="border-gray-300 hover:bg-gray-50"
            >
              <Plus className="mr-2 h-4 w-4" />
              {addMenuOpen ? "Close" : "Add Menu"}
            </Button>
          </div>

          {addMenuOpen && (
            <form onSubmit={handleAddLink} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Punjab Higher Education"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL</label>
                  <Input
                    name="url"
                    type="url"
                    value={formData.url}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="mr-2 h-4 w-4" />
                  {saving ? "Adding..." : "Add Link"}
                </Button>
              </div>

              <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
                <Checkbox
                  checked={formData.addInMenu}
                  onCheckedChange={(checked) =>
                    setFormData((p) => ({
                      ...p,
                      addInMenu: checked === true,
                    }))
                  }
                  id="add-in-menu-create"
                />
                <label htmlFor="add-in-menu-create" className="text-sm font-medium text-gray-700">
                  Add in menu
                </label>
              </div>
            </form>
          )}
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links Preview</h3>

          {loading ? (
            <div className="text-center py-10 text-gray-500">Loading quick links...</div>
          ) : links.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <Link2 className="mx-auto h-8 w-8 mb-2" />
              No links added yet.
            </div>
          ) : (
            <div className="space-y-3">
              {links.map((link) => (
                <div
                  key={link._id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    {editingId === link._id ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                            <Input
                              value={editData.title}
                              onChange={(e) => setEditData((p) => ({ ...p, title: e.target.value }))}
                              placeholder="Quick link name"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">URL</label>
                            <Input
                              value={editData.url}
                              onChange={(e) => setEditData((p) => ({ ...p, url: e.target.value }))}
                              type="url"
                              placeholder="https://example.com"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 border-t border-gray-100 pt-3">
                          <Checkbox
                            checked={editExtra.addInMenu}
                            onCheckedChange={(checked) =>
                              setEditExtra((p) => ({
                                ...p,
                                addInMenu: checked === true,
                              }))
                            }
                            id={`add-in-menu-edit-${link._id}`}
                          />
                          <label
                            htmlFor={`add-in-menu-edit-${link._id}`}
                            className="text-sm font-medium text-gray-700"
                          >
                            Add in menu
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            disabled={editSaving}
                            onClick={() => handleEditSave(link._id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            {editSaving ? "Saving..." : "Save"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={cancelEdit}
                            className="border-gray-300 hover:bg-gray-50"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900 truncate">{link.title}</span>
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{link.category}</span>
                        </div>
                        <p className="text-sm text-gray-500 truncate">{link.url}</p>
                        {link.description && (
                          <p className="text-xs text-gray-500 mt-1">{link.description}</p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {editingId !== link._id && (
                      <a href={link.url} target="_blank" rel="noreferrer">
                        <Button variant="outline" size="sm" className="border-gray-300">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Open
                        </Button>
                      </a>
                    )}

                    {editingId !== link._id ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                          onClick={() => startEdit(link)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-red-300 text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(link._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : null}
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
