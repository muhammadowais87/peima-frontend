import { useEffect, useState } from "react";
import { Save, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_PRIVACY_POLICY_CONTENT, DEFAULT_TERMS_OF_USE_CONTENT } from "@/lib/legalDefaults";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface FooterSettingsData {
  privacyPolicyContent: string;
  termsOfUseContent: string;
}

export default function FooterSettings() {
  const [settings, setSettings] = useState<FooterSettingsData>({
    privacyPolicyContent: DEFAULT_PRIVACY_POLICY_CONTENT,
    termsOfUseContent: DEFAULT_TERMS_OF_USE_CONTENT,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`);
      if (response.ok) {
        const data = await response.json();
        setSettings((prev) => ({
          ...prev,
          privacyPolicyContent: data.privacyPolicyContent || prev.privacyPolicyContent,
          termsOfUseContent: data.termsOfUseContent || prev.termsOfUseContent,
        }));
      }
    } catch (error) {
      console.error("Error fetching legal settings:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage("Legal pages updated successfully!");
        fetchSettings();
      } else {
        setMessage("Error updating legal pages");
      }
    } catch (error) {
      console.error("Error saving legal settings:", error);
      setMessage("Error saving legal pages");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center">
          <FileText className="mr-2 h-6 w-6" />
          Legal Pages Settings
        </h2>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg mb-6 ${
            message.includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Privacy Policy Content</label>
              <Textarea
                name="privacyPolicyContent"
                value={settings.privacyPolicyContent}
                onChange={handleInputChange}
                placeholder="Enter privacy policy text"
                className="min-h-[260px]"
                required
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Terms of Use</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Terms of Use Content</label>
              <Textarea
                name="termsOfUseContent"
                value={settings.termsOfUseContent}
                onChange={handleInputChange}
                placeholder="Enter terms of use text"
                className="min-h-[260px]"
                required
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white px-8">
            {loading ? (
              <>
                <Save className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Legal Pages
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
