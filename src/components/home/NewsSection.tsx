import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Calendar, ArrowRight, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import studentsLearning from "@/assets/students-learning.jpg";
import trainingWorkshop from "@/assets/training-workshop.jpg";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

export function NewsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [news, setNews] = useState([]);
  const [advertisements, setAdvertisements] = useState([]);

  const stripHtml = (value: string) =>
    value?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "";

  useEffect(() => {
    fetchNews();
    fetchAdvertisements();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/news`);
      if (response.ok) {
        const data = await response.json();
        setNews(data.slice(0, 3)); // Show only 3 news items
      }
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  const fetchAdvertisements = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/advertisements`);
      if (response.ok) {
        const data = await response.json();
        setAdvertisements(data.slice(0, 5)); // Show only 3 advertisements
      }
    } catch (error) {
      console.error('Error fetching advertisements:', error);
    }
  };

  return (
    <section ref={ref} className="!py-8 bg-secondary/20 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <span className="inline-block px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-3">
            Stay Updated
          </span>
          <h2 className="section-title text-foreground mb-3">News & Advertisements</h2>
          <p className="section-subtitle">
            Latest updates, events, and important announcements from PEIMA
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main News */}
          <div className="lg:col-span-2 space-y-6">
            {news.map((item, index) => (
              <motion.article
                key={item._id || index}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="news-card flex flex-col md:flex-row overflow-hidden group"
              >
                <div className="md:w-1/3 overflow-hidden">
                  <img
                    src={item.imageUrl || studentsLearning}
                    alt={item.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
                <div className="p-6 md:w-2/3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-4 mb-3">
                      {item.category ? (
                        <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                          {item.category}
                        </span>
                      ) : null}
                      <div className="flex items-center text-muted-foreground text-sm">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(item.createdAt || item.date).toLocaleDateString()}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground text-sm line-clamp-2">
                      {item.excerpt || stripHtml(item.content || item.description || "")}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center text-muted-foreground text-sm">
                      <Eye className="h-4 w-4 mr-1" />
                      {item.views || 0} views
                    </div>
                    <Link
                      to={`/news/${item._id || item.id}`}
                      className="flex items-center text-primary font-medium text-sm hover:gap-2 gap-1 transition-all"
                    >
                      Read More
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
            {/* View All News Button */}
            <div className="text-center mt-8">
              <Link to="/news">
                <Button variant="outline" className="px-8">
                  View All News
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Announcements Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-card rounded-2xl p-6 shadow-peima-sm h-fit"
          >
            <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-peima-gold rounded-full"></span>
              Latest Advertisements
            </h3>
            <div className="space-y-4">
              {advertisements.map((item, index) => (
                <Link
                  key={item._id || index}
                  to="/services"
                  className="block p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors group"
                >
                  <div className="flex items-start gap-2">
                    {item.isNew && (
                      <span className="shrink-0 px-2 py-0.5 bg-destructive text-destructive-foreground text-xs font-bold rounded animate-pulse">
                        NEW
                      </span>
                    )}
                    <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h4>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(item.createdAt || item.date).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
            <Link to="/services">
              <Button variant="outline" className="w-full mt-6">
                View All Advertisements
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
