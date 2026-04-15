import { useState, useEffect } from "react";
import {
  Menu, X, Bell, Search, Folder, LogOut, Save, Trash2, Edit, Plus, FileText, MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Downloads() {
  const [downloads, setDownloads] = useState([]);
  const [activeMenuDownloadId, setActiveMenuDownloadId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDownload, setEditingDownload] = useState(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    fileUrl: '',
    fileType: '',
    fileSize: '',
    category: ''
  });
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const categories = [
    'Rules and Regulations',
    'Notifications',
    'Past Papers',
    'Miscellaneous',
    'QAT Result'
  ];

  useEffect(() => {
    fetchDownloads();
  }, []);

  const fetchDownloads = async () => {
    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/downloads`);
      const data = await response.json();
      setDownloads(data);
    } catch (error) {
      console.error('Error fetching downloads:', error);
      setMessage('Error fetching downloads');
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

      // Extract file size from selected file
      const fileSizeMB = (selectedFile.size / (1024 * 1024)).toFixed(1);

      // Get file extension
      const fileExt = selectedFile.name.split('.').pop()?.toLowerCase();
      let fileType = 'pdf'; // default
      
      if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(fileExt)) {
        fileType = 'image';
      } else if (['doc', 'docx'].includes(fileExt)) {
        fileType = 'doc';
      } else if (['xls', 'xlsx'].includes(fileExt)) {
        fileType = 'xls';
      } else if (['ppt', 'pptx'].includes(fileExt)) {
        fileType = 'ppt';
      }

      setFormData(prev => ({
        ...prev,
        fileUrl: result.url,
        fileType: result.fileType || fileType,
        fileSize: `${fileSizeMB} MB`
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
    
    setLoading(true);
    setMessage("");

    try {
      const url = editingDownload 
        ? `${globalThis.apiBaseUrl}/api/downloads/${editingDownload._id}`
        : `${globalThis.apiBaseUrl}/api/downloads`;
      
      const method = editingDownload ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage(editingDownload ? 'Download updated successfully!' : 'Download added successfully!');
        setFormData({ title: '', description: '', fileUrl: '', fileType: '', fileSize: '', category: '' });
        setEditingDownload(null);
        setShowForm(false);
        fetchDownloads();
      } else {
        setMessage('Error saving download');
      }
    } catch (error) {
      console.error('Error saving download:', error);
      setMessage('Error saving download');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (download) => {
    setEditingDownload(download);
    setFormData({
      title: download.title,
      description: download.description,
      fileUrl: download.fileUrl,
      fileType: download.fileType,
      fileSize: download.fileSize,
      category: download.category
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this download?')) return;

    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/downloads/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Download deleted successfully!');
        fetchDownloads();
      } else {
        setMessage('Error deleting download');
      }
    } catch (error) {
      console.error('Error deleting download:', error);
      setMessage('Error deleting download');
    }
  };

  const handleAddNew = () => {
    setEditingDownload(null);
    setFormData({ title: '', description: '', fileUrl: '', fileType: '', fileSize: '', category: '' });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingDownload(null);
    setFormData({ title: '', description: '', fileUrl: '', fileType: '', fileSize: '', category: '' });
  };

  const getFileIcon = (fileType) => {
    switch(fileType) {
      case 'pdf': return '📄';
      case 'doc':
      case 'docx': return '📝';
      case 'xls':
      case 'xlsx': return '📊';
      case 'ppt':
      case 'pptx': return '📋';
      default: return '📄';
    }
  };

  const formatFileSize = (size) => {
    if (!size) return 'Unknown size';
    return size;
  };

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Downloads Management</h2>
            <div className="flex items-center space-x-4">
              <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add Download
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

          {showForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingDownload ? 'Edit Download' : 'Add New Download'}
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
                      placeholder="Enter download title"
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload File</label>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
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
                        {editingDownload ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {editingDownload ? 'Update Download' : 'Add Download'}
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

          {/* Downloads List */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="border-b border-gray-200 mb-6">
              <h3 className="text-lg font-semibold pb-4">All Downloads</h3>
            </div>
            <div className="space-y-4">
              {downloads.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  No downloads found. Click "Add Download" to create one.
                </div>
              ) : (
                downloads.map((download) => (
                  <div key={download._id} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    {/* File Icon */}
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-semibold text-gray-900 mb-1">
                        {download.title}
                      </h4>
                      {download.description && (
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                          {download.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap">
                        {download.category && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                            {download.category}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          � {new Date(download.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1">
                          � {download.fileType?.toUpperCase() || 'PDF'}
                        </span>
                        <span className="flex items-center gap-1">
                          💾 {download.fileSize || '2.5 MB'}
                        </span>
                        <span className="flex items-center gap-1">
                          ⬇️ {download.downloadCount || 0} downloads
                        </span>
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        className="flex items-center gap-1 px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-md text-sm font-medium transition-colors"
                        onClick={() => handleEdit(download)}
                      >
                        <Edit size={14} /> Edit
                      </button>
                      <button
                        className="flex items-center gap-1 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md text-sm font-medium transition-colors"
                        onClick={() => handleDelete(download._id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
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
