import { useState, useEffect, ChangeEvent } from "react";
import {
  Menu, X, Bell, Search, LogOut, Save, Eye, EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SchoolInfo() {
  const [schoolData, setSchoolData] = useState({
    totalSchools: '',
    students: '',
    teachers: '',
    districts: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [adminData, setAdminData] = useState({ email: '', password: '' });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchSchoolInfo();
    fetchAdminInfo();
  }, []);

  const fetchSchoolInfo = async () => {
    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/school-info`);
      const data = await response.json();
      setSchoolData({
        totalSchools: data.totalSchools ?? '',
        students: data.students ?? '',
        teachers: data.teachers ?? '',
        districts: data.districts ?? ''
      });
    } catch (error) {
      console.error('Error fetching school info:', error);
    }
  };

  const fetchAdminInfo = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const response = await fetch(`${globalThis.apiBaseUrl}/api/admin/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      setAdminData({ email: data.email || '', password: '' });
    } catch (error) {
      console.error('Error fetching admin info:', error);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSchoolData(prev => ({
      ...prev,
      [name]: value === '' ? '' : parseInt(value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${globalThis.apiBaseUrl}/api/school-info`, {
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

  const handleAdminInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAdminData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setAdminLoading(true);
    setAdminMessage('');

    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setAdminMessage('Admin authentication required.');
        return;
      }

      const response = await fetch(`${globalThis.apiBaseUrl}/api/admin/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: adminData.email,
          password: adminData.password,
        }),
      });

      if (response.ok) {
        setAdminMessage('Admin credentials updated successfully!');
        setAdminData((prev) => ({ ...prev, password: '' }));
      } else {
        setAdminMessage('Error updating admin credentials');
      }
    } catch (error) {
      console.error('Error updating admin credentials:', error);
      setAdminMessage('Error updating admin credentials');
    } finally {
      setAdminLoading(false);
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

        <div className="mt-12 border-t border-gray-200 pt-10">
          <h3 className="text-xl font-semibold mb-4">Update Admin Email & Password</h3>
          {adminMessage && (
            <div className={`mb-4 p-4 rounded ${adminMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {adminMessage}
            </div>
          )}
          <form onSubmit={handleAdminSubmit} className="space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Admin Email</label>
              <Input
                type="email"
                name="email"
                value={adminData.email}
                onChange={handleAdminInputChange}
                className="w-full"
                placeholder="admin@example.com"
                required
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">New Admin Password</label>
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={adminData.password}
                onChange={handleAdminInputChange}
                className="w-full pr-12"
                placeholder="Enter a new admin password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
              <p className="mt-2 text-sm text-muted-foreground">Leave password blank if you only want to update the email.</p>
            </div>

            <Button
              type="submit"
              disabled={adminLoading}
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30"
            >
              {adminLoading ? 'Updating Admin Credentials...' : 'Update Admin Credentials'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
