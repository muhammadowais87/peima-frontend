import { useState, useEffect } from "react";
import {
  Menu, X, Bell, Search, Folder, LogOut, Save, Trash2, Edit, Plus, MoreVertical, Calendar, Clock, Eye, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function News() {
  const [news, setNews] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [activeMenuNewsId, setActiveMenuNewsId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: '',
    externalUrl: ''
  });
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/news`);
      const data = await response.json();
      setNews(data);
    } catch (error) {
      console.error('Error fetching news:', error);
      setMessage('Error fetching news');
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

      if (!response.ok) throw new Error('Upload failed');
      const result = await response.json();

      setFormData(prev => ({ ...prev, imageUrl: result.url }));
      setUploadMessage('Upload successful. Image URL set.');
    } catch (error) {
      console.error('Upload error:', error);
      setUploadMessage('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const url = editingNews 
        ? `${globalThis.apiBaseUrl}/api/news/${editingNews._id}`
        : `${globalThis.apiBaseUrl}/api/news`;
      
      const method = editingNews ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage(editingNews ? 'News updated successfully!' : 'News added successfully!');
        setFormData({ title: '', content: '', imageUrl: '', externalUrl: '' });
        setEditingNews(null);
        setShowForm(false);
        fetchNews();
      } else {
        setMessage('Error saving news');
      }
    } catch (error) {
      console.error('Error saving news:', error);
      setMessage('Error saving news');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (newsItem) => {
    setEditingNews(newsItem);
    setFormData({
      title: newsItem.title,
      content: newsItem.content,
      imageUrl: newsItem.imageUrl,
      externalUrl: newsItem.externalUrl
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this news?')) return;

    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/news/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('News deleted successfully!');
        fetchNews();
      } else {
        setMessage('Error deleting news');
      }
    } catch (error) {
      console.error('Error deleting news:', error);
      setMessage('Error deleting news');
    }
  };

  const handleAddNew = () => {
    setEditingNews(null);
    setFormData({ title: '', content: '', imageUrl: '', externalUrl: '' });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingNews(null);
    setFormData({ title: '', content: '', imageUrl: '', externalUrl: '' });
  };

  // Calculate reading time based on content length (average 200 words per minute)
  const calculateReadingTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = content?.split(/\s+/).length || 0;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return minutes < 1 ? 1 : minutes;
  };

  // Handle card click - increment views and navigate
  const handleCardClick = async (newsItem) => {
    try {
      // Increment views in database
      await fetch(`${globalThis.apiBaseUrl}/api/news/${newsItem._id}/views`, {
        method: 'POST',
      });
      
      // Navigate to external URL if available
      if (newsItem.externalUrl) {
        window.open(newsItem.externalUrl, '_blank');
      }
    } catch (error) {
      console.error('Error tracking view:', error);
      // Still navigate even if view tracking fails
      if (newsItem.externalUrl) {
        window.open(newsItem.externalUrl, '_blank');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">News Management</h2>
            <div className="flex items-center space-x-4">
              <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add News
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
                {editingNews ? 'Edit News' : 'Add New News'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter news title"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                  {uploading && <p className="text-sm mt-1 text-blue-600">Uploading...</p>}
                  {uploadMessage && <p className="text-sm mt-1 text-gray-600">{uploadMessage}</p>}
                  {formData.imageUrl && (
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      className="mt-2 w-32 h-20 object-cover rounded"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">News URL (External Link)</label>
                  <Input
                    type="url"
                    name="externalUrl"
                    value={formData.externalUrl}
                    onChange={handleInputChange}
                    placeholder="Enter external news URL"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                  <Textarea
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    placeholder="Enter news content"
                    rows={4}
                    required
                  />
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
                        {editingNews ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {editingNews ? 'Update News' : 'Add News'}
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

          {/* News List */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="border-b border-gray-200 mb-6">
              <h3 className="text-lg font-semibold pb-4">All News</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.length === 0 ? (
                <div className="col-span-full py-8 text-center text-gray-500">
                  No news articles found. Click "Add News" to create one.
                </div>
              ) : (
                news.map((newsItem) => (
                  <div 
                    key={newsItem._id} 
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => handleCardClick(newsItem)}
                  >
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={newsItem.imageUrl || 'https://via.placeholder.com/400x200?text=No+Image'}
                        alt={newsItem.title}
                        className="w-full h-full object-cover"
                        onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=No+Image';
                        }}
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 bg-blue-900 text-white text-xs font-medium rounded-full">
                        Achievement
                      </span>
                    </div>
                    
                    {/* Content */}
                    <div className="p-5">
                      {/* Date and Reading Time */}
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>{new Date(newsItem.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          <span>{calculateReadingTime(newsItem.content)} min</span>
                        </div>
                      </div>
                      
                      {/* Title */}
                      <h4 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                        {newsItem.title}
                      </h4>
                      
                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {newsItem.content}
                      </p>
                      
                      {/* Views and Actions */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Eye size={16} />
                          <span>{newsItem.views || 0} views</span>
                        </div>
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                            onClick={() => handleEdit(newsItem)}
                          >
                            <Edit size={14} /> Edit
                          </button>
                          <button
                            className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
                            onClick={() => handleDelete(newsItem._id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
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
