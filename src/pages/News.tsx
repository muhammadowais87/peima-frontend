import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Calendar, Eye, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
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
  const [viewIncrementedFor, setViewIncrementedFor] = useState<string | null>(null);
  const { id } = useParams();
  const navigate = useNavigate();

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

  const stripHtml = (value: string) => value?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "";

  const calculateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = stripHtml(content).split(/\s+/).filter(Boolean).length;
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

  const formatTimeAgo = (dateString: string) => {
    const now = Date.now();
    const created = new Date(dateString).getTime();
    const seconds = Math.max(0, Math.floor((now - created) / 1000));

    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
    const years = Math.floor(months / 12);
    return `${years} year${years > 1 ? "s" : ""} ago`;
  };

  const selectedNews = id ? newsItems.find((item) => item._id === id) : null;

  const incrementViews = async (newsId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/news/${newsId}/views`, {
        method: "POST",
      });

      if (!response.ok) return;
      const updated = await response.json();
      setNewsItems((prev) => prev.map((item) => (item._id === newsId ? updated : item)));
      setViewIncrementedFor(newsId);
    } catch (error) {
      console.error("Error incrementing views:", error);
    }
  };

  const handleReadMore = async (newsId: string) => {
    await incrementViews(newsId);
    navigate(`/news/${newsId}`);
  };

  useEffect(() => {
    if (!selectedNews || viewIncrementedFor === selectedNews._id) return;
    incrementViews(selectedNews._id);
  }, [selectedNews, viewIncrementedFor]);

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

      {/* News Content */}
      <section className="py-8 bg-secondary/30">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading news...</p>
            </div>
          ) : (
            <>
              {selectedNews ? (
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="max-w-4xl mx-auto bg-card rounded-2xl shadow-peima-sm overflow-hidden"
                >
                  <img
                    src={selectedNews.imageUrl || "https://via.placeholder.com/1200x500?text=No+Image"}
                    alt={selectedNews.title}
                    className="w-full h-64 md:h-96 object-cover"
                  />
                  <div className="p-6 md:p-8">
                    <div className="flex flex-wrap gap-4 text-muted-foreground text-sm mb-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {formatDate(selectedNews.createdAt)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {formatTimeAgo(selectedNews.createdAt)}
                      </div>
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        {selectedNews.views || 0} views
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {calculateReadingTime(selectedNews.content)}
                      </div>
                    </div>

                    <h2 className="text-3xl font-bold text-foreground mb-4">{selectedNews.title}</h2>
                    <div
                      className="prose max-w-none text-foreground"
                      dangerouslySetInnerHTML={{ __html: selectedNews.content || "" }}
                    />

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Button variant="outline" onClick={() => navigate("/news")}>
                        Back to News
                      </Button>
                      {selectedNews.externalUrl && (
                        <a href={selectedNews.externalUrl} target="_blank" rel="noopener noreferrer">
                          <Button className="bg-primary hover:bg-primary/90">
                            External Link <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {newsItems.map((item, index) => (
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
                          src={item.imageUrl || "https://via.placeholder.com/400x200?text=No+Image"}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      </div>

                      <div className="p-6">
                        <div className="flex items-center gap-4 text-muted-foreground text-sm mb-3">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {formatDate(item.createdAt)}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {formatTimeAgo(item.createdAt)}
                          </div>
                        </div>

                        <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                          {stripHtml(item.content)}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-muted-foreground text-sm">
                            <Eye className="h-4 w-4 mr-1" />
                            {item.views || 0} views
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:bg-primary/10"
                            onClick={() => handleReadMore(item._id)}
                          >
                            Read More <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}

              {!selectedNews && newsItems.length === 0 && (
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
