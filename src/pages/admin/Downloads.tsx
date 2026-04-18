import { useState, useEffect } from "react";
import { Search, Save, Trash2, Edit, Plus, FileText, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Downloads() {
  const [downloads, setDownloads] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingDownload, setEditingDownload] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    fileUrl: '',
    fileType: '',
    fileSize: '',
    category: ''
  });
  const [categoryFormData, setCategoryFormData] = useState({
    title: '',
    imageUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [categoryUploading, setCategoryUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [categoryUploadMessage, setCategoryUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchDownloads();
    fetchCategories();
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

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/download-categories`);
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setMessage('Error fetching categories');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCategoryFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setCategoryUploadMessage('Uploading...');
    setCategoryUploading(true);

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
      setCategoryFormData(prev => ({ ...prev, imageUrl: result.url || '' }));
      setCategoryUploadMessage('Image uploaded successfully!');
    } catch (error: any) {
      console.error('Category image upload error:', error);
      setCategoryUploadMessage(error.message || 'Upload failed. Please try again.');
    } finally {
      setCategoryUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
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

  const handleCategorySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!categoryFormData.title.trim()) {
      setMessage('Please enter category title.');
      return;
    }

    setCategoryLoading(true);
    setMessage('');

    try {
      const response = await fetch(
        editingCategory
          ? `${globalThis.apiBaseUrl}/api/download-categories/${editingCategory._id}`
          : `${globalThis.apiBaseUrl}/api/download-categories`,
        {
        method: editingCategory ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(categoryFormData),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Error creating category');
      }

      setMessage(editingCategory ? 'Category updated successfully!' : 'Category added successfully!');
      setCategoryFormData({ title: '', imageUrl: '' });
      setCategoryUploadMessage('');
      setShowCategoryForm(false);
      setEditingCategory(null);
      fetchCategories();
    } catch (error: any) {
      console.error('Error saving category:', error);
      setMessage(error.message || 'Error saving category');
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleEdit = (download: any) => {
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

  const handleDelete = async (id: string) => {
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
    setShowCategoryForm(false);
  };

  const handleAddCategory = () => {
    setShowCategoryForm(true);
    setShowForm(false);
    setEditingCategory(null);
    setCategoryFormData({ title: '', imageUrl: '' });
    setCategoryUploadMessage('');
  };

  const handleCategoryEdit = (category: any) => {
    setEditingCategory(category);
    setCategoryFormData({
      title: category.title || '',
      imageUrl: category.imageUrl || '',
    });
    setCategoryUploadMessage('');
    setShowCategoryForm(true);
    setShowForm(false);
  };

  const handleCategoryDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/download-categories/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Error deleting category');
      }

      setMessage('Category deleted successfully!');
      if (editingCategory?._id === id) {
        setEditingCategory(null);
        setShowCategoryForm(false);
        setCategoryFormData({ title: '', imageUrl: '' });
      }
      fetchCategories();
      fetchDownloads();
    } catch (error: any) {
      console.error('Error deleting category:', error);
      setMessage(error.message || 'Error deleting category');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingDownload(null);
    setFormData({ title: '', description: '', fileUrl: '', fileType: '', fileSize: '', category: '' });
    setShowCategoryDropdown(false);
  };

  const handleCategoryCancel = () => {
    setShowCategoryForm(false);
    setEditingCategory(null);
    setCategoryFormData({ title: '', imageUrl: '' });
    setCategoryUploadMessage('');
  };

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Downloads Management</h2>
            <div className="flex items-center space-x-4">
              <Button onClick={handleAddCategory} className="bg-slate-700 hover:bg-slate-800 text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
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

          {showCategoryForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingCategory ? 'Edit Download Category' : 'Add Download Category'}
              </h3>
              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category Title</label>
                    <Input
                      type="text"
                      name="title"
                      value={categoryFormData.title}
                      onChange={handleCategoryInputChange}
                      placeholder="Enter category title"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image (Optional)</label>
                    <Input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.gif"
                      onChange={handleCategoryImageUpload}
                    />
                    {categoryUploading && <p className="text-sm mt-1 text-blue-600">Uploading image...</p>}
                    {categoryUploadMessage && <p className="text-sm mt-1 text-gray-600">{categoryUploadMessage}</p>}
                  </div>
                </div>

                {categoryFormData.imageUrl && (
                  <div className="w-28 h-20 rounded-md overflow-hidden border border-gray-200">
                    <img src={categoryFormData.imageUrl} alt="Category preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex space-x-4">
                  <Button
                    type="submit"
                    disabled={categoryLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {categoryLoading ? (
                      <>
                        <Save className="mr-2 h-4 w-4 animate-spin" />
                        {editingCategory ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {editingCategory ? 'Update Category' : 'Add Category'}
                      </>
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCategoryCancel} className="bg-blue-600 hover:bg-blue-700 text-white border-blue-700">
                    Cancel
                  </Button>
                </div>
              </form>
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
                              key={category._id}
                              type="button"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, category: category.title }));
                                setShowCategoryDropdown(false);
                              }}
                              className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              {category.title}
                            </button>
                          ))}
                          {categories.length === 0 && (
                            <p className="px-3 py-2 text-sm text-gray-500">No categories found. Add a category first.</p>
                          )}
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

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Available Categories</h3>
            {categories.length === 0 ? (
              <p className="text-sm text-gray-500">No categories added yet. Click "Add Category" to create one.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categories.map((category) => (
                  <div key={category._id} className="border border-gray-200 rounded-lg p-3 flex flex-col gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-md bg-gray-100 overflow-hidden flex items-center justify-center">
                        {category.imageUrl ? (
                          <img src={category.imageUrl} alt={category.title} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <p className="font-medium text-gray-700 truncate">{category.title}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        className="flex items-center gap-1 px-2 py-1 text-blue-600 hover:bg-blue-50 rounded text-sm"
                        onClick={() => handleCategoryEdit(category)}
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-1 px-2 py-1 text-red-600 hover:bg-red-50 rounded text-sm"
                        onClick={() => handleCategoryDelete(category._id)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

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
