import { MainLayout } from "@/components/layout/MainLayout";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface RTIData {
  _id: string;
  title: string;
  content: string;
  description: string;
  icon: string;
}

interface RTIFeature {
  _id: string;
  name: string;
  url: string;
  description: string;
  iconUrl?: string;
  order?: number;
}

export default function RTI() {
  const [rtiData, setRtiData] = useState<RTIData | null>(null);
  const [rtiFeatures, setRtiFeatures] = useState<RTIFeature[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRTI();
  }, []);

  const fetchRTI = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/rti/main/entry`);
      if (response.ok) {
        const data = await response.json();
        setRtiData(data);
      } else {
        // Set default content if not found
        setRtiData({
          _id: "",
          title: "Right to Information (RTI)",
          content:
            "The Right to Information is fundamental to ensure transparency and accountability in government institutions. PEIMA is committed to providing information as per the RTI Act.",
          description:
            "Information about PEIMA's transparency and accountability initiatives",
          icon: "FileText",
        });
      }
    } catch (error) {
      console.error("Error fetching RTI content:", error);
      setRtiData({
        _id: "",
        title: "Right to Information (RTI)",
        content:
          "The Right to Information is fundamental to ensure transparency and accountability in government institutions. PEIMA is committed to providing information as per the RTI Act.",
        description:
          "Information about PEIMA's transparency and accountability initiatives",
        icon: "FileText",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/rti-features`);
        if (!response.ok) return;
        const data = await response.json();
        setRtiFeatures(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Error fetching RTI features:", e);
      }
    };

    fetchFeatures();
    window.addEventListener("rtiFeaturesUpdated", fetchFeatures);
    return () => window.removeEventListener("rtiFeaturesUpdated", fetchFeatures);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    if (!rtiData) return;

    const element = document.createElement("a");
    const file = new Blob(
      [
        `${rtiData.title}\n\n${rtiData.description}\n\n${rtiData.content}`,
      ],
      { type: "text/plain" }
    );
    element.href = URL.createObjectURL(file);
    element.download = `RTI-PEIMA-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-peima-gold to-peima-gold-dark p-4 rounded-full">
                <FileText className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              {rtiData?.title || "Loading..."}
            </h1>
            {rtiData?.description && (
              <p className="text-lg text-muted-foreground">
                {rtiData.description}
              </p>
            )}
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-8 md:p-12 mb-8 border border-gray-100"
          >
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  Loading RTI information...
                </p>
              </div>
            ) : rtiData ? (
              <div className="prose prose-lg max-w-none">
                {rtiData.content && rtiData.content.includes("<") ? (
                  <div
                    className="text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: rtiData.content }}
                  />
                ) : (
                  rtiData.content.split("\n\n").map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-gray-700 mb-6 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: paragraph }}
                    />
                  ))
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  RTI information not available
                </p>
              </div>
            )}
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap gap-4 justify-center print:hidden"
          >
            <Button
              onClick={handlePrint}
              className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
            >
              {/* Using a simple print text instead of icon */}
              Print
            </Button>
            <Button
              onClick={handleDownload}
              className="bg-peima-gold hover:bg-peima-gold-dark text-primary flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
            {/* <a
              href="https://rti.punjab.gov.pk"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button className="bg-secondary hover:bg-secondary/90 text-foreground flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />
                Official RTI Portal
              </Button>
            </a> */}
          </motion.div>

          {/* Additional Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-12 grid md:grid-cols-3 gap-6"
          >
            {(
              rtiFeatures.length
                ? rtiFeatures
                : [
                    {
                      _id: "fallback-transparency",
                      name: "Transparency",
                      url: "",
                      description:
                        "PEIMA believes in transparent government operations and public accountability",
                      iconUrl: "",
                    },
                    {
                      _id: "fallback-access",
                      name: "Access",
                      url: "",
                      description:
                        "Easy access to public information under the RTI Act regulations",
                      iconUrl: "",
                    },
                    {
                      _id: "fallback-share",
                      name: "Share",
                      url: "",
                      description:
                        "Download and share information with ease",
                      iconUrl: "",
                    },
                  ]
            )
              .slice(0, 3)
              .map((f, index) => {
                const circleStyles = [
                  "bg-blue-50",
                  "bg-green-50",
                  "bg-purple-50",
                ];
                const circleIconStyles = [
                  "text-blue-600",
                  "text-green-600",
                  "text-purple-600",
                ];

                const nameLower = (f.name || "").toLowerCase();
                const iconNode = f.iconUrl ? (
                  <img
                    src={f.iconUrl}
                    alt={f.name}
                    className="h-6 w-6 object-contain"
                  />
                ) : nameLower.includes("transparency") || nameLower === "transparency" ? (
                  <FileText className={`h-6 w-6 ${circleIconStyles[index] || circleIconStyles[0]}`} />
                ) : nameLower.includes("access") || nameLower === "access" ? (
                  <ExternalLink className={`h-6 w-6 ${circleIconStyles[index] || circleIconStyles[0]}`} />
                ) : (
                  <Download className={`h-6 w-6 ${circleIconStyles[index] || circleIconStyles[0]}`} />
                );

                const cardInner = (
                  <div className="bg-white rounded-lg p-6 border border-gray-100 text-center hover:shadow-lg transition-shadow h-full">
                    <div
                      className={`${circleStyles[index] || circleStyles[0]} w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4`}
                    >
                      {iconNode}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {f.name || "RTI"}
                    </h3>
                    <p className="text-sm text-gray-600">{f.description}</p>
                  </div>
                );

                return f.url ? (
                  <a
                    key={f._id || `${f.name}-${index}`}
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {cardInner}
                  </a>
                ) : (
                  <div
                    key={f._id || `${f.name}-${index}`}
                  >
                    {cardInner}
                  </div>
                );
              })}
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}
