import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect } from "react";
import {
  Menu, X, Bell, Search, LogOut, Save, Trash2, Edit, Plus, MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function AddImages() {
  const [images, setImages] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingImage, setEditingImage] = useState(null);
  const [activeMenuImageId, setActiveMenuImageId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    about: '',
    imageUrl: ''
  });
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [aboutSettings, setAboutSettings] = useState({
    aboutImageUrl: "/peimapic.png",
    aboutYearsOfExcellence: "10+",
    aboutYearsIconUrl: "",
    aboutVisionTitle: "Our Vision",
    aboutVisionDescription: "",
    aboutMissionTitle: "Our Mission",
    aboutMissionDescription: "",
    aboutObjectivesText: "",
  });
  const [aboutSaving, setAboutSaving] = useState(false);

  useEffect(() => {
    fetchImages();
    fetchAboutSettings();
  }, []);

  const fetchImages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/images`);
      const data = await response.json();
      setImages(data);
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };

  const fetchAboutSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/school-info`);
      if (!response.ok) return;
      const data = await response.json();
      setAboutSettings({
        aboutImageUrl: data?.aboutImageUrl || "/peimapic.png",
        aboutYearsOfExcellence: data?.aboutYearsOfExcellence || "10+",
        aboutYearsIconUrl: data?.aboutYearsIconUrl || "",
        aboutVisionTitle: data?.aboutVisionTitle || "Our Vision",
        aboutVisionDescription: data?.aboutVisionDescription || "",
        aboutMissionTitle: data?.aboutMissionTitle || "Our Mission",
        aboutMissionDescription: data?.aboutMissionDescription || "",
        aboutObjectivesText: Array.isArray(data?.aboutObjectives) ? data.aboutObjectives.join("\n") : "",
      });
    } catch (error) {
      console.error("Error fetching about settings:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Accept all Cloudinary-supported file types: images, PDFs, docs, etc.
    setUploadMessage('Uploading...');
    setUploading(true);

    try {
      const form = new FormData();
      form.append('file', selectedFile);

      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: form,
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Cloudinary upload failed:', data);
        const errorMessage = data?.message || 'Server error while uploading file';
        setUploadMessage(`Upload failed: ${errorMessage}`);
        setMessage(`Upload failed: ${errorMessage}`);
        setFormData(prev => ({ ...prev, imageUrl: '' }));
        return;
      }

      if (!data.url) {
        const noUrlMsg = 'Upload failed: Cloudinary returned no URL.';
        console.error(noUrlMsg, data);
        setUploadMessage(noUrlMsg);
        setMessage(noUrlMsg);
        setFormData(prev => ({ ...prev, imageUrl: '' }));
        return;
      }

      setFormData(prev => ({ ...prev, imageUrl: data.url }));
      setUploadMessage('Upload successful. URL set above.');
      setMessage('Image uploaded successfully, ready to save.');
    } catch (error) {
      console.error('Upload error:', error);
      setUploadMessage(`Upload failed: ${error.message || 'Unknown error'}`);
      setFormData(prev => ({ ...prev, imageUrl: '' }));
    } finally {
      setUploading(false);
    }
  };

  const handleAboutImageUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setUploadMessage('Uploading about image...');
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', selectedFile);
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: form,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) {
        throw new Error(data?.message || "Upload failed");
      }
      setAboutSettings((prev) => ({ ...prev, aboutImageUrl: data.url }));
      setUploadMessage("About image uploaded successfully.");
    } catch (error) {
      console.error("About image upload error:", error);
      setUploadMessage("About image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleAboutYearsIconUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setUploadMessage('Uploading years icon...');
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', selectedFile);
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: form,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) {
        throw new Error(data?.message || "Upload failed");
      }
      setAboutSettings((prev) => ({ ...prev, aboutYearsIconUrl: data.url }));
      setUploadMessage("Years icon uploaded successfully.");
    } catch (error) {
      console.error("Years icon upload error:", error);
      setUploadMessage("Years icon upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleAboutInputChange = (e) => {
    const { name, value } = e.target;
    setAboutSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveAboutSettings = async () => {
    setAboutSaving(true);
    setMessage("");
    try {
      const aboutObjectives = aboutSettings.aboutObjectivesText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      const response = await fetch(`${API_BASE_URL}/api/school-info`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          aboutImageUrl: aboutSettings.aboutImageUrl,
          aboutYearsOfExcellence: aboutSettings.aboutYearsOfExcellence,
          aboutYearsIconUrl: aboutSettings.aboutYearsIconUrl,
          aboutVisionTitle: aboutSettings.aboutVisionTitle,
          aboutVisionDescription: aboutSettings.aboutVisionDescription,
          aboutMissionTitle: aboutSettings.aboutMissionTitle,
          aboutMissionDescription: aboutSettings.aboutMissionDescription,
          aboutObjectives,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to save about settings");
      }

      setMessage("About content updated successfully!");
      window.dispatchEvent(new CustomEvent("schoolInfoUpdated"));
    } catch (error) {
      console.error("About settings save error:", error);
      setMessage("Error updating about content.");
    } finally {
      setAboutSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setMessage('Please enter name.');
      return;
    }

    if (!formData.about.trim()) {
      setMessage('Please enter about.');
      return;
    }

    if (!formData.imageUrl) {
      setMessage('Please upload a file from Cloudinary.');
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const url = editingImage 
        ? `${API_BASE_URL}/api/images/${editingImage._id}`
        : `${API_BASE_URL}/api/images`;
      
      const method = editingImage ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          designation: formData.about,
          imageUrl: formData.imageUrl,
        }),
      });

      if (response.ok) {
        setMessage(editingImage ? 'Image updated successfully!' : 'Image added successfully!');
        setFormData({ name: '', about: '', imageUrl: '' });
        setEditingImage(null);
        setShowForm(true);
        fetchImages();
      } else {
        const errText = await response.text();
        setMessage(`Error saving image: ${errText || 'Server error'}`);
      }
    } catch (error) {
      console.error('Error saving image:', error);
      setMessage('Error saving image: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (image) => {
    setEditingImage(image);
    setFormData({
      name: image.name,
      about: image.about || image.designation || '',
      imageUrl: image.imageUrl
    });
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingImage(null);
    setFormData({ name: '', about: '', imageUrl: '' });
    setShowForm(true);
    setActiveMenuImageId(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingImage(null);
    setFormData({ name: '', about: '', imageUrl: '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/images/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Image deleted successfully!');
        fetchImages();
      } else {
        setMessage('Error deleting image');
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      setMessage('Error deleting image');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">About Management</h2>
            <div className="flex items-center space-x-4">
              <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700 text-white border border-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Team Image
              </Button>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 w-64"
                />
              </div>
            
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 flex-1">
          {message && (
            <div className={`mb-4 p-4 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}

          <div className="bg-white rounded-lg shadow p-6 mb-6 space-y-5">
            <h3 className="text-lg font-semibold">About Section Content</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">About Image</label>
                <Input type="file" accept="image/*" onChange={handleAboutImageUpload} />
                {aboutSettings.aboutImageUrl && (
                  <img
                    src={aboutSettings.aboutImageUrl}
                    alt="About section"
                    className="mt-3 w-full max-w-xs h-36 object-cover rounded-md border border-gray-200"
                  />
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Years of Excellence</label>
                <Input
                  type="text"
                  name="aboutYearsOfExcellence"
                  value={aboutSettings.aboutYearsOfExcellence}
                  onChange={handleAboutInputChange}
                  placeholder="10+"
                />
                <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">Years Icon</label>
                <Input type="file" accept="image/*" onChange={handleAboutYearsIconUpload} />
                {aboutSettings.aboutYearsIconUrl && (
                  <img
                    src={aboutSettings.aboutYearsIconUrl}
                    alt="Years icon"
                    className="mt-3 w-14 h-14 object-contain rounded-full border border-gray-200 p-1 bg-white"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vision Title</label>
                <Input
                  type="text"
                  name="aboutVisionTitle"
                  value={aboutSettings.aboutVisionTitle}
                  onChange={handleAboutInputChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mission Title</label>
                <Input
                  type="text"
                  name="aboutMissionTitle"
                  value={aboutSettings.aboutMissionTitle}
                  onChange={handleAboutInputChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vision Description</label>
                <Textarea
                  name="aboutVisionDescription"
                  value={aboutSettings.aboutVisionDescription}
                  onChange={handleAboutInputChange}
                  className="min-h-[120px]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mission Description</label>
                <Textarea
                  name="aboutMissionDescription"
                  value={aboutSettings.aboutMissionDescription}
                  onChange={handleAboutInputChange}
                  className="min-h-[120px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Objectives (one per line)
              </label>
              <Textarea
                name="aboutObjectivesText"
                value={aboutSettings.aboutObjectivesText}
                onChange={handleAboutInputChange}
                className="min-h-[140px]"
              />
            </div>

            <Button
              type="button"
              onClick={handleSaveAboutSettings}
              disabled={aboutSaving}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {aboutSaving ? "Saving..." : "Update About Content"}
            </Button>
          </div>

          {showForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingImage ? 'Edit Image' : 'Add New Image'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    <Input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">About</label>
                    <Input
                      type="text"
                      name="about"
                      value={formData.about}
                      onChange={handleInputChange}
                      placeholder="Enter about"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload File (JPEG, PNG, PDF, DOCX, etc)</label>
                  <Input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    onChange={handleFileUpload}
                  />
                  {uploading && <p className="text-sm mt-1 text-blue-600">Uploading...</p>}
                  {uploadMessage && <p className="text-sm mt-1 text-gray-600">{uploadMessage}</p>}
                </div>
              
              
                <div className="flex space-x-4">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {loading ? (
                      <>
                        <Save className="mr-2 h-4 w-4 animate-spin" />
                        {editingImage ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {editingImage ? 'Update Image' : 'Add Image'}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Images List */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">All Team Images</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {images.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  No images found. Click "Add Image" to create one.
                </div>
              ) : (
                images.map((image) => (
                  <div key={image._id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <img
                          src={image.imageUrl}
                          alt={image.name}
                          className="w-16 h-16 object-cover rounded"
                          onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/64x64?text=No+Image';
                          }}
                        />
                        <div className="flex-1">
                          <h4 className="text-lg font-medium text-gray-900">{image.name}</h4>
                          <p className="text-sm text-gray-600">{image.designation}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Created: {new Date(image.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="relative ml-4">
                        <button
                          className="rounded-full p-1 bg-white/70 hover:bg-gray-100 border border-gray-200"
                          onClick={() => setActiveMenuImageId(activeMenuImageId === image._id ? null : image._id)}
                        >
                          <MoreVertical size={18} />
                        </button>
                        {activeMenuImageId === image._id && (
                          <div className="absolute right-0 top-full mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                            <button
                              className="w-full text-left px-3 py-2 hover:bg-gray-100"
                              onClick={() => {
                                handleEdit(image);
                                setActiveMenuImageId(null);
                              }}
                            >
                              <Edit size={14} className="inline-block mr-2" /> Edit
                            </button>
                            <button
                              className="w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100"
                              onClick={() => {
                                setActiveMenuImageId(null);
                                handleDelete(image._id);
                              }}
                            >
                              <Trash2 size={14} className="inline-block mr-2" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
    </div>
  );
}
