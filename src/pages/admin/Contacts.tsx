import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect } from "react";
import {
  Menu, X, Bell, Search, Folder, LogOut, User, Phone, MailIcon, FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DepartmentContact {
  _id: string;
  departmentName: string;
  phoneNumber: string;
  createdAt: string;
}

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [departmentContacts, setDepartmentContacts] = useState<DepartmentContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [departmentForm, setDepartmentForm] = useState({
    departmentName: '',
    phoneNumber: '',
  });

  useEffect(() => {
    Promise.all([fetchContacts(), fetchDepartmentContacts()]);
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts`);
      const data = await response.json();
      setContacts(data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      setMessage('Error fetching contact submissions');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartmentContacts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts/departments`);
      const data = response.ok ? await response.json() : [];
      setDepartmentContacts(data);
    } catch (error) {
      console.error('Error fetching department contacts:', error);
      setMessage('Error fetching department contacts');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Are you sure you want to delete this contact submission?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Contact submission deleted successfully.');
        setContacts((prev) => prev.filter((contact) => contact._id !== id));
      } else {
        setMessage('Failed to delete contact submission.');
      }
    } catch (error) {
      console.error('Error deleting contact:', error);
      setMessage('Error deleting contact submission.');
    }
  };

  const handleDeleteDepartmentContact = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this department contact?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts/departments/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Department contact deleted successfully.');
        setDepartmentContacts((prev) => prev.filter((contact) => contact._id !== id));
      } else {
        setMessage('Failed to delete department contact.');
      }
    } catch (error) {
      console.error('Error deleting department contact:', error);
      setMessage('Error deleting department contact.');
    }
  };

  const handleDepartmentFormChange = (e) => {
    const { name, value } = e.target;
    setDepartmentForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddDepartmentContact = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts/departments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(departmentForm),
      });

      if (response.ok) {
        const savedContact = await response.json();
        setDepartmentContacts((prev) => [savedContact, ...prev]);
        setDepartmentForm({ departmentName: '', phoneNumber: '' });
        setShowAddModal(false);
        setMessage('Department contact added successfully.');
      } else {
        const errorData = await response.json().catch(() => ({}));
        setMessage(errorData.message || 'Failed to add department contact.');
      }
    } catch (error) {
      console.error('Error adding department contact:', error);
      setMessage('Error adding department contact.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Contacts</h2>
              <p className="mt-1 text-sm text-gray-500">Manage contact submissions and department contact details.</p>
            </div>
            <Button
              type="button"
              className="shrink-0 self-start md:self-auto bg-blue-600 hover:bg-blue-700 text-white shadow-sm px-5"
              onClick={() => setShowAddModal(true)}
            >
              Add Department Contact
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-6">Contact Form Submissions</h3>
          
          {message && (
            <div className={`mb-4 p-4 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {message}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-peima-blue"></div>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-12">
              <MailIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No contact submissions yet</h3>
              <p className="text-gray-500">When users submit the contact form, their submissions will appear here.</p>
            </div>
          ) : (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact Information
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Message
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {contacts.map((contact) => (
                      <tr key={contact._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-peima-blue flex items-center justify-center">
                                <User className="h-6 w-6 text-white" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {contact.fullName}
                              </div>
                              <div className="text-sm text-gray-500 flex items-center">
                                <MailIcon className="h-3 w-3 mr-1" />
                                {contact.email}
                              </div>
                              <div className="text-sm text-gray-500 flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {contact.phone}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 font-medium">
                            {contact.subject}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {contact.message}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(contact.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white border-blue-700"
                            onClick={() => handleDeleteContact(contact._id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-10">
            <h3 className="text-xl font-semibold mb-6">Department Contacts</h3>

            {departmentContacts.length === 0 ? (
              <div className="text-center py-12 bg-white shadow rounded-lg">
                <Phone className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No department contacts yet</h3>
                <p className="text-gray-500">Use the Add button to store department name and phone number.</p>
              </div>
            ) : (
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Department Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Phone Number
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {departmentContacts.map((contact) => (
                        <tr key={contact._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {contact.departmentName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contact.phoneNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(contact.createdAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <Button
                              variant="outline"
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 text-white border-blue-700"
                              onClick={() => handleDeleteDepartmentContact(contact._id)}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Add Department Contact</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleAddDepartmentContact}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name
                </label>
                <Input
                  name="departmentName"
                  value={departmentForm.departmentName}
                  onChange={handleDepartmentFormChange}
                  placeholder="Enter department name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <Input
                  name="phoneNumber"
                  value={departmentForm.phoneNumber}
                  onChange={handleDepartmentFormChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
                  {saving ? 'Saving...' : 'Add Contact'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
