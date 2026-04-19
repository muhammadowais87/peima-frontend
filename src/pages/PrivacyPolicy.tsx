import { MainLayout } from "@/components/layout/MainLayout";
import { useMemo } from "react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Eye, Lock, Shield, UserCheck } from "lucide-react";
import { DEFAULT_PRIVACY_POLICY_CONTENT } from "@/lib/legalDefaults";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets: string[];
}

const parseLegalContent = (rawContent: string, fallbackTitle: string) => {
  const normalized = rawContent.replace(/\r/g, "");
  const lines = normalized.split("\n");

  while (lines.length > 0 && !lines[0].trim()) {
    lines.shift();
  }

  const firstLine = lines[0]?.trim();
  const title = firstLine || fallbackTitle;

  if (lines.length > 0) {
    lines.shift();
  }

  const body = lines.join("\n").trim();
  const blocks = body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  const intro = blocks[0] || "";
  const sectionBlocks = blocks.slice(1);

  const sections: LegalSection[] = sectionBlocks.map((block) => {
    const sectionLines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const heading = sectionLines[0] || "Section";
    const contentLines = sectionLines.slice(1);

    const bullets: string[] = [];
    const paragraphs: string[] = [];

    let paragraphBuffer: string[] = [];

    contentLines.forEach((line) => {
      if (line.startsWith("- ")) {
        if (paragraphBuffer.length > 0) {
          paragraphs.push(paragraphBuffer.join(" "));
          paragraphBuffer = [];
        }
        bullets.push(line.replace(/^-\s*/, ""));
      } else {
        paragraphBuffer.push(line);
      }
    });

    if (paragraphBuffer.length > 0) {
      paragraphs.push(paragraphBuffer.join(" "));
    }

    return { heading, paragraphs, bullets };
  });

  return { title, intro, sections };
};

export default function PrivacyPolicy() {
  const [content, setContent] = useState(DEFAULT_PRIVACY_POLICY_CONTENT);

  const { title, intro, sections } = useMemo(
    () => parseLegalContent(content, "Privacy Policy"),
    [content]
  );

  const sectionIcons = [Eye, Lock, UserCheck, AlertCircle, Shield];

  useEffect(() => {
    fetchPrivacyPolicy();
  }, []);

  const fetchPrivacyPolicy = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`);
      if (response.ok) {
        const data = await response.json();
        if (data?.privacyPolicyContent) {
          setContent(data.privacyPolicyContent);
        }
      }
    } catch (error) {
      console.error("Error fetching privacy policy content:", error);
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-background py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">{title}</h1>
            <p className="text-muted-foreground text-lg">
              {intro || "Your privacy is important to us. This policy explains how we collect, use, and protect your information."}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </motion.div>

          <div className="space-y-8">
            {sections.map((section, index) => {
              const Icon = sectionIcons[index % sectionIcons.length];

              return (
                <motion.section
                  key={`${section.heading}-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 + index * 0.08 }}
                  className="bg-card rounded-xl p-8 shadow-lg"
                >
                  <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-3">
                    <Icon className="h-6 w-6 text-primary" />
                    {section.heading}
                  </h2>

                  <div className="space-y-4 text-muted-foreground">
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={`${section.heading}-p-${paragraphIndex}`}>{paragraph}</p>
                    ))}

                    {section.bullets.length > 0 && (
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        {section.bullets.map((bullet, bulletIndex) => (
                          <li key={`${section.heading}-b-${bulletIndex}`}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.section>
              );
            })}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
