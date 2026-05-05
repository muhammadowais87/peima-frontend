import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

export default function AdminPassword() {
  const [adminData, setAdminData] = useState({
    email: "",
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"update" | "forgot" | "reset">("update");
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");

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
      setAdminData((prev) => ({
        ...prev,
        email: data.email || "",
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setResetEmail(data.email || "");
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

      if (adminData.newPassword && adminData.newPassword !== adminData.confirmPassword) {
        setAdminMessage("New password and confirm password do not match.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/update-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: adminData.email,
          oldPassword: adminData.oldPassword,
          newPassword: adminData.newPassword,
        }),
      });

      if (response.ok) {
        setAdminMessage("Admin password updated successfully!");
        setAdminData((prev) => ({ ...prev, oldPassword: "", newPassword: "", confirmPassword: "" }));
      } else {
        const err = await response.json().catch(() => null);
        setAdminMessage(err?.message || "Error updating admin password");
      }
    } catch (error) {
      console.error("Error updating admin credentials:", error);
      setAdminMessage("Error updating admin password");
    } finally {
      setAdminLoading(false);
    }
  };

  const handleForgot = async () => {
    setAdminLoading(true);
    setAdminMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setAdminMessage(data?.message || "Failed to request reset code.");
        return;
      }
      setAdminMessage(data?.message || "Reset code sent.");
      setMode("reset");
    } catch (error) {
      console.error("Forgot password error:", error);
      setAdminMessage("Failed to request reset code.");
    } finally {
      setAdminLoading(false);
    }
  };

  const handleReset = async () => {
    setAdminLoading(true);
    setAdminMessage("");
    try {
      if (resetNewPassword !== resetConfirmPassword) {
        setAdminMessage("New password and confirm password do not match.");
        return;
      }
      const response = await fetch(`${API_BASE_URL}/api/admin/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, code: resetCode, newPassword: resetNewPassword }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setAdminMessage(data?.message || "Failed to reset password.");
        return;
      }
      setAdminMessage(data?.message || "Password reset successfully.");
      setResetCode("");
      setResetNewPassword("");
      setResetConfirmPassword("");
      setMode("update");
    } catch (error) {
      console.error("Reset password error:", error);
      setAdminMessage("Failed to reset password.");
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

          <div className="flex gap-2 mb-6">
            <Button
              type="button"
              variant={mode === "update" ? "default" : "outline"}
              onClick={() => setMode("update")}
            >
              Update Password
            </Button>
            <Button
              type="button"
              variant={mode !== "update" ? "default" : "outline"}
              onClick={() => setMode("forgot")}
            >
              Forgot Password
            </Button>
          </div>

          {mode === "update" ? (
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
                Old Admin Password
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                name="oldPassword"
                value={adminData.oldPassword}
                onChange={handleAdminInputChange}
                className="w-full pr-12"
                placeholder="Enter your old password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Admin Password
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                name="newPassword"
                value={adminData.newPassword}
                onChange={handleAdminInputChange}
                className="w-full"
                placeholder="Enter a new admin password"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={adminData.confirmPassword}
                onChange={handleAdminInputChange}
                className="w-full"
                placeholder="Confirm new password"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={adminLoading}
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
            >
              {adminLoading ? "Updating Password..." : "Update Password"}
            </Button>
          </form>
          ) : mode === "forgot" ? (
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Email
                </label>
                <Input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full"
                  placeholder="admin@example.com"
                  required
                />
              </div>
              <Button
                type="button"
                disabled={adminLoading}
                onClick={handleForgot}
                className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
              >
                {adminLoading ? "Sending Code..." : "Send Reset Code"}
              </Button>
            </div>
          ) : (
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Email
                </label>
                <Input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full"
                  placeholder="admin@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reset Code
                </label>
                <Input
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full"
                  placeholder="Enter 6-digit code"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  className="w-full"
                  placeholder="Enter new password"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password
                </label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                  className="w-full"
                  placeholder="Confirm new password"
                  required
                />
              </div>
              <Button
                type="button"
                disabled={adminLoading}
                onClick={handleReset}
                className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
              >
                {adminLoading ? "Resetting..." : "Reset Password"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

