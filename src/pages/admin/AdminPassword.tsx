import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

export default function AdminPassword() {
  const [adminData, setAdminData] = useState({ email: "", password: "" });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchAdminInfo();
  }, []);

  const fetchAdminInfo = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/api/admin/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) return;
      const data = await response.json();
      setAdminData({ email: data.email || "", password: "" });
    } catch (error) {
      console.error("Error fetching admin info:", error);
    }
  };

  const handleAdminInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAdminData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoading(true);
    setAdminMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setAdminMessage("Admin authentication required.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: adminData.email,
          password: adminData.password,
        }),
      });

      if (response.ok) {
        setAdminMessage("Admin credentials updated successfully!");
        setAdminData((prev) => ({ ...prev, password: "" }));
      } else {
        setAdminMessage("Error updating admin credentials");
      }
    } catch (error) {
      console.error("Error updating admin credentials:", error);
      setAdminMessage("Error updating admin credentials");
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Admin Password</h2>
        </div>
      </header>

      <div className="p-6">
        <div className="mt-2">
          {adminMessage && (
            <div
              className={`mb-4 p-4 rounded ${
                adminMessage.includes("success")
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {adminMessage}
            </div>
          )}

          <form onSubmit={handleAdminSubmit} className="space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Admin Email
              </label>
              <Input
                type="email"
                name="email"
                value={adminData.email}
                onChange={handleAdminInputChange}
                className="w-full"
                placeholder="admin@example.com"
                required
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Admin Password
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                value={adminData.password}
                onChange={handleAdminInputChange}
                className="w-full pr-12"
                placeholder="Enter a new admin password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
              <p className="mt-2 text-sm text-muted-foreground">
                Leave password blank if you only want to update the email.
              </p>
            </div>

            <Button
              type="submit"
              disabled={adminLoading}
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
            >
              {adminLoading ? "Updating Admin Credentials..." : "Update Admin Credentials"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

