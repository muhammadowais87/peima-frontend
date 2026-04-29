import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect, ChangeEvent } from "react";
import { Save, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import peimaLogo from "../../assets/peima logo.png";

export default function SchoolInfo() {
  const [schoolData, setSchoolData] = useState({
    totalSchools: '',
    students: '',
    teachers: '',
    districts: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [adminData, setAdminData] = useState({ email: '', password: '' });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Hero background images (under header) + Header/Footer logo management
  const [heroBackgroundImages, setHeroBackgroundImages] = useState<any[]>([]);
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaMessage, setMediaMessage] = useState("");
  const [selectedHeroFiles, setSelectedHeroFiles] = useState<File[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    fetchSchoolInfo();
    fetchAdminInfo();
  }, []);

  const fetchSchoolInfo = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/school-info`);
      const data = await response.json();
      setSchoolData({
        totalSchools: data.totalSchools ?? '',
        students: data.students ?? '',
        teachers: data.teachers ?? '',
        districts: data.districts ?? ''
      });
      setHeroBackgroundImages(Array.isArray(data?.heroBackgroundImages) ? data.heroBackgroundImages : []);
      setLogoUrl(data?.logoUrl || "");
    } catch (error) {
      console.error('Error fetching school info:', error);
    }
  };

  const fetchAdminInfo = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/api/admin/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      setAdminData({ email: data.email || '', password: '' });
    } catch (error) {
      console.error('Error fetching admin info:', error);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSchoolData(prev => ({
      ...prev,
      [name]: value === '' ? '' : parseInt(value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/school-info`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(schoolData),
      });

      if (response.ok) {
        setMessage('School information updated successfully!');
        await fetchSchoolInfo();
        window.dispatchEvent(new CustomEvent('schoolInfoUpdated'));
      } else {
        setMessage('Error updating school information');
      }
    } catch (error) {
      console.error('Error updating school info:', error);
      setMessage('Error updating school information');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAdminData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setAdminLoading(true);
    setAdminMessage('');

    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setAdminMessage('Admin authentication required.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: adminData.email,
          password: adminData.password,
        }),
      });

      if (response.ok) {
        setAdminMessage('Admin credentials updated successfully!');
        setAdminData((prev) => ({ ...prev, password: '' }));
      } else {
        setAdminMessage('Error updating admin credentials');
      }
    } catch (error) {
      console.error('Error updating admin credentials:', error);
      setAdminMessage('Error updating admin credentials');
    } finally {
      setAdminLoading(false);
    }
  };

  const uploadFileToCloudinary = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.message || "File upload failed");
    }

    return data as { url: string };
  };

  const handleAddHeroImages = async () => {
    setMediaLoading(true);
    setMediaMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMediaMessage("Admin authentication required.");
        return;
      }

      if (!selectedHeroFiles.length) {
        setMediaMessage("Please select one or more images.");
        return;
      }

      for (const file of selectedHeroFiles) {
        const uploaded = await uploadFileToCloudinary(file);

        const res = await fetch(`${API_BASE_URL}/api/school-info/hero-images`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ url: uploaded.url }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to save hero image");
        }
      }

      setMediaMessage("Hero images updated successfully!");
      setSelectedHeroFiles([]);
      await fetchSchoolInfo();
      window.dispatchEvent(new CustomEvent("schoolInfoUpdated"));
    } catch (error) {
      console.error("Hero images upload error:", error);
      setMediaMessage("Error updating hero images.");
    } finally {
      setMediaLoading(false);
    }
  };

  const handleEditHeroImage = async (imageId: string, file?: File) => {
    if (!file) return;

    setMediaLoading(true);
    setMediaMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMediaMessage("Admin authentication required.");
        return;
      }

      const uploaded = await uploadFileToCloudinary(file);

      const res = await fetch(`${API_BASE_URL}/api/school-info/hero-images/${imageId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: uploaded.url }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to update hero image");
      }

      setMediaMessage("Hero image updated successfully!");
      await fetchSchoolInfo();
      window.dispatchEvent(new CustomEvent("schoolInfoUpdated"));
    } catch (error) {
      console.error("Hero image update error:", error);
      setMediaMessage("Error updating hero image.");
    } finally {
      setMediaLoading(false);
    }
  };

  const handleDeleteHeroImage = async (imageId: string) => {
    setMediaLoading(true);
    setMediaMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMediaMessage("Admin authentication required.");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/school-info/hero-images/${imageId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to delete hero image");
      }

      setMediaMessage("Hero image deleted successfully!");
      await fetchSchoolInfo();
      window.dispatchEvent(new CustomEvent("schoolInfoUpdated"));
    } catch (error) {
      console.error("Hero image delete error:", error);
      setMediaMessage("Error deleting hero image.");
    } finally {
      setMediaLoading(false);
    }
  };

  const handleUpdateLogo = async () => {
    if (!logoFile) {
      setMediaMessage("Please select a logo file.");
      return;
    }

    setMediaLoading(true);
    setMediaMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMediaMessage("Admin authentication required.");
        return;
      }

      const uploaded = await uploadFileToCloudinary(logoFile);

      const res = await fetch(`${API_BASE_URL}/api/school-info/logo`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ logoUrl: uploaded.url }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to update logo");
      }

      setLogoFile(null);
      setMediaMessage("Logo updated successfully!");
      await fetchSchoolInfo();
      window.dispatchEvent(new CustomEvent("schoolInfoUpdated"));
    } catch (error) {
      console.error("Logo update error:", error);
      setMediaMessage("Error updating logo.");
    } finally {
      setMediaLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Main Content */}
      {/* Header */}
      <header className="bg-white shadow-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">School Information</h2>
          
        </div>
      </header>

      {/* Page Content */}
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-6">Update School Statistics</h3>

        {message && (
          <div className={`mb-4 p-4 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Students Enrolled
              </label>
              <Input
                type="number"
                name="students"
                value={schoolData.students}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter number of students"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teachers Trained
              </label>
              <Input
                type="number"
                name="teachers"
                value={schoolData.teachers}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter number of teachers"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Districts Covered
              </label>
              <Input
                type="number"
                name="districts"
                value={schoolData.districts}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter number of districts"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schools
              </label>
              <Input
                type="number"
                name="totalSchools"
                value={schoolData.totalSchools}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter number of schools"
              />
            </div>
            
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
          >
            {loading ? (
              <>
                <Save className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Update Information
              </>
            )}
          </Button>
        </form>

        <div className="mt-12 border-t border-gray-200 pt-10 space-y-10">
          <div>
            <h3 className="text-xl font-semibold mb-4">Manage Hero Background Images</h3>

            {mediaMessage && (
              <div
                className={`mb-4 p-4 rounded ${
                  mediaMessage.toLowerCase().includes("success")
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {mediaMessage}
              </div>
            )}

            <div className="space-y-4 max-w-2xl">
              <label className="block text-sm font-medium text-gray-700">Upload Images</label>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setSelectedHeroFiles(Array.from(e.target.files || []))}
                className="w-full"
              />

              <Button
                type="button"
                onClick={handleAddHeroImages}
                disabled={mediaLoading || selectedHeroFiles.length === 0}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
              >
                {mediaLoading ? "Uploading..." : "Add Images"}
              </Button>
            </div>

            <div className="mt-8">
              {heroBackgroundImages.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hero images added yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {heroBackgroundImages.map((img: any) => (
                    <div key={img._id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <img
                        src={img.url}
                        alt="Hero background"
                        className="w-full h-40 object-cover rounded-md bg-gray-100"
                      />

                      <div className="mt-4 flex items-center justify-between gap-3">
                        <div className="text-xs text-gray-500 break-all flex-1">{img.url}</div>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <label
                          htmlFor={`hero-edit-${img._id}`}
                          className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded cursor-pointer text-sm font-medium"
                        >
                          Edit
                        </label>
                        <input
                          id={`hero-edit-${img._id}`}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleEditHeroImage(img._id, file);
                            e.currentTarget.value = "";
                          }}
                        />

                        <Button
                          type="button"
                          onClick={() => handleDeleteHeroImage(img._id)}
                          disabled={mediaLoading}
                          className="bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/30"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4">Update PEIMA Logo</h3>

            <div className="flex items-center gap-4 mb-4">
              <img
                src={logoUrl || peimaLogo}
                alt="PEIMA Logo Preview"
                className="h-16 w-16 object-contain rounded-full bg-white"
              />
            </div>

            <div className="space-y-4 max-w-2xl">
              <label className="block text-sm font-medium text-gray-700">Select Logo Image</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="w-full"
              />

              <Button
                type="button"
                onClick={handleUpdateLogo}
                disabled={mediaLoading || !logoFile}
                className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
              >
                {mediaLoading ? "Updating..." : "Update Logo"}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-200 pt-10">
          <h3 className="text-xl font-semibold mb-4">Update Admin Email & Password</h3>
          {adminMessage && (
            <div className={`mb-4 p-4 rounded ${adminMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {adminMessage}
            </div>
          )}
          <form onSubmit={handleAdminSubmit} className="space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Admin Email</label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">New Admin Password</label>
              <Input
                type={showPassword ? 'text' : 'password'}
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
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
              <p className="mt-2 text-sm text-muted-foreground">Leave password blank if you only want to update the email.</p>
            </div>

            <Button
              type="submit"
              disabled={adminLoading}
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
            >
              {adminLoading ? 'Updating Admin Credentials...' : 'Update Admin Credentials'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
