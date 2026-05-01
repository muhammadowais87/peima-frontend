import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ChevronDown,
  Search,
  Home,
  Info,
  Briefcase,
  Layers,
  Link2,
  Newspaper,
  Download,
  Phone,
  FileText,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import peimaLogo from "../../assets/peima logo.png";

const iconComponents = {
  Home,
  Briefcase,
  Layers,
  Newspaper,
  Download,
  Phone,
  Info,
  Link2,
  FileText,
};

const defaultNavItems = [
  { itemId: "home", name: "Home", path: "/", icon: "Home", active: true, order: 1 },
  { itemId: "projects", name: "Projects", path: "/projects", icon: "Briefcase", active: true, order: 2 },
  { itemId: "advertisement", name: "Advertisement", path: "/services", icon: "Layers", active: true, order: 3 },
  { itemId: "news", name: "News", path: "/news", icon: "Newspaper", active: true, order: 4 },
  { itemId: "downloads", name: "Downloads", path: "/downloads", icon: "Download", active: true, order: 5 },
  { itemId: "contact", name: "Contact", path: "/contact", icon: "Phone", active: true, order: 6 },
  { itemId: "about", name: "About", path: "/about", icon: "Info", active: true, order: 7 },
  { itemId: "quick-links", name: "Quick Links", path: "/training", icon: "Link2", active: true, order: 8 },
  { itemId: "rti", name: "RTI", path: "/rti", icon: "FileText", active: true, order: 9 },
] as const;

type HeaderNavItem = {
  _id?: string;
  itemId: string;
  name: string;
  path: string;
  icon: keyof typeof iconComponents;
  active?: boolean;
  order?: number;
};

