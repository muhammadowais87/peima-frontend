import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Check, Target, Eye, Award, Users, Building, GraduationCap } from "lucide-react";
import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

export default function About() {
  const [schoolInfo, setSchoolInfo] = useState({
    totalSchools: "0",
    students: "0",
    teachers: "0",
    districts: "0"
  });
  const [images, setImages] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [aboutContent, setAboutContent] = useState({
    aboutImageUrl: "/peimapic.png",
    aboutYearsOfExcellence: "10+",
    aboutYearsIconUrl: "",
    aboutVisionTitle: "Our Vision",
    aboutVisionDescription:
      "To become a premier institution for quality public education in Pakistan, setting benchmarks for educational excellence, innovation, and inclusive growth.",
    aboutMissionTitle: "Our Mission",
    aboutMissionDescription:
      "To promote free, quality education in public sector schools through financial and technical assistance, implementing reformatory and dynamic initiatives.",
    aboutObjectives: [] as string[],
  });

  useEffect(() => {
    fetchSchoolInfo();
    fetchImages();
  }, []);

  const fetchSchoolInfo = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/school-info`);
      if (response.ok) {
        const data = await response.json();
        setSchoolInfo({
          totalSchools: data.totalSchools?.toLocaleString() || "0",
          students: data.students?.toLocaleString() || "0",
          teachers: data.teachers?.toLocaleString() || "0",
          districts: data.districts?.toLocaleString() || "0"
        });
        setAboutContent((prev) => ({
          ...prev,
          aboutImageUrl: data.aboutImageUrl || prev.aboutImageUrl,
          aboutYearsOfExcellence: data.aboutYearsOfExcellence || prev.aboutYearsOfExcellence,
          aboutYearsIconUrl: data.aboutYearsIconUrl || prev.aboutYearsIconUrl,
          aboutVisionTitle: data.aboutVisionTitle || prev.aboutVisionTitle,
          aboutVisionDescription: data.aboutVisionDescription || prev.aboutVisionDescription,
          aboutMissionTitle: data.aboutMissionTitle || prev.aboutMissionTitle,
          aboutMissionDescription: data.aboutMissionDescription || prev.aboutMissionDescription,
          aboutObjectives: Array.isArray(data.aboutObjectives) ? data.aboutObjectives : prev.aboutObjectives,
        }));
      }
    } catch (error) {
      console.error('Error fetching school info:', error);
    }
  };

  const fetchImages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/images`);
      if (response.ok) {
        const data = await response.json();
        setImages(data);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };

  const teamMembers = images.length === 0 ? [
    { name: "Chairman PEIMA", designation: "Leadership", icon: Award },
    { name: "Managing Director", designation: "Operations", icon: Users },
    { name: "Director Academics", designation: "Education", icon: GraduationCap },
    { name: "Director Admin", designation: "Administration", icon: Building },
  ] : images;

  const itemsPerSlide = 4;
  const totalSlides = Math.ceil(teamMembers.length / itemsPerSlide);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const getVisibleMembers = () => {
    const start = currentSlide * itemsPerSlide;
    const end = start + itemsPerSlide;
    return teamMembers.slice(start, end);
  };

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
              About PEIMA
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Learn about our mission to transform education in Punjab through innovative initiatives
            </p>
          </motion.div>
        </div>
      </section>

      {/* Introduction */}
      <section className="section-padding bg-background !pt-8 md:!pt-10 !pb-8 md:!pb-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-4 py-1 bg-secondary text-primary rounded-full text-sm font-medium mb-4">
                Introduction
              </span>
              <h2 className="section-title text-foreground mb-6">
                Punjab Education Initiatives Management Authority
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                PEIMA was established by the Government of Punjab to manage and reform the public 
                education sector through innovative programs and partnerships. We work closely with 
                schools, teachers, and communities to ensure every child in Punjab has access to 
                quality education.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our organization oversees multiple programs including the Punjab School Support 
                Program (PSSP), which manages over 1,200 low-performing schools to enhance educational 
                outcomes through improved management and resources.
              </p>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: "2012", label: "Established" },
                  { value: schoolInfo.totalSchools || "1247+", label: "Schools" },
                  { value: schoolInfo.districts || "36", label: "Districts" },
                  { value: schoolInfo.students || "450K+", label: "Students" },
                  { value: schoolInfo.teachers || "12K+", label: "Teachers" },
                ].map((stat, i) => (
                  <div key={i} className="bg-secondary rounded-xl px-6 py-4 text-center">
                    <div className="text-2xl font-bold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <img
                src={aboutContent.aboutImageUrl}
                alt="PEIMA Building"
                className="rounded-2xl shadow-peima-lg w-full h-[450px] object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-peima-gold px-6 py-4 rounded-xl flex items-center gap-3">
                {aboutContent.aboutYearsIconUrl ? (
                  <img
                    src={aboutContent.aboutYearsIconUrl}
                    alt="Years of excellence icon"
                    className="h-10 w-10 object-contain"
                  />
                ) : (
                  <Award className="h-10 w-10 text-primary" />
                )}
                <div>
                  <div className="text-2xl font-bold text-primary">{aboutContent.aboutYearsOfExcellence}</div>
                  <div className="text-xs font-medium text-primary/80">Years of Excellence</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section id="vision" className="section-padding bg-secondary/30 !pt-8 md:!pt-10 !pb-4 md:!pb-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-card p-8 rounded-2xl shadow-peima-sm"
            >
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-6">
                <Eye className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4">{aboutContent.aboutVisionTitle}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {aboutContent.aboutVisionDescription}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-card p-8 rounded-2xl shadow-peima-sm"
            >
              <div className="w-16 h-16 bg-peima-gold rounded-2xl flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4">{aboutContent.aboutMissionTitle}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {aboutContent.aboutMissionDescription}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section id="objectives" className="section-padding bg-background !pt-4 md:!pt-6 !pb-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-1 bg-secondary text-primary rounded-full text-sm font-medium mb-4">
              What We Aim For
            </span>
            <h2 className="section-title text-foreground mb-4">Our Objectives</h2>
            <p className="section-subtitle">
              Clear goals driving our mission to transform education in Punjab
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {(aboutContent.aboutObjectives.length
              ? aboutContent.aboutObjectives
              : [
                  "Design, implement and manage reformatory initiatives in the education sector",
                  "Provide financial and technical assistance to public sector schools",
                  "Enhance the quality of education through innovative programs",
                  "Develop professional capacity of teachers and school management",
                ]).map((objective, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex items-start gap-4 p-4 bg-card rounded-xl shadow-peima-sm hover:shadow-peima-md transition-shadow"
              >
                <div className="w-8 h-8 bg-peima-green-light rounded-full flex items-center justify-center shrink-0">
                  <Check className="h-5 w-5 text-peima-green" />
                </div>
                <p className="text-foreground">{objective}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section id="organogram" className="section-padding bg-primary !pt-8 md:!pt-10 !pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="inline-block px-4 py-1 bg-peima-gold/20 text-peima-gold rounded-full text-sm font-medium mb-4">
              Leadership
            </span>
            <h2 className="section-title text-primary-foreground mb-4">Our Team</h2>
            <p className="section-subtitle text-primary-foreground/70">
              Dedicated professionals leading the education reform movement
            </p>
          </motion.div>

          <div className="space-y-12">
            {/* Individual rows for first 3 members - centered */}
            {teamMembers.slice(0, 3).map((member, index) => (
              <motion.div
                key={images.length === 0 ? index : member._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="flex justify-center"
              >
                <div className="w-80 bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center group hover:bg-white/20 transition-colors">
                  {images.length === 0 ? (
                    <div className="w-32 h-32 bg-peima-gold rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                      <member.icon className="h-12 w-12 text-primary" />
                    </div>
                  ) : (
                    <div className="w-32 h-32 rounded-full overflow-hidden mx-auto mb-6 group-hover:scale-110 transition-transform">
                      <img
                        src={member.imageUrl}
                        alt={member.name || "Team Member"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-primary-foreground mb-2">{member.name || "Team Member"}</h3>
                  <p className="text-primary-foreground/70 text-sm">{images.length === 0 ? member.designation : (member.designation || "Team Member")}</p>
                </div>
              </motion.div>
            ))}

            {/* Bottom Grid - Remaining members */}
            {teamMembers.length > 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {teamMembers.slice(3).map((member, index) => (
                  <motion.div
                    key={images.length === 0 ? index : member._id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center group hover:bg-white/20 transition-colors"
                  >
                    {images.length === 0 ? (
                      <div className="w-20 h-20 bg-peima-gold rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <member.icon className="h-10 w-10 text-primary" />
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <img
                          src={member.imageUrl}
                          alt={member.name || "Team Member"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <h3 className="text-lg font-bold text-primary-foreground mb-1">{member.name || "Team Member"}</h3>
                    <p className="text-primary-foreground/70 text-sm">{images.length === 0 ? member.designation : (member.designation || "Team Member")}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
