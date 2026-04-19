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

export default function RTI() {
  const [rtiData, setRtiData] = useState<RTIData | null>(null);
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
                {/* Format the content as paragraphs */}
                {rtiData.content.split("\n\n").map((paragraph, index) => (
                  <p key={index} className="text-gray-700 mb-6 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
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
            <div className="bg-white rounded-lg p-6 border border-gray-100 text-center hover:shadow-lg transition-shadow">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Transparency</h3>
              <p className="text-sm text-gray-600">
                PEIMA believes in transparent government operations and public
                accountability
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-100 text-center hover:shadow-lg transition-shadow">
              <div className="bg-green-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <ExternalLink className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Access</h3>
              <p className="text-sm text-gray-600">
                Easy access to public information under the RTI Act regulations
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-100 text-center hover:shadow-lg transition-shadow">
              <div className="bg-purple-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Download className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Share</h3>
              <p className="text-sm text-gray-600">
                Download and share information with ease
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}
