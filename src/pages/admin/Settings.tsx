import { useState, useEffect, ChangeEvent } from "react";
import { Save, Settings as SettingsIcon, Globe, MapPin, Phone, Mail, Clock, LayoutTemplate, Plus, Trash2, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface SettingsData {
  facebook: string;
  instagram: string;
  twitter: string;
  linkedin: string;
  youtube: string;
  address: string;
  phone: string;
  email: string;
  supportEmail: string;
  workingHours: string;
  mapUrl: string;
  startupModalTitle: string;
  startupModalDescription: string;
  startupModalLinkText: string;
  startupModalLinkUrl: string;
}

interface HomeModalData {
  _id?: string;
  title: string;
  description: string;
  linkText: string;
  linkUrl: string;
  active: boolean;
}

export default function Settings() {
  const [settings, setSettings] = useState<SettingsData>({
    facebook: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    youtube: '',
    address: '50 Babar Block Garden Town, Lahore',
    phone: '(042) 99232040',
    email: 'info@peima.punjab.gov.pk',
    supportEmail: 'support@peima.punjab.gov.pk',
    workingHours: 'Mon - Fri: 9:00 AM - 5:00 PM',
    mapUrl: 'https://maps.app.goo.gl/YM7AiMaCBXiEWifW6', // Default map URL
    startupModalTitle: '',
    startupModalDescription: '',
    startupModalLinkText: '',
    startupModalLinkUrl: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [homeModals, setHomeModals] = useState<HomeModalData[]>([]);
  const [modalData, setModalData] = useState<HomeModalData>({
    title: '',
    description: '',
    linkText: '',
    linkUrl: '',
    active: true,
  });
  const [editingModalId, setEditingModalId] = useState<string | null>(null);
  const [homeModalMessage, setHomeModalMessage] = useState("");
  const [homeModalLoading, setHomeModalLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchHomeModals();
  }, []);

  const sanitizeLegacyStartupModal = (data: SettingsData) => {
    const legacyTitle = 'PSSP Spell-XI Result';
    const legacyDescription = 'Click on the link below to check your results.';
    const legacyLinks = [
      'https://peima.pesrp.edu.pk/user/login/appstatus',
      'https://peima.pesrp.edu.pk/user/returnpayments',
    ];

    const isLegacy =
      data.startupModalTitle?.trim() === legacyTitle &&
      data.startupModalDescription?.trim() === legacyDescription &&
      legacyLinks.includes(data.startupModalLinkText?.trim()) &&
      legacyLinks.includes(data.startupModalLinkUrl?.trim());

    if (!isLegacy) return data;

    return {
      ...data,
      startupModalTitle: '',
      startupModalDescription: '',
      startupModalLinkText: '',
      startupModalLinkUrl: '',
    };
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`);
      if (response.ok) {
        const data = await response.json();
        setSettings(sanitizeLegacyStartupModal(data));
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchHomeModals = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/home-modals`);
      if (response.ok) {
        const data = await response.json();
        setHomeModals(data);
      }
    } catch (error) {
      console.error('Error fetching home modals:', error);
    }
  };

  const handleHomeModalInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setModalData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetHomeModalForm = () => {
    setModalData({
      title: '',
      description: '',
      linkText: '',
      linkUrl: '',
      active: true,
    });
    setEditingModalId(null);
    setHomeModalMessage('');
  };

  const handleHomeModalSubmit = async () => {
    setHomeModalLoading(true);
    setHomeModalMessage('');

    try {
      const url = editingModalId ? `${API_BASE_URL}/api/home-modals/${editingModalId}` : `${API_BASE_URL}/api/home-modals`;
      const method = editingModalId ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}`,
        },
        body: JSON.stringify(modalData),
      });

      if (response.ok) {
        await fetchHomeModals();
        setHomeModalMessage(editingModalId ? 'Modal updated successfully!' : 'Modal added successfully!');
        resetHomeModalForm();
      } else {
        setHomeModalMessage('Error saving modal.');
      }
    } catch (error) {
      console.error('Error saving home modal:', error);
      setHomeModalMessage('Error saving modal.');
    } finally {
      setHomeModalLoading(false);
    }
  };

  const handleEditModal = (modal: HomeModalData) => {
    setModalData({
      title: modal.title,
      description: modal.description,
      linkText: modal.linkText,
      linkUrl: modal.linkUrl,
      active: modal.active,
      _id: modal._id,
    });
    setEditingModalId(modal._id || null);
    setHomeModalMessage('');
  };

  const handleDeleteModal = async (id: string) => {
    if (!window.confirm('Delete this modal?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/home-modals/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}`,
        },
      });
      if (response.ok) {
        setHomeModalMessage('Modal deleted successfully!');
        await fetchHomeModals();
      } else {
        setHomeModalMessage('Error deleting modal.');
      }
    } catch (error) {
      console.error('Error deleting home modal:', error);
      setHomeModalMessage('Error deleting modal.');
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage('Settings updated successfully!');
        fetchSettings();
      } else {
        setMessage('Error updating settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage('Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center">
          <SettingsIcon className="mr-2 h-6 w-6" />
          Settings
        </h2>
      </div>

      {message && (
        <div className={`p-4 rounded-lg mb-6 ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Social Media Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Globe className="mr-2 h-5 w-5" />
              Social Media Links
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Facebook URL</label>
              <Input
                type="url"
                name="facebook"
                value={settings.facebook}
                onChange={handleInputChange}
                placeholder="https://facebook.com/peima"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Instagram URL</label>
              <Input
                type="url"
                name="instagram"
                value={settings.instagram}
                onChange={handleInputChange}
                placeholder="https://instagram.com/peima"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Twitter URL</label>
              <Input
                type="url"
                name="twitter"
                value={settings.twitter}
                onChange={handleInputChange}
                placeholder="https://twitter.com/peima"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn URL</label>
              <Input
                type="url"
                name="linkedin"
                value={settings.linkedin}
                onChange={handleInputChange}
                placeholder="https://linkedin.com/company/peima"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">YouTube URL</label>
              <Input
                type="url"
                name="youtube"
                value={settings.youtube}
                onChange={handleInputChange}
                placeholder="https://youtube.com/peima"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <MapPin className="mr-2 h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Office Address</label>
              <Input
                type="text"
                name="address"
                value={settings.address}
                onChange={handleInputChange}
                placeholder="Enter office address"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <MapPin className="mr-1 h-4 w-4" />
                Map URL
              </label>
              <Input
                type="url"
                name="mapUrl"
                value={settings.mapUrl}
                onChange={handleInputChange}
                placeholder="https://maps.app.goo.gl/YM7AiMaCBXiEWifW6"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Enter Google Maps URL for footer</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Phone className="mr-1 h-4 w-4" />
                Phone Number
              </label>
              <Input
                type="text"
                name="phone"
                value={settings.phone}
                onChange={handleInputChange}
                placeholder="Enter phone number"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Mail className="mr-1 h-4 w-4" />
                Primary Email
              </label>
              <Input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleInputChange}
                placeholder="Enter primary email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Mail className="mr-1 h-4 w-4" />
                Support Email
              </label>
              <Input
                type="email"
                name="supportEmail"
                value={settings.supportEmail}
                onChange={handleInputChange}
                placeholder="support@peima.punjab.gov.pk"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Clock className="mr-1 h-4 w-4" />
                Working Hours
              </label>
              <Input
                type="text"
                name="workingHours"
                value={settings.workingHours}
                onChange={handleInputChange}
                placeholder="Mon - Fri: 9:00 AM - 5:00 PM"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Startup Modal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <LayoutTemplate className="mr-2 h-5 w-5" />
              Startup Modal Content
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modal Title</label>
              <Input
                type="text"
                name="startupModalTitle"
                value={settings.startupModalTitle}
                onChange={handleInputChange}
                placeholder="Enter modal title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modal Link Text</label>
              <Input
                type="text"
                name="startupModalLinkText"
                value={settings.startupModalLinkText}
                onChange={handleInputChange}
                placeholder="Enter clickable text"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Modal Description</label>
              <Textarea
                name="startupModalDescription"
                value={settings.startupModalDescription}
                onChange={handleInputChange}
                placeholder="Enter modal description"
                className="min-h-[100px]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Modal Link URL</label>
              <Input
                type="url"
                name="startupModalLinkUrl"
                value={settings.startupModalLinkUrl}
                onChange={handleInputChange}
                placeholder="https://example.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Home Page Modals */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full gap-4">
              <CardTitle className="flex items-center text-lg">
                <LayoutTemplate className="mr-2 h-5 w-5" />
                Homepage Modals
              </CardTitle>
              <Button type="button" variant="outline" className="flex items-center gap-2" onClick={resetHomeModalForm}>
                <Plus className="h-4 w-4" /> Add Modal
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {homeModalMessage && (
              <div className={`p-4 rounded-lg ${homeModalMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {homeModalMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {homeModals.map((modal) => (
                <div key={modal._id} className="rounded-2xl border border-border p-4 bg-white shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-lg text-foreground">{modal.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{modal.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="text-blue-600 hover:text-blue-800"
                        onClick={() => handleEditModal(modal)}
                      >
                        <Edit3 className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        className="text-red-600 hover:text-red-800"
                        onClick={() => modal._id && handleDeleteModal(modal._id)}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-muted-foreground">
                    <p className="font-medium">Link:</p>
                    <p className="truncate">{modal.linkUrl}</p>
                    <p className="mt-2"><span className="font-medium">Action Text:</span> {modal.linkText}</p>
                    <p className="mt-1"><span className="font-medium">Active:</span> {modal.active ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Modal Title</label>
                <Input
                  type="text"
                  name="title"
                  value={modalData.title}
                  onChange={handleHomeModalInputChange}
                  placeholder="Enter modal title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Modal Description</label>
                <Textarea
                  name="description"
                  value={modalData.description}
                  onChange={handleHomeModalInputChange}
                  placeholder="Enter modal description"
                  className="min-h-[100px]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Modal Link Text</label>
                <Input
                  type="text"
                  name="linkText"
                  value={modalData.linkText}
                  onChange={handleHomeModalInputChange}
                  placeholder="Enter clickable link text"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Modal Link URL</label>
                <Input
                  type="url"
                  name="linkUrl"
                  value={modalData.linkUrl}
                  onChange={handleHomeModalInputChange}
                  placeholder="https://example.com"
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="active"
                  name="active"
                  checked={modalData.active}
                  onChange={handleHomeModalInputChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <label htmlFor="active" className="text-sm font-medium text-gray-700">Show this modal on the homepage</label>
              </div>
              <div className="flex justify-end">
                <Button type="button" variant="outline" className="mr-3" onClick={resetHomeModalForm}>
                  Clear
                </Button>
                <Button type="button" onClick={handleHomeModalSubmit} disabled={homeModalLoading} className="bg-green-600 hover:bg-green-700 text-white">
                  {homeModalLoading ? 'Saving...' : editingModalId ? 'Update Modal' : 'Add Modal'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8"
          >
            {loading ? (
              <>
                <Save className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
