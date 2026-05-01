import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Calendar, Filter, Download, ArrowRight, ExternalLink, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useNavigate, useParams } from "react-router-dom";

interface Project {
  _id: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
  fileUrl: string;
  category: string;
  status: string;
  startDate: string;
  createdAt: string;
}

const categories = ["All", "Active", "Ongoing", "Expanding"];

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();

  const selectedCategory = id ? decodeURIComponent(id) : "All";
  const isCategoryPage = selectedCategory !== "All";

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/projects`);
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (project: Project) => {
    try {
      if (!project._id) {
        console.error('No project ID available');
        return;
      }

      const proxyUrl = `${API_BASE_URL}/api/projects/${project._id}/proxy`;
      const link = document.createElement('a');
      link.href = proxyUrl;
      link.download = project.title || 'project';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file. Please try again.');
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || project.category === selectedCategory;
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
            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Our Projects
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Explore our initiatives transforming education across Punjab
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
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 border-2 border-secondary focus:border-primary rounded-full"
              />
            </div>
            {!isCategoryPage && <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => navigate(`/projects/${encodeURIComponent(category)}`)}
                  className={`rounded-full ${selectedCategory === category ? "bg-primary" : ""}`}
                >
                  {category}
                </Button>
              ))}
            </div>}
            {isCategoryPage && (
              <Button variant="outline" onClick={() => navigate("/projects")}>
                Back to page
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading projects...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProjects.map((project, index) => (
                  <motion.article
                    key={project._id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="bg-card rounded-2xl overflow-hidden shadow-peima-sm hover:shadow-peima-lg transition-all duration-500 group cursor-pointer"
                    onClick={() => project.linkUrl && window.open(project.linkUrl, '_blank')}
                  >
                    <div className="relative h-48 overflow-hidden">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
                          <span className="text-white text-4xl">🏢</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute top-4 left-4">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                          project.category === 'Active' ? 'bg-green-500 text-white' :
                          project.category === 'Ongoing' ? 'bg-yellow-500 text-white' :
                          project.category === 'Expanding' ? 'bg-purple-500 text-white' :
                          'bg-green-500 text-white'
                        }`}>
                          {project.category || 'Active'}
                        </span>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {project.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                        {project.description}
                      </p>

                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <span className="text-muted-foreground text-sm">
                          {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : ''}
                        </span>
                        <div className="flex gap-2">
                          {project.fileUrl && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-primary hover:bg-primary/10"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(project);
                              }}
                            >
                              <Download className="mr-1 h-4 w-4" />
                              Download
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-primary hover:bg-primary/10"
                            onClick={(e) => {
                              e.stopPropagation();
                              project.linkUrl && window.open(project.linkUrl, '_blank');
                            }}
                          >
                            Details <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>

              {filteredProjects.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-muted-foreground text-lg">No projects found matching your criteria.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
