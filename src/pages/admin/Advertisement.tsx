import { useState, useEffect } from "react";
import {
  Save, Trash2, Edit, Plus, FileText, MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Advertisement() {
  const [advertisements, setAdvertisements] = useState([]);
  const [activeMenuAdvertisementId, setActiveMenuAdvertisementId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingAdvertisement, setEditingAdvertisement] = useState(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    fileUrl: '',
    category: '',
    openingDate: '',
    closingDate: ''
  });
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const categories = [
    'Jobs',
    'Tenders',
    'Reallocation',
    'Miscellaneous'
  ];

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  const fetchAdvertisements = async () => {
    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/advertisements`);
      const data = await response.json();
      setAdvertisements(data);
    } catch (error) {
      console.error('Error fetching advertisements:', error);
      setMessage('Error fetching advertisements');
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

    setUploadMessage('Uploading...');
    setUploading(true);

    try {
      const data = new FormData();
      data.append('file', selectedFile);

      const response = await fetch(`${globalThis.apiBaseUrl}/api/upload`, {
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }
      
      const result = await response.json();

      setFormData(prev => ({
        ...prev,
        fileUrl: result.url
      }));

      setUploadMessage('Upload successful!');
    } catch (error) {
      console.error('Upload error:', error);
      setUploadMessage(error.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      setMessage('Please enter title.');
      return;
    }
    if (!formData.fileUrl.trim()) {
      setMessage('Please upload a file.');
      return;
    }
    if (!formData.category.trim()) {
      setMessage('Please select a category.');
      return;
    }
    
    setLoading(true);
    setMessage("");

    try {
      const url = editingAdvertisement 
        ? `${globalThis.apiBaseUrl}/api/advertisements/${editingAdvertisement._id}`
        : `${globalThis.apiBaseUrl}/api/advertisements`;
      
      const method = editingAdvertisement ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage(editingAdvertisement ? 'Advertisement updated successfully!' : 'Advertisement added successfully!');
        setFormData({ title: '', description: '', fileUrl: '', category: '', openingDate: '', closingDate: '' });
        setEditingAdvertisement(null);
        setShowForm(false);
        fetchAdvertisements();
      } else {
        setMessage('Error saving advertisement');
      }
    } catch (error) {
      console.error('Error saving advertisement:', error);
      setMessage('Error saving advertisement');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (advertisement) => {
    setEditingAdvertisement(advertisement);
    setFormData({
      title: advertisement.title,
      description: advertisement.description,
      fileUrl: advertisement.fileUrl,
      category: advertisement.category,
      openingDate: advertisement.openingDate ? new Date(advertisement.openingDate).toISOString().split('T')[0] : '',
      closingDate: advertisement.closingDate ? new Date(advertisement.closingDate).toISOString().split('T')[0] : ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this advertisement?')) return;

    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/advertisements/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Advertisement deleted successfully!');
        fetchAdvertisements();
      } else {
        setMessage('Error deleting advertisement');
      }
    } catch (error) {
      console.error('Error deleting advertisement:', error);
      setMessage('Error deleting advertisement');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingAdvertisement(null);
    setFormData({ title: '', description: '', fileUrl: '', category: '', openingDate: '', closingDate: '' });
    setUploadMessage('');
  };

  return (
    <div className="p-6">
      {message && (
        <div className={`mb-4 p-4 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingAdvertisement ? 'Edit Advertisement' : 'Add New Advertisement'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <Input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter advertisement title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                    className="w-full px-3 py-2 text-left bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {formData.category || 'Select category'}
                    <span className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </span>
                  </button>
                  {showCategoryDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                      {categories.map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, category }));
                            setShowCategoryDropdown(false);
                          }}
                          className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter description"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Opening Date</label>
                <Input
                  type="date"
                  name="openingDate"
                  value={formData.openingDate}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Closing Date</label>
                <Input
                  type="date"
                  name="closingDate"
                  value={formData.closingDate}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Choose File</label>
              <Input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif"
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
                    {editingAdvertisement ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {editingAdvertisement ? 'Update Advertisement' : 'Add Advertisement'}
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={handleCancel} className="bg-blue-600 hover:bg-blue-700 text-white border-blue-700">
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <div className="border-b border-gray-200 mb-6 flex justify-between items-center">
          <h3 className="text-lg font-semibold pb-4">All Advertisements</h3>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Advertisement
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {advertisements.length === 0 ? (
            <div className="col-span-2 py-8 text-center text-gray-500">
              No advertisements found. Click "Add Advertisement" to create one.
            </div>
          ) : (
            advertisements.map((advertisement) => (
              <div key={advertisement._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                    {advertisement.category || 'General'}
                  </span>
                  <div className="relative">
                    <button
                      onClick={() => setActiveMenuAdvertisementId(activeMenuAdvertisementId === advertisement._id ? null : advertisement._id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <MoreVertical className="h-4 w-4 text-gray-500" />
                    </button>
                    {activeMenuAdvertisementId === advertisement._id && (
                      <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                        <button
                          onClick={() => handleEdit(advertisement)}
                          className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(advertisement._id)}
                          className="flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <h4 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">
                  {advertisement.title}
                </h4>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {advertisement.description}
                </p>
                
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 py-2 border-t border-b border-gray-100">
                  <div className="flex items-center gap-1">
                    <span>📅</span>
                    <span>Opening: {advertisement.openingDate ? new Date(advertisement.openingDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>📅</span>
                    <span>Closing: {advertisement.closingDate ? new Date(advertisement.closingDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>

                {advertisement.fileUrl && (
                  <div className="mt-3">
                    <a
                      href={advertisement.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View File →
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
