import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect } from "react";
import {
  Menu, X, Bell, Search, Folder, LogOut, Save, Trash2, Edit, Plus, MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [activeMenuProjectId, setActiveMenuProjectId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    about: '',
    imageUrl: '',
    linkUrl: '',
    category: 'Active'
  });
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/projects`);
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setMessage('Error fetching projects');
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

      const response = await fetch(`${API_BASE_URL}/api/upload`, {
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
    if (!formData.name.trim()) {
      setMessage('Please enter name.');
      return;
    }
    if (!formData.about.trim()) {
      setMessage('Please enter about.');
      return;
    }
    if (!formData.imageUrl.trim()) {
      setMessage('Please upload a file from Cloudinary.');
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const url = editingProject 
        ? `${API_BASE_URL}/api/projects/${editingProject._id}`
        : `${API_BASE_URL}/api/projects`;
      
      const method = editingProject ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.name,
          description: formData.about,
          imageUrl: formData.imageUrl,
          linkUrl: formData.linkUrl,
          category: formData.category
        }),
      });

      if (response.ok) {
        setMessage(editingProject ? 'Project updated successfully!' : 'Project added successfully!');
        setFormData({ name: '', about: '', imageUrl: '', linkUrl: '', category: 'Active' });
        setEditingProject(null);
        setShowForm(false);
        fetchProjects();
      } else {
        setMessage('Error saving project');
      }
    } catch (error) {
      console.error('Error saving project:', error);
      setMessage('Error saving project');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.title || '',
      about: project.description || '',
      imageUrl: project.imageUrl || '',
      linkUrl: project.linkUrl || '',
      category: project.category || 'Active'
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Project deleted successfully!');
        fetchProjects();
      } else {
        setMessage('Error deleting project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      setMessage('Error deleting project');
    }
  };

  const handleAddNew = () => {
    setEditingProject(null);
    setFormData({ name: '', about: '', imageUrl: '', linkUrl: '', category: 'Active' });
    setShowForm(true);
    setActiveMenuProjectId(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProject(null);
    setFormData({ name: '', about: '', imageUrl: '', linkUrl: '', category: 'Active' });
    setActiveMenuProjectId(null);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'ongoing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'upcoming': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Projects Management</h2>
          <div className="flex items-center space-x-4">
            <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" />
              Add Project
            </Button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <Input
                type="text"
                placeholder="Search..."
                className="pl-10 w-64"
              />
            </div>
            <Button variant="ghost" size="sm" className="relative">
              <Bell size={20} />
              <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
            </Button>
            <Button variant="ghost" size="sm">
              <LogOut size={20} />
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
 {message && (
            <div className={`mb-4 p-4 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}

          {showForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Expanding">Expanding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">About</label>
                  <Textarea
                    name="about"
                    value={formData.about}
                    onChange={handleInputChange}
                    placeholder="Enter about"
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Choose File</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                  {uploading && <p className="text-sm mt-1 text-blue-600">Uploading...</p>}
                  {uploadMessage && <p className="text-sm mt-1 text-gray-600">{uploadMessage}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Link URL</label>
                  <Input
                    type="url"
                    name="linkUrl"
                    value={formData.linkUrl}
                    onChange={handleInputChange}
                    placeholder="Enter link URL (where card will navigate)"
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
                        {editingProject ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {editingProject ? 'Update Project' : 'Add Project'}
                      </>
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-700 border-gray-300">
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Projects List */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="border-b border-gray-200 mb-6">
              <h3 className="text-lg font-semibold pb-4">All Projects</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.length === 0 ? (
                <div className="col-span-full py-8 text-center text-gray-500">
                  No projects found. Click "Add Project" to create one.
                </div>
              ) : (
                projects.map((project) => (
                  <div 
                    key={project._id} 
                    className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => project.linkUrl && window.open(project.linkUrl, '_blank')}
                    title={project.linkUrl ? `Open: ${project.linkUrl}` : 'No link URL set'}
                  >
                    {/* Image with Badge */}
                    <div className="relative h-48 bg-gray-100">
                      {project.imageUrl ? (
                        <img 
                          src={project.imageUrl} 
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
                          <span className="text-white text-4xl">🏢</span>
                        </div>
                      )}
                      {/* Category Badge */}
                      <div className="absolute top-3 left-3">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                          project.category === 'Active' ? 'bg-green-500 text-white' :
                          project.category === 'Ongoing' ? 'bg-yellow-500 text-white' :
                          project.category === 'Expanding' ? 'bg-purple-500 text-white' :
                          'bg-green-500 text-white'
                        }`}>
                          {project.category || 'Active'}
                        </span>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-4">
                      <h4 className="text-lg font-bold text-blue-900 mb-2 line-clamp-2">
                        {project.title}
                      </h4>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {project.description}
                      </p>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                        <button
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm font-medium transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(project);
                          }}
                        >
                          <Edit size={14} className="inline mr-1" /> Edit
                        </button>
                        <button
                          className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded text-sm font-medium transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(project._id);
                          }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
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
