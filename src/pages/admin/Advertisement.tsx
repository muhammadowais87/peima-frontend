import { useState, useEffect } from "react";
import {
  Save,
  Trash2,
  Edit,
  Plus,
  FileText,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Category {
  _id: string;
  title: string;
  imageUrl: string;
}

interface AdvertisementItem {
  _id: string;
  title: string;
  description: string;
  fileUrl: string;
  categoryId?: string;
  category: string;
  openingDate: string;
  closingDate: string;
}

export default function Advertisement() {
  const [advertisements, setAdvertisements] = useState<AdvertisementItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeMenuAdvertisementId, setActiveMenuAdvertisementId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [editingAdvertisement, setEditingAdvertisement] = useState<AdvertisementItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    fileUrl: '',
    categoryId: '',
    category: '',
    openingDate: '',
    closingDate: ''
  });
  const [categoryForm, setCategoryForm] = useState({ title: '', imageUrl: '' });
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [categoryUploading, setCategoryUploading] = useState(false);
  const [categoryUploadMessage, setCategoryUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchAdvertisements();
    fetchCategories();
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

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/categories`);
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setMessage('Error fetching advertisement categories');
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
    setCategoryForm(prev => ({ ...prev, [name]: value }));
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
      setFormData(prev => ({
        ...prev,
        fileUrl: result.url
      }));
      setUploadMessage('Upload successful!');
    } catch (error) {
      console.error('Upload error:', error);
      setUploadMessage((error as Error).message || 'Upload failed. Please try again.');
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
      setCategoryForm(prev => ({ ...prev, imageUrl: result.url }));
      setCategoryUploadMessage('Category image uploaded successfully!');
    } catch (error) {
      console.error('Category upload error:', error);
      setCategoryUploadMessage((error as Error).message || 'Upload failed. Please try again.');
    } finally {
      setCategoryUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setMessage('Please enter title.');
      return;
    }
    if (!formData.fileUrl.trim()) {
      setMessage('Please upload a file.');
      return;
    }
    if (!formData.categoryId.trim()) {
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
        setFormData({ title: '', description: '', fileUrl: '', categoryId: '', category: '', openingDate: '', closingDate: '' });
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

  const handleCategorySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!categoryForm.title.trim()) {
      setMessage('Please enter a category title.');
      return;
    }
    if (!categoryForm.imageUrl.trim()) {
      setMessage('Please upload a category image.');
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        editingCategory
          ? `${globalThis.apiBaseUrl}/api/categories/${editingCategory._id}`
          : `${globalThis.apiBaseUrl}/api/categories`,
        {
        method: editingCategory ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm),
      });

      if (response.ok) {
        setMessage(editingCategory ? 'Category updated successfully!' : 'Category created successfully!');
        setCategoryForm({ title: '', imageUrl: '' });
        setShowCategoryForm(false);
        setEditingCategory(null);
        fetchCategories();
      } else {
        setMessage('Error creating category');
      }
    } catch (error) {
      console.error('Error creating category:', error);
      setMessage('Error creating category');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (advertisement: AdvertisementItem) => {
    setEditingAdvertisement(advertisement);
    setFormData({
      title: advertisement.title,
      description: advertisement.description,
      fileUrl: advertisement.fileUrl,
      categoryId: advertisement.categoryId || '',
      category: advertisement.category,
      openingDate: advertisement.openingDate ? new Date(advertisement.openingDate).toISOString().split('T')[0] : '',
      closingDate: advertisement.closingDate ? new Date(advertisement.closingDate).toISOString().split('T')[0] : ''
    });
    setShowForm(true);
    setShowCategoryForm(false);
  };

  const handleDelete = async (id: string) => {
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

  const handleCategoryDelete = async (id: string) => {
    if (!window.confirm('Delete this category and unlink any associated advertisements?')) return;

    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/categories/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Category deleted successfully!');
        if (editingCategory?._id === id) {
          setEditingCategory(null);
          setCategoryForm({ title: '', imageUrl: '' });
          setShowCategoryForm(false);
        }
        fetchCategories();
        fetchAdvertisements();
      } else {
        setMessage('Error deleting category');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      setMessage('Error deleting category');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingAdvertisement(null);
    setFormData({ title: '', description: '', fileUrl: '', categoryId: '', category: '', openingDate: '', closingDate: '' });
    setUploadMessage('');
  };

  const handleCategoryEdit = (category: Category) => {
    setEditingCategory(category);
    setCategoryForm({
      title: category.title || '',
      imageUrl: category.imageUrl || '',
    });
    setShowCategoryForm(true);
    setShowForm(false);
    setCategoryUploadMessage('');
  };

  const handleCategorySelect = (category: Category) => {
    setFormData(prev => ({
      ...prev,
      categoryId: category._id,
      category: category.title,
    }));
    setShowCategoryDropdown(false);
  };

  return (
    <div className="p-6">
      {message && (
        <div className={`mb-4 p-4 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => {
              setShowForm(true);
              setShowCategoryForm(false);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Advertisement
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setEditingCategory(null);
              setCategoryForm({ title: '', imageUrl: '' });
              setShowCategoryForm(prev => !prev);
              setShowForm(false);
            }}
          >
            <FileText className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </div>
        <span className="text-sm text-gray-500">
          {categories.length > 0
            ? `${categories.length} categories available`
            : 'No categories created yet'}
        </span>
      </div>

      {showCategoryForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingCategory ? 'Edit Advertisement Category' : 'Create New Advertisement Category'}
          </h3>
          <form onSubmit={handleCategorySubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category Title</label>
              <Input
                name="title"
                value={categoryForm.title}
                onChange={handleCategoryInputChange}
                placeholder="e.g. Jobs, Tenders"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category Image</label>
              <Input
                type="file"
                accept="image/*"
                onChange={handleCategoryImageUpload}
              />
              {categoryUploading && <p className="text-sm mt-1 text-blue-600">Uploading image…</p>}
              {categoryUploadMessage && <p className="text-sm mt-1 text-gray-600">{categoryUploadMessage}</p>}
            </div>
            <div className="flex gap-3">
              <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white">
                {editingCategory ? 'Update Category' : 'Save Category'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCategoryForm(false);
                  setEditingCategory(null);
                  setCategoryForm({ title: '', imageUrl: '' });
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-4">
          <h3 className="text-lg font-semibold">Advertisement Categories</h3>
          {categories.length === 0 ? null : (
            <span className="text-sm text-gray-500">Manage the categories used for advertisements.</span>
          )}
        </div>
        {categories.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No categories added yet. Use "Add Category" to create a category and attach advertisements to it.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div key={category._id} className="relative overflow-hidden rounded-3xl border border-gray-200 shadow-sm">
                <img src={category.imageUrl} alt={category.title} className="h-44 w-full object-cover" />
                <div className="p-4 bg-white">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h4 className="text-base font-semibold text-gray-900">{category.title}</h4>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleCategoryEdit(category)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCategoryDelete(category._id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2">Category images help your frontend block display.</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
                          key={category._id}
                          type="button"
                          onClick={() => handleCategorySelect(category)}
                          className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {category.title}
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
          <span className="text-sm text-gray-500">You can edit or delete any existing advertisement here.</span>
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
