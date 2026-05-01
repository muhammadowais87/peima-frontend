import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import {
  Calendar,
  Download,
  Search,
  ExternalLink,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link, useNavigate, useParams } from "react-router-dom";

interface Category {
  _id: string;
  title: string;
  imageUrl: string;
}

interface Advertisement {
  _id: string;
  title: string;
  description: string;
  fileUrl: string;
  categoryId?: string;
  category: string;
  openingDate: string;
  closingDate: string;
  status: string;
  createdAt: string;
}

const CATEGORIES_PER_PAGE = 3;

export default function Advertisement() {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryPage, setCategoryPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();

  const selectedCategory = id ? decodeURIComponent(id) : "";
  const isCategoryPage = Boolean(selectedCategory);

  useEffect(() => {
    fetchCategories();
    fetchAdvertisements();
  }, []);

  useEffect(() => {
    setCategoryPage(0);
  }, [categories]);

  const fetchAdvertisements = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/advertisements`);
      if (response.ok) {
        const data = await response.json();
        setAdvertisements(data);
      }
    } catch (error) {
      console.error('Error fetching advertisements:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleDownload = async (advertisement: Advertisement, isDownload: boolean = true) => {
    try {
      if (!advertisement._id) {
        console.error('No advertisement ID available');
        return;
      }

      const proxyUrl = `${API_BASE_URL}/api/advertisements/${advertisement._id}/proxy`;

      if (isDownload) {
        const link = document.createElement('a');
        link.href = proxyUrl;
        link.download = advertisement.title || 'advertisement';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        window.open(proxyUrl, '_blank');
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to access file. Please try again.');
    }
  };

  const filteredAdvertisements = advertisements.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = !selectedCategory ||
      item.categoryId === selectedCategory ||
      item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-700';
      case 'Expired':
        return 'bg-red-100 text-red-700';
      case 'Upcoming':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const isExpired = (closingDate: string) => {
    return new Date(closingDate) < new Date();
  };

  const pageCount = Math.ceil(categories.length / CATEGORIES_PER_PAGE);
  const visibleCategories = categories.slice(categoryPage * CATEGORIES_PER_PAGE, (categoryPage + 1) * CATEGORIES_PER_PAGE);
  const selectedCategoryLabel = !selectedCategory
    ? 'All Advertisements'
    : categories.find((cat) => cat._id === selectedCategory)?.title || 'Selected Category';

  return (
    <MainLayout>
      <section className="page-header !py-8">
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Advertisements
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Latest job opportunities, tenders, and official announcements
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-8 bg-background border-b border-border sticky top-[72px] z-30 glass">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search advertisements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 border-2 border-secondary focus:border-primary rounded-full"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {selectedCategoryLabel}
            </div>
            {isCategoryPage && (
              <Button variant="outline" onClick={() => navigate("/services")}>
                Back to page
              </Button>
            )}
          </div>
        </div>
      </section>

      {!isCategoryPage && <section className="py-10 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>

              <p className="text-muted-foreground">Click a category block to filter advertisement listings.</p>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
              No advertisement categories are available yet. Please check back later.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {visibleCategories.map((category) => {
                  const isActive = category._id === selectedCategory;
                  return (
                    <button
                      key={category._id}
                      onClick={() => navigate(`/services/${encodeURIComponent(category._id)}`)}
                      className={`group overflow-hidden rounded-3xl border ${isActive ? 'border-primary bg-primary/10 shadow-lg' : 'border-transparent bg-card shadow-sm'} transition hover:-translate-y-1`}
                    >
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={category.imageUrl}
                          alt={category.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5 text-left">
                        <p className="text-sm text-muted-foreground uppercase tracking-[0.2em] mb-2">
                          Category
                        </p>
                        <h3 className="text-xl font-semibold text-foreground mb-3">{category.title}</h3>
                        <div className="inline-flex items-center gap-2 text-primary font-medium">
                          View {category.title}
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {pageCount > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setCategoryPage((prev) => Math.max(prev - 1, 0))}
                    disabled={categoryPage === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {categoryPage + 1} of {pageCount}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setCategoryPage((prev) => Math.min(prev + 1, pageCount - 1))}
                    disabled={categoryPage >= pageCount - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>}

      <section className="section-padding bg-secondary/30 !pt-6 md:!pt-8">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading advertisements...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAdvertisements.map((advertisement, index) => (
                <motion.div
                  key={advertisement._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-card rounded-xl overflow-hidden shadow-peima-sm hover:shadow-peima-lg transition-all duration-500 group"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(isExpired(advertisement.closingDate) ? 'Expired' : advertisement.status || 'Active')}`}>
                          {isExpired(advertisement.closingDate) ? 'Expired' : advertisement.status || 'Active'}
                        </span>
                        <span className="px-2 py-1 bg-secondary text-primary text-xs rounded-full">
                          {advertisement.category || 'General'}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {advertisement.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                      {advertisement.description}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-muted-foreground text-sm">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>Opening: {advertisement.openingDate ? new Date(advertisement.openingDate).toLocaleDateString() : 'N/A'}</span>
                      </div>
                      <div className="flex items-center text-muted-foreground text-sm">
                        <Clock className="h-4 w-4 mr-2" />
                        <span>Closing: {advertisement.closingDate ? new Date(advertisement.closingDate).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleDownload(advertisement, true)}
                        className="flex-1 bg-primary hover:bg-primary/90"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDownload(advertisement, false)}
                        className="px-3"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {filteredAdvertisements.length === 0 && !loading && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">No advertisements found matching your criteria.</p>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Transform Your School?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 max-w-xl mx-auto">
              Contact us to learn how PEIMA can support your educational institution
            </p>
            <Link to="/contact">
              <Button className="btn-hero">
                Get In Touch
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
}
