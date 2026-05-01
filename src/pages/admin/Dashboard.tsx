import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect, ChangeEvent } from "react";
import { Link, useLocation, Routes, Route, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, FileText, MessageSquare, BarChart3, Settings,
  Menu, X, Bell, Search, ChevronDown, Home, Info, Folder, Newspaper, Download, Mail, BookOpen, Image as ImageIcon, LogOut, PanelBottom, Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import SchoolInfo from "./SchoolInfo";
import MessagesSlider from "./MessagesSlider";
import Projects from "./Projects";
import News from "./News";
import Downloads from "./Downloads";
import Contacts from "./Contacts";
import Training from "./Training.tsx";
import AdminPassword from "./AdminPassword";
import AddImages from "./AddImages";
import SettingsPage from "./Settings";
import SendEmail from "./SendEmail";
import FooterSettings from "./FooterSettings";
import Advertisement from "./Advertisement";
import RTI from "./RTI";
import HeaderIcons from "./HeaderIcons";
import peimaLogo from "../../assets/peima logo.png";

const sidebarItems = [
  { name: "Dashboard", icon: Home, path: "/admin" },
  { name: "School Information", icon: Info, path: "/admin/school-info" },
  { name: "Messages Slider", icon: MessageSquare, path: "/admin/messages-slider" },
  { name: "Admin Password", icon: Users, path: "/admin/admin-password" },
  { name: "About", icon: ImageIcon, path: "/admin/add-images" },
  { name: "Add Projects", icon: Folder, path: "/admin/projects" },
  { name: "Add News", icon: Newspaper, path: "/admin/news" },
  { name: "Add Downloads", icon: Download, path: "/admin/downloads" },
  { name: "Quick Links", icon: BookOpen, path: "/admin/training" },
  { name: "RTI", icon: FileText, path: "/admin/rti" },
  { name: "Advertisement", icon: FileText, path: "/admin/advertisement" },
  { name: "Contacts", icon: Mail, path: "/admin/contacts" },
  { name: "Legal Pages", icon: PanelBottom, path: "/admin/footer" },
  { name: "Header Icons", icon: LayoutDashboard, path: "/admin/header-icons" },
  { name: "Send Email", icon: Send, path: "/admin/send-email" },
  { name: "Setting", icon: Settings, path: "/admin/setting" },
];


export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [logoutDropdownOpen, setLogoutDropdownOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: 'peima@gmail.com', password: '' });
  const [loginError, setLoginError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const [statsCards, setStatsCards] = useState([
    { title: "Total Schools", value: "0", change: "+12%", color: "bg-gradient-to-r from-peima-gold to-peima-gold-dark" },
    { title: "Students", value: "0", change: "+8.5%", color: "bg-gradient-to-r from-blue-500 to-blue-600" },
    { title: "Teachers", value: "0", change: "+5.2%", color: "bg-gradient-to-r from-green-500 to-green-600" },
    { title: "Districts", value: "0", change: "+2.1%", color: "bg-gradient-to-r from-pink-500 to-pink-600" }
  ]);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setAuthLoading(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('adminToken');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth verify failed:', error);
        localStorage.removeItem('adminToken');
        setIsAuthenticated(false);
      } finally {
        setAuthLoading(false);
      }
    };

    verifyToken();
  }, []);

  useEffect(() => {
    fetchSchoolStats();

    const handleUpdate = () => {
      fetchSchoolStats();
    };

    window.addEventListener('schoolInfoUpdated', handleUpdate);
    return () => window.removeEventListener('schoolInfoUpdated', handleUpdate);
  }, []);

  const fetchSchoolStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/school-info`);
      const data = await response.json();
      
      setStatsCards([
        { title: "Total Schools", value: data.totalSchools?.toLocaleString() || "0", change: "+12%", color: "bg-gradient-to-r from-peima-gold to-peima-gold-dark" },
        { title: "Students", value: data.students?.toLocaleString() || "0", change: "+8.5%", color: "bg-gradient-to-r from-blue-500 to-blue-600" },
        { title: "Teachers", value: data.teachers?.toLocaleString() || "0", change: "+5.2%", color: "bg-gradient-to-r from-green-500 to-green-600" },
        { title: "Districts", value: data.districts?.toLocaleString() || "0", change: "+2.1%", color: "bg-gradient-to-r from-pink-500 to-pink-600" },
      ]);
    } catch (error) {
      console.error('Error fetching school stats:', error);
    }
  };

  const handleLoginInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginForm),
      });

      if (!response.ok) {
        setLoginError('Invalid admin email or password.');
        return;
      }

      const data = await response.json();
      localStorage.setItem('adminToken', data.token);
      setIsAuthenticated(true);
      setAuthLoading(false);
    } catch (error) {
      console.error('Login error:', error);
      setLoginError('Unable to login. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    navigate('/');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-secondary/30 flex items-center justify-center">
        <div className="rounded-xl bg-white p-8 shadow-lg text-center">
          <p className="text-lg font-medium">Checking admin authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-secondary/30 flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-foreground mb-3">Admin Login</h1>
          <p className="text-muted-foreground mb-6">Enter your admin email and password to access the portal.</p>
          {loginError && (
            <div className="mb-4 rounded-xl bg-red-100 px-4 py-3 text-red-700">
              {loginError}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={loginForm.email}
                onChange={handleLoginInputChange}
                className="w-full rounded-2xl border border-border px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="peima@gmail.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginInputChange}
                className="w-full rounded-2xl border border-border px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Enter password"
                required
              />
            </div>
            <Button type="submit" className="w-full bg-primary text-white">
              Sign In
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30 flex">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-primary text-primary-foreground transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-20"} flex-shrink-0`}>
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-peima-gold rounded-full flex items-center justify-center">
              <span className="text-primary font-bold">P</span>
            </div>
            {sidebarOpen && <span className="font-bold text-lg">PEIMA Admin</span>}
          </div>
        </div>
        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center px-4 py-3 hover:bg-white/20 transition-colors ${
                location.pathname === item.path ? 'bg-white/20' : ''
              }`}
            >
              <item.icon className="h-5 w-5" />
              {sidebarOpen && <span>{item.name}</span>}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-card border-b border-border p-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu className="h-5 w-5" />
            </Button>
            
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                className="flex items-center gap-2 focus:outline-none"
                onClick={() => setLogoutDropdownOpen(!logoutDropdownOpen)}
              >
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors p-1">
                  <img src={peimaLogo} alt="PEIMA Logo" className="w-full h-full object-contain" />
                </div>
                <span className="hidden md:block font-medium">PEIMA Admin</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              {logoutDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  <button
                    className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-auto">
          <Routes>
            <Route path="/" element={
              <>
                <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard Overview</h1>
                
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
                  {statsCards.map((stat, i) => (
                    <div key={i} className={`${stat.color} rounded-2xl p-6 text-white`}>
                      <p className="text-white/80 text-sm mb-2">{stat.title}</p>
                      <div className="flex items-end justify-between">
                        <span className="text-3xl font-bold">{stat.value}</span>
                        <span className="text-sm bg-white/20 px-2 py-1 rounded-full">{stat.change}</span>
                      </div>
                    </div>
                  ))}
                </div>

               

               
              </>
            } />
            <Route path="/school-info" element={<SchoolInfo />} />
            <Route path="/messages-slider" element={<MessagesSlider />} />
            <Route path="/admin-password" element={<AdminPassword />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/news" element={<News />} />
            <Route path="/downloads" element={<Downloads />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/footer" element={<FooterSettings />} />
            <Route path="/header-icons" element={<HeaderIcons />} />
            <Route path="/training" element={<Training />} />
            <Route path="/rti" element={<RTI />} />
            <Route path="/advertisement" element={<Advertisement />} />
            <Route path="/add-images" element={<AddImages />} />
            <Route path="/send-email" element={<SendEmail />} />
            <Route path="/setting" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
