import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { ExternalLink, Globe, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface QuickLink {
  _id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  createdAt: string;
}

export default function Training() {
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuickLinks();
  }, []);

  const fetchQuickLinks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/quick-links`);
      if (response.ok) {
        const data = await response.json();
        setQuickLinks(data);
      }
    } catch (error) {
      console.error("Error fetching quick links:", error);
    } finally {
      setLoading(false);
    }
  };

  const openLink = (url: string) => {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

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
              Quick Links
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Useful external websites and official resources at one place
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-secondary/30 !pt-6 md:!pt-8 !pb-10 md:!pb-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading quick links...</p>
            </div>
          ) : quickLinks.length === 0 ? (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary text-primary mb-4">
                <Link2 className="h-6 w-6" />
              </div>
              <p className="text-muted-foreground text-lg">No quick links available right now.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {quickLinks.map((link, index) => (
                <motion.div
                  key={link._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-card rounded-2xl border border-border p-6 shadow-peima-sm hover:shadow-peima-lg transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                      <Globe className="h-3.5 w-3.5" />
                      {link.category || "General"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {link.createdAt ? new Date(link.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {link.title}
                  </h3>

                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {link.description || "Open this link for more details and official information."}
                  </p>

                  <p className="text-sm text-muted-foreground/80 mb-5 truncate">{link.url}</p>

                  <Button
                    onClick={() => openLink(link.url)}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    Open Link
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
