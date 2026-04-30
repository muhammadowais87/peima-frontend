import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect, ChangeEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import peimaLogo from "../../assets/peima logo.png";

type HeroBackgroundImage = {
  _id: string;
  url: string;
  description: string;
  visitSiteUrl: string;
  watchDemoUrl: string;
  watchDemoTitle: string;
};

type HeroSlidePayload = {
  url?: string;
  description: string;
  visitSiteUrl: string;
  watchDemoUrl: string;
  watchDemoTitle: string;
};

export default function SchoolInfo() {
  const [schoolData, setSchoolData] = useState({
    totalSchools: '',
    students: '',
    teachers: '',
    districts: '',
    statLabels: {
      schools: 'Schools Managed',
      students: 'Students Enrolled',
      teachers: 'Teachers Trained',
      districts: 'Districts Covered',
    },
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Hero background images (under header) + Header/Footer logo management
  const [heroBackgroundImages, setHeroBackgroundImages] = useState<HeroBackgroundImage[]>([]);
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaMessage, setMediaMessage] = useState("");
  const [heroFormOpen, setHeroFormOpen] = useState(false);
  const [heroEditId, setHeroEditId] = useState<string | null>(null);
  const [heroFormFile, setHeroFormFile] = useState<File | null>(null);
  const [heroForm, setHeroForm] = useState({
    description: "",
    visitSiteUrl: "/about",
    watchDemoUrl: "https://www.youtube.com/embed/Duk59ywlbNQ",
    watchDemoTitle: "PEIMA Introduction Video",
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    fetchSchoolInfo();
  }, []);

  const fetchSchoolInfo = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/school-info`);
      const data = await response.json();
      setSchoolData({
        totalSchools: data.totalSchools ?? '',
        students: data.students ?? '',
        teachers: data.teachers ?? '',
        districts: data.districts ?? '',
        statLabels: {
          schools: data?.statLabels?.schools || 'Schools Managed',
          students: data?.statLabels?.students || 'Students Enrolled',
          teachers: data?.statLabels?.teachers || 'Teachers Trained',
          districts: data?.statLabels?.districts || 'Districts Covered',
        },
      });
      setHeroBackgroundImages(Array.isArray(data?.heroBackgroundImages) ? data.heroBackgroundImages : []);
      setLogoUrl(data?.logoUrl || "");
    } catch (error) {
      console.error('Error fetching school info:', error);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSchoolData(prev => ({
      ...prev,
      [name]: value === '' ? '' : parseInt(value)
    }));
  };

  const handleStatLabelChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSchoolData((prev) => ({
      ...prev,
      statLabels: {
        ...prev.statLabels,
        [name]: value,
      },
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

  const resetHeroForm = () => {
    setHeroFormFile(null);
    setHeroEditId(null);
    setHeroForm({
      description: "",
      visitSiteUrl: "/about",
      watchDemoUrl: "https://www.youtube.com/embed/Duk59ywlbNQ",
      watchDemoTitle: "PEIMA Introduction Video",
    });
  };

  const openAddHeroForm = () => {
    resetHeroForm();
    setHeroFormOpen(true);
  };

  const openEditHeroForm = (img: HeroBackgroundImage) => {
    setHeroEditId(img._id);
    setHeroFormFile(null);
    setHeroForm({
      description: img?.description || "",
      visitSiteUrl: img?.visitSiteUrl || "/about",
      watchDemoUrl: img?.watchDemoUrl || "https://www.youtube.com/embed/Duk59ywlbNQ",
      watchDemoTitle: img?.watchDemoTitle || "PEIMA Introduction Video",
    });
    setHeroFormOpen(true);
  };

  const handleSaveHeroSlide = async () => {
    setMediaLoading(true);
    setMediaMessage("");

    try {
      if (!heroForm.description.trim()) {
        setMediaMessage("Please enter hero description text.");
        return;
      }
      if (!heroForm.visitSiteUrl.trim()) {
        setMediaMessage("Please enter visit site URL.");
        return;
      }
      if (!heroForm.watchDemoUrl.trim()) {
        setMediaMessage("Please enter watch demo URL.");
        return;
      }
      if (!heroForm.watchDemoTitle.trim()) {
        setMediaMessage("Please enter watch demo title.");
        return;
      }

      const token = localStorage.getItem("adminToken");
      if (!token) {
        setMediaMessage("Admin authentication required.");
        return;
      }

      const payload: HeroSlidePayload = {
        description: heroForm.description,
        visitSiteUrl: heroForm.visitSiteUrl,
        watchDemoUrl: heroForm.watchDemoUrl,
        watchDemoTitle: heroForm.watchDemoTitle,
      };

      if (!heroEditId) {
        if (!heroFormFile) {
          setMediaMessage("Please upload an image.");
          return;
        }
        const uploaded = await uploadFileToCloudinary(heroFormFile);
        payload.url = uploaded.url;

        const res = await fetch(`${API_BASE_URL}/api/school-info/hero-images`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to save hero image");
        }
      } else {
        if (heroFormFile) {
          const uploaded = await uploadFileToCloudinary(heroFormFile);
          payload.url = uploaded.url;
        }

        const res = await fetch(`${API_BASE_URL}/api/school-info/hero-images/${heroEditId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to update hero image");
        }
      }

      setMediaMessage(heroEditId ? "Hero image updated successfully!" : "Hero image added successfully!");
      setHeroFormOpen(false);
      resetHeroForm();
      await fetchSchoolInfo();
      window.dispatchEvent(new CustomEvent("schoolInfoUpdated"));
    } catch (error) {
      console.error("Hero slide save error:", error);
      setMediaMessage("Error saving hero slide.");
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

          <div>
            <h4 className="text-lg font-semibold mb-4">Homepage Stats Labels</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Schools Label</label>
                <Input
                  type="text"
                  name="schools"
                  value={schoolData.statLabels.schools}
                  onChange={handleStatLabelChange}
                  className="w-full"
                  placeholder="Schools Managed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Students Label</label>
                <Input
                  type="text"
                  name="students"
                  value={schoolData.statLabels.students}
                  onChange={handleStatLabelChange}
                  className="w-full"
                  placeholder="Students Enrolled"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teachers Label</label>
                <Input
                  type="text"
                  name="teachers"
                  value={schoolData.statLabels.teachers}
                  onChange={handleStatLabelChange}
                  className="w-full"
                  placeholder="Teachers Trained"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Districts Label</label>
                <Input
                  type="text"
                  name="districts"
                  value={schoolData.statLabels.districts}
                  onChange={handleStatLabelChange}
                  className="w-full"
                  placeholder="Districts Covered"
                />
              </div>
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
              <div className="flex items-center justify-between gap-4">
                <Button
                  type="button"
                  onClick={() => (heroFormOpen ? setHeroFormOpen(false) : openAddHeroForm())}
                  disabled={mediaLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
                >
                  {heroFormOpen ? "Close Form" : "Add Image"}
                </Button>
              </div>

              {heroFormOpen && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload Image {heroEditId ? "(optional)" : "(required)"}
                    </label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setHeroFormFile(e.target.files?.[0] || null)}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <Textarea
                      value={heroForm.description}
                      onChange={(e) => setHeroForm((p) => ({ ...p, description: e.target.value }))}
                      placeholder="First 3 lines text for hero overlay"
                      className="min-h-[120px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Visit Site URL
                      </label>
                      <Input
                        type="url"
                        value={heroForm.visitSiteUrl}
                        onChange={(e) => setHeroForm((p) => ({ ...p, visitSiteUrl: e.target.value }))}
                        placeholder="https://example.com or /about"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Watch Demo Title
                      </label>
                      <Input
                        type="text"
                        value={heroForm.watchDemoTitle}
                        onChange={(e) => setHeroForm((p) => ({ ...p, watchDemoTitle: e.target.value }))}
                        placeholder="PEIMA Introduction Video"
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Watch Demo URL</label>
                    <Input
                      type="url"
                      value={heroForm.watchDemoUrl}
                      onChange={(e) => setHeroForm((p) => ({ ...p, watchDemoUrl: e.target.value }))}
                      placeholder="https://www.youtube.com/embed/VIDEO_ID"
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      onClick={handleSaveHeroSlide}
                      disabled={mediaLoading}
                      className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
                    >
                      {mediaLoading ? "Saving..." : heroEditId ? "Update Image" : "Add Image"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setHeroFormOpen(false);
                        resetHeroForm();
                        setMediaMessage("");
                      }}
                      className="border-gray-300 hover:bg-gray-50"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8">
              {heroBackgroundImages.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hero images added yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {heroBackgroundImages.map((img) => (
                    <div key={img._id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <img
                        src={img.url}
                        alt="Hero background"
                        className="w-full h-40 object-cover rounded-md bg-gray-100"
                      />

                      <div className="mt-3">
                        <p className="text-xs text-gray-500 break-all">{img.visitSiteUrl}</p>
                        <p className="text-xs text-gray-500 break-all truncate">
                          {img.watchDemoTitle}
                        </p>
                      </div>

                      <p className="mt-3 text-sm text-gray-700 whitespace-pre-line line-clamp-4">
                        {img.description}
                      </p>

                      <div className="mt-4 flex items-center gap-3">
                        <Button
                          type="button"
                          onClick={() => openEditHeroForm(img)}
                          disabled={mediaLoading}
                          className="bg-yellow-600 hover:bg-yellow-700 text-white shadow-lg shadow-yellow-500/30"
                        >
                          Edit
                        </Button>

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
      </div>
    </div>
  );
}
