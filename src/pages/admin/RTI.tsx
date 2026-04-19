import { useEffect, useState } from "react";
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

export default function RTI() {
  const [rtiEntries, setRtiEntries] = useState<RTIItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "Right to Information (RTI)",
    content: "",
    description: "",
    icon: "FileText",
  });

  useEffect(() => {
    fetchRTI();
  }, []);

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
              <Textarea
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
