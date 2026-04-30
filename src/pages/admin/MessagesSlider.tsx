import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface LeadershipMessage {
  _id: string;
  role: string;
  name: string;
  description: string;
  imageUrl?: string;
}

interface StaffMember {
  _id: string;
  name: string;
  designation: string;
  imageUrl: string;
}

type LeadershipMessagePayload = {
  role: string;
  name: string;
  description: string;
  imageUrl?: string;
};

export default function MessagesSlider() {
  const [messages, setMessages] = useState<LeadershipMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Staff images (home page: under messages)
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffSaving, setStaffSaving] = useState(false);
  const [staffMessage, setStaffMessage] = useState("");
  const [staffFormOpen, setStaffFormOpen] = useState(false);
  const [staffEditingId, setStaffEditingId] = useState<string | null>(null);
  const [staffFormFile, setStaffFormFile] = useState<File | null>(null);
  const [staffFormData, setStaffFormData] = useState({
    name: "",
    designation: "",
    imageUrl: "",
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formFile, setFormFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    role: "",
    name: "",
    description: "",
  });

  const uploadFileToCloudinary = async (file: File) => {
    const formDataObj = new FormData();
    formDataObj.append("file", file);

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      body: formDataObj,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.message || "File upload failed");
    }

    return data as { url: string };
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/leadership-messages`);
      const data = response.ok ? await response.json() : [];
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching leadership messages:", error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaffMembers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/staff-members`);
      const data = response.ok ? await response.json() : [];
      setStaffMembers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching staff members:", error);
      setStaffMembers([]);
    } finally {
      setStaffLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const onUpdate = () => fetchMessages();
    window.addEventListener("leadershipMessagesUpdated", onUpdate);
    return () => window.removeEventListener("leadershipMessagesUpdated", onUpdate);
  }, []);

  useEffect(() => {
    fetchStaffMembers();
    const onUpdate = () => fetchStaffMembers();
    window.addEventListener("staffMembersUpdated", onUpdate);
    return () => window.removeEventListener("staffMembersUpdated", onUpdate);
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setFormFile(null);
    setFormData({ role: "", name: "", description: "" });
    setFormOpen(true);
  };

  const openEditForm = (m: LeadershipMessage) => {
    setEditingId(m._id);
    setFormFile(null);
    setFormData({
      role: m.role || "",
      name: m.name || "",
      description: m.description || "",
    });
    setFormOpen(true);
  };

  const cancelForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormFile(null);
    setFormData({ role: "", name: "", description: "" });
    setMessage("");
  };

  const openAddStaffForm = () => {
    setStaffEditingId(null);
    setStaffFormFile(null);
    setStaffFormData({ name: "", designation: "", imageUrl: "" });
    setStaffFormOpen(true);
    setStaffMessage("");
  };

  const openEditStaffForm = (s: StaffMember) => {
    setStaffEditingId(s._id);
    setStaffFormFile(null);
    setStaffFormData({
      name: s.name || "",
      designation: s.designation || "",
      imageUrl: s.imageUrl || "",
    });
    setStaffFormOpen(true);
    setStaffMessage("");
  };

  const cancelStaffForm = () => {
    setStaffFormOpen(false);
    setStaffEditingId(null);
    setStaffFormFile(null);
    setStaffFormData({ name: "", designation: "", imageUrl: "" });
    setStaffMessage("");
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffFormData.name.trim() || !staffFormData.designation.trim()) {
      setStaffMessage("Name and Designation are required.");
      return;
    }

    setStaffSaving(true);
    setStaffMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setStaffMessage("Admin authentication required.");
        return;
      }

      const payload: { name: string; designation: string; imageUrl: string } = {
        name: staffFormData.name.trim(),
        designation: staffFormData.designation.trim(),
        imageUrl: staffFormData.imageUrl || "",
      };

      if (staffFormFile) {
        const uploaded = await uploadFileToCloudinary(staffFormFile);
        payload.imageUrl = uploaded.url;
      }

      if (!payload.imageUrl) {
        setStaffMessage("Please upload an image.");
        return;
      }

      if (!staffEditingId) {
        const res = await fetch(`${API_BASE_URL}/api/staff-members`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to create staff member");
        }

        const created = await res.json();
        setStaffMembers((prev) => [...prev, created]);
        setStaffMessage("Staff member added successfully!");
      } else {
        const res = await fetch(`${API_BASE_URL}/api/staff-members/${staffEditingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to update staff member");
        }

        const updated = await res.json();
        setStaffMembers((prev) => prev.map((m) => (m._id === staffEditingId ? updated : m)));
        setStaffMessage("Staff member updated successfully!");
      }

      setStaffFormOpen(false);
      setStaffEditingId(null);
      setStaffFormFile(null);
      setStaffFormData({ name: "", designation: "", imageUrl: "" });
      window.dispatchEvent(new CustomEvent("staffMembersUpdated"));
    } catch (error) {
      console.error("Save staff member error:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setStaffMessage(msg || "Failed to save staff member.");
    } finally {
      setStaffSaving(false);
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (!window.confirm("Delete this staff member?")) return;
    setStaffSaving(true);
    setStaffMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setStaffMessage("Admin authentication required.");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/staff-members/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to delete staff member");
      }

      setStaffMembers((prev) => prev.filter((m) => m._id !== id));
      setStaffMessage("Staff member deleted successfully!");
      window.dispatchEvent(new CustomEvent("staffMembersUpdated"));
    } catch (error) {
      console.error("Delete staff member error:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setStaffMessage(msg || "Failed to delete staff member.");
    } finally {
      setStaffSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.role.trim() || !formData.name.trim() || !formData.description.trim()) {
      setMessage("Role, Name, and Description are required.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMessage("Admin authentication required.");
        return;
      }

      const payload: LeadershipMessagePayload = {
        role: formData.role.trim(),
        name: formData.name.trim(),
        description: formData.description,
      };

      if (formFile) {
        const uploaded = await uploadFileToCloudinary(formFile);
        payload.imageUrl = uploaded.url;
      }

      if (!editingId) {
        const res = await fetch(`${API_BASE_URL}/api/leadership-messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to create message");
        }

        const created = await res.json();
        setMessages((prev) => [created, ...prev]);
        setMessage("Message added successfully!");
      } else {
        const res = await fetch(`${API_BASE_URL}/api/leadership-messages/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to update message");
        }

        const updated = await res.json();
        setMessages((prev) => prev.map((m) => (m._id === editingId ? updated : m)));
        setMessage("Message updated successfully!");
      }

      setFormOpen(false);
      setEditingId(null);
      setFormFile(null);
      setFormData({ role: "", name: "", description: "" });
      window.dispatchEvent(new CustomEvent("leadershipMessagesUpdated"));
    } catch (error) {
      console.error("Save message error:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(msg || "Failed to save message.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this message?")) return;
    setSaving(true);
    setMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMessage("Admin authentication required.");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/leadership-messages/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to delete message");
      }

      setMessages((prev) => prev.filter((m) => m._id !== id));
      setMessage("Message deleted successfully!");
      window.dispatchEvent(new CustomEvent("leadershipMessagesUpdated"));
    } catch (error) {
      console.error("Delete message error:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(msg || "Failed to delete message.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Messages Slider</h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage chairperson and CEO message content.
            </p>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {message && (
          <div
            className={`rounded-lg p-4 text-sm ${
              message.toLowerCase().includes("error") || message.toLowerCase().includes("failed")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Messages List</h3>
            <Button type="button" onClick={openAddForm} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" />
              Add Message
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-10 text-gray-500">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No messages added.</div>
          ) : (
            <div className="space-y-4">
              {messages.map((m) => (
                <div key={m._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-gray-100 px-3 py-0.5 text-xs text-gray-600 font-medium">
                          {m.role || "Message"}
                        </span>
                        <span className="font-semibold text-gray-900 truncate">{m.name}</span>
                      </div>
                      <p className="mt-2 text-sm text-gray-600 whitespace-pre-line line-clamp-4">
                        {m.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                        onClick={() => openEditForm(m)}
                        disabled={saving}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(m._id)}
                        disabled={saving}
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

        {/* Staff Images (Home page - under messages) */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Staff Images</h3>
              <p className="mt-1 text-sm text-gray-500">
                These images appear on the home page under the messages section.
              </p>
            </div>
            <Button
              type="button"
              onClick={openAddStaffForm}
              disabled={staffSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Staff
            </Button>
          </div>

          {staffMessage && (
            <div
              className={`mb-4 rounded-lg p-4 text-sm ${
                staffMessage.toLowerCase().includes("error") || staffMessage.toLowerCase().includes("failed")
                  ? "bg-red-100 text-red-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {staffMessage}
            </div>
          )}

          {staffFormOpen && (
            <div className="mb-6 rounded-lg border border-gray-200 p-4">
              <h4 className="font-semibold text-gray-900 mb-4">
                {staffEditingId ? "Edit Staff Member" : "Add Staff Member"}
              </h4>
              <form onSubmit={handleSaveStaff} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    <Input
                      value={staffFormData.name}
                      onChange={(e) => setStaffFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Mr. Ali Raza"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Designation</label>
                    <Input
                      value={staffFormData.designation}
                      onChange={(e) => setStaffFormData((p) => ({ ...p, designation: e.target.value }))}
                      placeholder="Chairperson"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
                  <Input type="file" accept="image/*" onChange={(e) => setStaffFormFile(e.target.files?.[0] || null)} />
                  {staffEditingId && staffFormData.imageUrl ? (
                    <div className="mt-3">
                      <img
                        src={staffFormData.imageUrl}
                        alt="Current staff"
                        className="h-16 w-16 rounded object-cover border border-gray-200"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-3">
                  <Button type="submit" disabled={staffSaving} className="bg-blue-600 hover:bg-blue-700 text-white">
                    {staffSaving ? "Saving..." : staffEditingId ? "Save Changes" : "Add Staff"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={cancelStaffForm}
                    disabled={staffSaving}
                    className="border-gray-300 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {staffLoading ? (
            <div className="text-center py-10 text-gray-500">Loading staff members...</div>
          ) : staffMembers.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No staff members added.</div>
          ) : (
            <div className="space-y-4">
              {staffMembers.map((s) => (
                <div key={s._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <img
                        src={s.imageUrl}
                        alt={s.name}
                        className="h-14 w-14 rounded object-cover border border-gray-200 bg-gray-50"
                        onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                          (e.target as HTMLImageElement).src = "https://via.placeholder.com/64x64?text=No+Image";
                        }}
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900 truncate">{s.name}</div>
                        <div className="text-sm text-gray-600 truncate">{s.designation}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                        onClick={() => openEditStaffForm(s)}
                        disabled={staffSaving}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteStaff(s._id)}
                        disabled={staffSaving}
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

        {formOpen && (
          <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingId ? "Edit Message" : "Add New Message"}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <Input
                  value={formData.role}
                  onChange={(e) => setFormData((p) => ({ ...p, role: e.target.value }))}
                  placeholder="Chairperson's Message / Chief Executive Officer's Message"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Mr. Ali Raza"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Message text..."
                  className="min-h-[140px]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Image (optional)
                </label>
                <Input type="file" accept="image/*" onChange={(e) => setFormFile(e.target.files?.[0] || null)} />
              </div>

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Message"}
                </Button>
                <Button type="button" variant="outline" onClick={cancelForm} disabled={saving} className="border-gray-300 hover:bg-gray-50">
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