type QuickLink = {
  _id?: string;
  title: string;
  url: string;
  category?: string;
  description?: string;
  addInMenu?: boolean;
};

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string>(peimaLogo);
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [quickLinksOpen, setQuickLinksOpen] = useState(false);
  const [navItems, setNavItems] = useState<HeaderNavItem[]>([...defaultNavItems]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchHeaderNavItems = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/header-nav`);
        if (!response.ok) return;
        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) return;
        const normalized = data
          .filter((item) => iconComponents[item.icon as keyof typeof iconComponents])
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        if (normalized.length > 0) {
          setNavItems(normalized);
        }
      } catch (error) {
        console.error("Error fetching header items:", error);
      }
    };

    fetchHeaderNavItems();
  }, []);

  useEffect(() => {
    const fetchQuickLinks = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/quick-links`);
        if (!response.ok) return;
        const data = await response.json();
        setQuickLinks(Array.isArray(data) ? (data as QuickLink[]) : []);
      } catch (error) {
        console.error("Error fetching quick links:", error);
      }
    };

    fetchQuickLinks();
    const onUpdate = () => fetchQuickLinks();
    window.addEventListener("quickLinksUpdated", onUpdate);
    return () => window.removeEventListener("quickLinksUpdated", onUpdate);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    // Scroll to top when location changes
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location]);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/school-info`);
        if (!response.ok) return;
        const data = await response.json();
        setLogoUrl(data?.logoUrl || peimaLogo);
      } catch (error) {
        console.error("Error fetching logo:", error);
      }
    };

    fetchLogo();
    const onUpdate = () => fetchLogo();
    window.addEventListener("schoolInfoUpdated", onUpdate);
    return () => window.removeEventListener("schoolInfoUpdated", onUpdate);
  }, []);

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const normalizedQuery = query.toLowerCase().trim();

      // Existing API does not expose /search endpoints; fetch lists and filter client-side.
      // Use allSettled so one failed endpoint does not break the whole search experience.
      const [newsResult, projectsResult, downloadsResult] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/news`),
        fetch(`${API_BASE_URL}/api/projects`),
        fetch(`${API_BASE_URL}/api/downloads`),
      ]);

      const readJsonIfOk = async (result) => {
        if (result.status !== 'fulfilled') return [];
        const response = result.value;
        if (!response.ok) return [];
        try {
          return await response.json();
        } catch {
          return [];
        }
      };

      const newsDataRaw = await readJsonIfOk(newsResult);
      const projectsDataRaw = await readJsonIfOk(projectsResult);
      const downloadsDataRaw = await readJsonIfOk(downloadsResult);

      const matchesQuery = (item) => {
        const title = (item?.title || '').toLowerCase();
        const description = (item?.description || '').toLowerCase();
        const excerpt = (item?.excerpt || '').toLowerCase();
        const category = (item?.category || '').toLowerCase();
        return (
          title.includes(normalizedQuery) ||
          description.includes(normalizedQuery) ||
          excerpt.includes(normalizedQuery) ||
          category.includes(normalizedQuery)
        );
      };

      const newsData = newsDataRaw.filter(matchesQuery);
      const projectsData = projectsDataRaw.filter(matchesQuery);
      const downloadsData = downloadsDataRaw.filter(matchesQuery);

      const combinedResults = [
        ...newsData.map(item => ({ ...item, type: 'news', path: `/news/${item._id}` })),
        ...projectsData.map(item => ({ ...item, type: 'project', path: `/projects/${item._id}` })),
        ...downloadsData.map(item => ({ ...item, type: 'download', path: '/downloads' }))
      ];

      setSearchResults(combinedResults.slice(0, 5)); // Limit to 5 results
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    handleSearch(query);
  };

  const handleResultClick = (result) => {
    navigate(result.path);
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <>
      {/* Main Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? "glass shadow-peima-md py-2" : "bg-white py-2"
          }`}
      >
        <div className="w-full px-2 lg:px-4">
          <div className="flex items-center justify-between gap-2 lg:gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <img src={logoUrl} alt="PEIMA Logo" className="h-14 w-auto object-contain rounded-full" />
              <div className="hidden sm:block">
                <h1 className="text-2xl lg:text-3xl font-bold text-primary leading-tight">PEIMA</h1>
                <div className="hidden md:block">
                  <p className="text-xs font-medium text-primary/80 leading-none tracking-wide">Punjab Education Initiative</p>
                  <p className="text-xs font-medium text-primary/80 leading-none tracking-wide">Management Authority</p>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 ml-4">
              {navItems.filter((item) => item.active !== false).map((item) => {
                const Icon = iconComponents[item.icon] || Home;
                return item.itemId === "quick-links" ? (
                  <div
                    key={item.itemId}
                    className="relative group"
                    onMouseEnter={() => setQuickLinksOpen(true)}
                    onMouseLeave={() => setQuickLinksOpen(false)}
                  >
                    <Link
                      to={item.path}
                      className={`flex flex-col items-center gap-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-300 group-hover:text-peima-gold ${location.pathname === item.path
                        ? "text-primary"
                        : "text-foreground"
                        }`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.5} />
                      <span className="text-base font-semibold flex items-center gap-1">
                        {item.name}
                        <ChevronDown className={`h-4 w-4 transition-transform ${quickLinksOpen ? "rotate-180" : "rotate-0"}`} />
                      </span>
                    </Link>

                    <AnimatePresence>
                      {quickLinksOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-64 bg-white rounded-lg shadow-lg border border-border z-50 overflow-hidden"
                        >
                          <div className="px-4 py-3 border-b border-border">
                            <div className="text-sm font-semibold text-foreground">Quick Links</div>
                            <div className="text-xs text-muted-foreground">External websites</div>
                          </div>
                          {quickLinks.filter((l) => l.addInMenu).length === 0 ? (
                            <div className="px-4 py-4 text-sm text-muted-foreground">
                              No links marked for menu.
                            </div>
                          ) : (
                            <div className="p-3 space-y-2">
                              {quickLinks
                                .filter((link) => link.addInMenu)
                                .map((link) => (
                                <a
                                  key={link._id || link.url}
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block"
                                >
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-full justify-start border-border hover:bg-secondary/50"
                                  >
                                    <ExternalLink className="h-4 w-4 mr-2 text-muted-foreground" />
                                    <span className="truncate">{link.title}</span>
                                  </Button>
                                </a>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div key={item.itemId} className="relative group">
                    <Link
                      to={item.path}
                      className={`flex flex-col items-center gap-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-300 group-hover:text-peima-gold ${location.pathname === item.path
                        ? "text-primary"
                        : "text-foreground"
                        }`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.5} />
                      <span className="text-base font-semibold">{item.name}</span>
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(!searchOpen)}
                className="rounded-full"
              >
                <Search className="h-5 w-5" />
              </Button> */}

              <a href="https://peima-sis.punjab.gov.pk/login" target="_blank" rel="noopener noreferrer">
                <Button className="hidden sm:flex bg-gradient-to-r from-peima-gold to-peima-gold-dark text-primary font-semibold hover:shadow-peima-gold transition-all">
                  PEIMA SIS
                </Button>
              </a>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="py-4">
                  <div className="relative max-w-xl mx-auto">
                    <Input
                      placeholder="Search for projects, news, downloads..."
                      value={searchQuery}
                      onChange={handleSearchChange}
                      className="pl-12 pr-4 py-6 rounded-full border-2 border-secondary focus:border-peima-gold input-focus"
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    
                    {/* Search Results */}
                    {searchResults.length > 0 && (
                      <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-border z-50 max-h-96 overflow-y-auto">
                        {searchResults.map((result, index) => (
                          <div
                            key={`${result.type}-${result._id}-${index}`}
                            onClick={() => handleResultClick(result)}
                            className="p-4 hover:bg-secondary cursor-pointer border-b border-border last:border-b-0"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-foreground mb-1">{result.title}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-2">{result.excerpt || result.description}</p>
                                <div className="flex items-center gap-2 mt-2">
                                  <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full capitalize">
                                    {result.type}
                                  </span>
                                  {result.category && (
                                    <span className="text-xs text-muted-foreground">
                                      {result.category}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* No Results */}
                    {searchQuery && !loading && searchResults.length === 0 && (
                      <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-border z-50">
                        <div className="p-4 text-center text-muted-foreground">
                          No results found for "{searchQuery}"
                        </div>
                      </div>
                    )}
                    
                    {/* Loading */}
                    {loading && (
                      <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-border z-50">
                        <div className="p-4 text-center text-muted-foreground">
                          Searching...
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-card border-t border-border overflow-hidden"
            >
              <nav className="container mx-auto px-4 py-4 space-y-2">
                {navItems.filter((item) => item.active !== false).map((item) => {
                  const Icon = iconComponents[item.icon] || Home;
                  return (
                    <Link
                      key={item.itemId}
                      to={item.path}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname === item.path
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:bg-secondary/50"
                        }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
                <a href="https://peima-sis.punjab.gov.pk/login" target="_blank" rel="noopener noreferrer" className="w-full">
                  <Button className="w-full mt-4 bg-gradient-to-r from-peima-gold to-peima-gold-dark text-primary font-semibold">
                    PEIMA SIS
                  </Button>
                </a>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
