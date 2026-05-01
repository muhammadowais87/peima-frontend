import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

type HeaderItem = {
  _id?: string;
  itemId: string;
  name: string;
  path: string;
  icon: string;
  active?: boolean;
  order?: number;
};

export default function HeaderIcons() {
  const [items, setItems] = useState<HeaderItem[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/header-nav`);
      if (!response.ok) return;
      const data = await response.json();
      setItems(Array.isArray(data) ? data.sort((a, b) => (a.order || 0) - (b.order || 0)) : []);
    } catch (error) {
      console.error("Error fetching header items:", error);
    }
  };

  const moveItem = (index: number, direction: "up" | "down") => {
    setItems((prev) => {
      const next = [...prev];
      const swapIndex = direction === "up" ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= next.length) return prev;
      [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
      return next;
    });
  };

  const toggleActive = (index: number) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], active: !(next[index].active !== false) };
      return next;
    });
  };

  const handleSave = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setMessage("Admin authentication required.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const payload = items.map((item, index) => ({
        ...item,
        order: index + 1,
      }));

      const response = await fetch(`${API_BASE_URL}/api/header-nav`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: payload }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to save header icons");
      }

      const saved = await response.json();
      setItems(Array.isArray(saved) ? saved : payload);
      setMessage("Header icons updated successfully!");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Error saving header icons";
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Header Icons Order</h2>
      <p className="text-sm text-gray-500 mb-6">
        Reorder the header menu items and toggle visibility. IDs are fixed for easy management.
      </p>

      {message && (
        <div className={`mb-4 p-4 rounded ${message.includes("successfully") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {message}
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-4 space-y-3">
        {items.map((item, index) => (
          <div key={item.itemId} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border border-gray-200 rounded-lg p-3">
            <div>
              <p className="font-semibold text-gray-900">{item.name}</p>
              <p className="text-xs text-gray-500">ID: {item.itemId} | Path: {item.path}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => toggleActive(index)}>
                {item.active === false ? "Show" : "Hide"}
              </Button>
              <Button type="button" variant="outline" size="icon" onClick={() => moveItem(index, "up")} disabled={index === 0}>
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button type="button" variant="outline" size="icon" onClick={() => moveItem(index, "down")} disabled={index === items.length - 1}>
                <ArrowDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleSave} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Saving..." : "Save Header Order"}
        </Button>
      </div>
    </div>
  );
}
