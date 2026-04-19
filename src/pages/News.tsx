import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Calendar, Eye, Search, Clock, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface NewsItem {
  _id: string;
  title: string;
  content: string;
  imageUrl: string;
  externalUrl: string;
  views: number;
  publishedAt: string;
  createdAt: string;
}

export default function News() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/news`);
      if (!response.ok) throw new Error('Failed to fetch news');
      const data = await response.json();
      setNewsItems(data);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategory = (index: number) => {
    // Cycle through categories based on index
    const cats = ["Achievement", "Training", "Resources", "Technology", "Partnership", "Event"];
    return cats[index % cats.length];
  };

  const filteredNews = newsItems.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const itemCategory = getCategory(newsItems.indexOf(item));
    const matchesCategory = selectedCategory === "All" || itemCategory === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-2">
              News & Updates
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Stay informed about the latest developments at PEIMA
            </p>
          </motion.div>
        </div>
      </section>

      {/* News Grid */}
      <section className="py-8 bg-secondary/30">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading news...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredNews.map((item, index) => (
                  <motion.article
                    key={item._id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="news-card group"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={item.imageUrl || 'https://via.placeholder.com/400x200?text=No+Image'}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="absolute top-4 left-4 px-3 py-1 bg-primary/90 text-primary-foreground text-xs font-medium rounded-full">
                        {getCategory(index)}
                      </span>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-4 text-muted-foreground text-sm mb-3">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {formatDate(item.createdAt)}
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {calculateReadingTime(item.content)}
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                        {item.content}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-muted-foreground text-sm">
                          <Eye className="h-4 w-4 mr-1" />
                          {item.views || 0} views
                        </div>
                        <a 
                          href={item.externalUrl || '#'} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                            Read More <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>

              {filteredNews.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-muted-foreground text-lg">No news found matching your criteria.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
