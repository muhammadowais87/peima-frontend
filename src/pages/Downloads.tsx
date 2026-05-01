import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Calendar, FileText, Download, Search, Eye, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useSearchParams } from "react-router-dom";

interface Download {
  _id: string;
  title: string;
  description: string;
  fileUrl: string;
  fileType: string;
  fileSize: string;
  category: string;
  downloadCount: number;
  createdAt: string;
}

interface DownloadCategory {
  _id: string;
  title: string;
  imageUrl?: string;
}

export default function Downloads() {
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [categories, setCategories] = useState<DownloadCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryPage, setCategoryPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";

  useEffect(() => {
    fetchDownloads();
    fetchCategories();
  }, []);

  const fetchDownloads = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/downloads`);
      if (response.ok) {
        const data = await response.json();
        setDownloads(data);
      }
    } catch (error) {
      console.error('Error fetching downloads:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/download-categories`);
      if (response.ok) {
        const data = await response.json();
        setCategories(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleDownload = async (download: Download) => {
    try {
      if (!download._id) {
        console.error('No download ID available');
        return;
      }

      // Use backend proxy endpoint to download file
      const proxyUrl = `${API_BASE_URL}/api/downloads/${download._id}/proxy`;
      
      // Create download link using proxy endpoint
      const link = document.createElement('a');
      link.href = proxyUrl;
      link.download = download.title || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Update local download count (without API call since backend updates it)
      setDownloads(prev => prev.map(item => 
        item._id === download._id 
          ? { ...item, downloadCount: (item.downloadCount || 0) + 1 }
          : item
      ));
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file. Please try again.');
    }
  };

  const filteredDownloads = downloads.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoriesPerPage = 3;
  const totalCategoryPages = Math.max(1, Math.ceil(categories.length / categoriesPerPage));
  const visibleCategories = categories.slice(categoryPage * categoriesPerPage, (categoryPage + 1) * categoriesPerPage);

  useEffect(() => {
    if (categoryPage > totalCategoryPages - 1) {
      setCategoryPage(0);
    }
  }, [totalCategoryPages, categoryPage]);

  return (
    <MainLayout>
      {/* Page Header */}
      <section className="page-header !py-8">
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Downloads
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Access important documents, reports, and educational resources
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-background border-b border-border sticky top-[72px] z-30 glass">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search downloads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 border-2 border-secondary focus:border-primary rounded-full"
              />
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-end gap-2 mb-3">
              {selectedCategory && (
                <Button
                  variant="outline"
                  onClick={() => setSearchParams({})}
                  className="mr-auto"
                >
                  Show All
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCategoryPage((prev) => Math.max(0, prev - 1))}
                disabled={categoryPage === 0}
                className="rounded-full"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCategoryPage((prev) => Math.min(totalCategoryPages - 1, prev + 1))}
                disabled={categoryPage >= totalCategoryPages - 1}
                className="rounded-full"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {visibleCategories.map((category) => (
                <button
                  key={category._id}
                  onClick={() => setSearchParams({ category: category.title })}
                  className={`text-left border rounded-xl overflow-hidden transition-all ${
                    selectedCategory === category.title
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="h-28 bg-secondary/50 flex items-center justify-center overflow-hidden">
                    {category.imageUrl ? (
                      <img src={category.imageUrl} alt={category.title} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-primary/60" />
                    )}
                  </div>
                  <div className="px-4 py-3">
                    <p className="font-semibold text-foreground">{category.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Downloads Grid */}
      <section className="section-padding bg-secondary/30 !pt-6 md:!pt-8 !pb-10 md:!pb-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading downloads...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDownloads.map((download, index) => (
                <motion.div
                  key={download._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-card rounded-xl overflow-hidden shadow-peima-sm hover:shadow-peima-lg transition-all duration-500 group"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <FileText className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <span className="inline-block px-2 py-1 bg-secondary text-primary text-xs rounded-full mb-1">
                            {download.category || 'Document'}
                          </span>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="uppercase">{download.fileType || 'PDF'}</span>
                            <span>•</span>
                            <span>{download.fileSize || '1.0 MB'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {download.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                      {download.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <div className="flex items-center text-muted-foreground text-sm">
                        <Calendar className="h-4 w-4 mr-1" />
                        {download.createdAt ? new Date(download.createdAt).toLocaleDateString() : 'Recent'}
                      </div>
                      <div className="flex items-center text-muted-foreground text-sm">
                        <Eye className="h-4 w-4 mr-1" />
                        {download.downloadCount || 0}
                      </div>
                    </div>

                    <Button 
                      onClick={() => handleDownload(download)}
                      className="w-full mt-4 bg-primary hover:bg-primary/90"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {filteredDownloads.length === 0 && !loading && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">No downloads found matching your criteria.</p>
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
