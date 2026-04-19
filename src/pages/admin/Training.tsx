import { useEffect, useState } from "react";
import { Plus, ExternalLink, Link2, Globe, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface QuickLinkItem {
  _id: string;
  title: string;
  url: string;
  category: string;
  description: string;
}

export default function Training() {
  const [links, setLinks] = useState<QuickLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    category: "General",
    description: "",
  });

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
      });
      setMessage("Quick link added successfully.");
    } catch (error: any) {
      console.error("Error creating quick link:", error);
      setMessage(error.message || "Error creating quick link");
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
    } catch (error: any) {
      console.error("Error deleting quick link:", error);
      setMessage(error.message || "Error deleting quick link");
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Quick Link</h3>
          <form onSubmit={handleAddLink} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Link Title</label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Punjab Higher Education"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Website URL</label>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>General</option>
                  <option>Government</option>
                  <option>Education</option>
                  <option>Jobs</option>
                  <option>Tenders</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <Input
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Short description (optional)"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="mr-2 h-4 w-4" />
                {saving ? "Adding..." : "Add Link"}
              </Button>
            </div>
          </form>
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
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900 truncate">{link.title}</span>
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{link.category}</span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{link.url}</p>
                    {link.description && (
                      <p className="text-xs text-gray-500 mt-1">{link.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a href={link.url} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm" className="border-gray-300">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Open
                      </Button>
                    </a>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(link._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
