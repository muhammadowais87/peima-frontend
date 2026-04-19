import { useState, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface SubscriberRow {
  _id: string;
  email: string;
  createdAt: string;
}

export default function SendEmail() {
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [senderEmail, setSenderEmail] = useState("");
  const [senderPassword, setSenderPassword] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const authHeaders = (): HeadersInit => {
    const token = localStorage.getItem("adminToken");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchSubscribers = async () => {
    setLoading(true);
    setBanner(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscribers`, {
        headers: authHeaders(),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Failed to load subscribers");
      }
      const data = await response.json();
      setSubscribers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setBanner({ type: "error", text: (error as Error).message || "Error loading subscribers" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const handleSendAll = async () => {
    if (!subject.trim()) {
      setBanner({ type: "error", text: "Please enter a subject." });
      return;
    }
    if (!body.trim()) {
      setBanner({ type: "error", text: "Please enter the email message." });
      return;
    }
    if (subscribers.length === 0) {
      setBanner({ type: "error", text: "No subscribers yet." });
      return;
    }
    if (!senderEmail.trim() || !senderPassword.trim()) {
      setBanner({ type: "error", text: "Please enter sender email and password." });
      return;
    }
    if (!window.confirm(`Send this email to all ${subscribers.length} subscriber(s)?`)) {
      return;
    }

    setSending(true);
    setBanner(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscribers/send-all`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          senderEmail: senderEmail.trim(),
          senderPassword: senderPassword.trim(),
          subject: subject.trim(),
          body: body.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to send emails");
      }
      let text = data.message || "Emails sent.";
      if (Array.isArray(data.failures) && data.failures.length > 0) {
        text += ` Some could not be delivered: ${data.failures.map((f: { email: string }) => f.email).join(", ")}`;
      }
      setBanner({
        type: data.failures?.length ? "error" : "success",
        text,
      });
    } catch (error) {
      console.error(error);
      setBanner({ type: "error", text: (error as Error).message || "Error sending emails" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Send Email</h2>
        </div>
      </header>

      <div className="p-6">
        {banner && (
          <div
            className={`mb-4 p-4 rounded ${
              banner.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {banner.text}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Compose broadcast</h3>
          <p className="text-sm text-gray-600 mb-4">
            This message will be sent to every email that subscribed via the website footer.
          </p>
          <div className="space-y-4 max-w-3xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sender Email</label>
                <Input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="your-email@gmail.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sender Password / App Password</label>
                <Input
                  type="password"
                  value={senderPassword}
                  onChange={(e) => setSenderPassword(e.target.value)}
                  placeholder="Enter sender email password"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your message…"
                rows={8}
              />
            </div>
            <Button
              type="button"
              onClick={handleSendAll}
              disabled={sending || subscribers.length === 0}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {sending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send to all subscribers
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="border-b border-gray-200 mb-4 pb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">Subscribed emails</h3>
            <span className="text-sm text-gray-500">
              {loading ? "Loading…" : `${subscribers.length} total`}
            </span>
          </div>
          {loading ? (
            <p className="text-gray-500 py-8 text-center">Loading subscribers…</p>
          ) : subscribers.length === 0 ? (
            <p className="text-gray-500 py-8 text-center">No subscribers yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-600">
                    <th className="py-2 pr-4 font-medium">#</th>
                    <th className="py-2 pr-4 font-medium">Email</th>
                    <th className="py-2 font-medium">Subscribed</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((row, index) => (
                    <tr key={row._id} className="border-b border-gray-100">
                      <td className="py-3 pr-4 text-gray-500">{index + 1}</td>
                      <td className="py-3 pr-4 font-medium text-gray-900">{row.email}</td>
                      <td className="py-3 text-gray-600">
                        {row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
