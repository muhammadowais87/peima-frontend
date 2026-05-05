import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";

type Project = {
  _id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  linkUrl?: string;
  fileUrl?: string;
  category?: string;
  status?: string;
  startDate?: string;
  createdAt?: string;
};

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE_URL}/api/projects/${id}`);
        if (!res.ok) {
          const msg = `Failed to load project (${res.status})`;
          throw new Error(msg);
        }
        const data = await res.json();
        setProject(data);
      } catch (e) {
        console.error("ProjectDetails fetch error:", e);
        setError("Project details could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const handleDownload = () => {
    if (!project?._id) return;
    const proxyUrl = `${API_BASE_URL}/api/projects/${project._id}/proxy`;
    const link = document.createElement("a");
    link.href = proxyUrl;
    link.download = project.title || "project";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <MainLayout>
      <section className="page-header !py-8">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground">
              Project Details
            </h1>
            <Button variant="outline" onClick={() => navigate("/projects")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">Loading project...</p>
            </div>
          ) : error ? (
            <div className="max-w-3xl mx-auto bg-card rounded-2xl p-6 border border-border">
              <div className="text-lg font-semibold text-foreground">{error}</div>
              <div className="mt-4">
                <Button onClick={() => navigate("/projects")}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Projects
                </Button>
              </div>
            </div>
          ) : project ? (
            <div className="max-w-5xl mx-auto bg-card rounded-2xl overflow-hidden shadow-peima-sm border border-border">
              {project.imageUrl ? (
                <div className="relative h-72 md:h-96 overflow-hidden">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}

              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                      {project.title}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
                      {project.category ? <span>{project.category}</span> : null}
                      {project.createdAt ? (
                        <span>• {new Date(project.createdAt).toLocaleDateString()}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {project.linkUrl ? (
                      <Button
                        variant="outline"
                        onClick={() => window.open(project.linkUrl, "_blank")}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open Link
                      </Button>
                    ) : null}
                    {project.fileUrl ? (
                      <Button onClick={handleDownload}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-6 prose max-w-none text-foreground">
                  <p className="whitespace-pre-line">
                    {project.description || "No description provided."}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </MainLayout>
  );
}

