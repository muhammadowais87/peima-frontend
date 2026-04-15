import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import {
  GraduationCap,
  Users,
  Building2,
  BookOpen,
  Lightbulb,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    icon: GraduationCap,
    title: "School Management",
    description:
      "Comprehensive management of public sector schools with focus on quality education delivery and administrative excellence.",
    color: "from-blue-500 to-blue-600",
    link: "/services#management",
  },
  {
    icon: Users,
    title: "Teacher Training",
    description:
      "Professional development programs for educators to enhance teaching methodologies and student engagement techniques.",
    color: "from-green-500 to-green-600",
    link: "/services#training",
  },
  {
    icon: Building2,
    title: "Infrastructure Development",
    description:
      "Modernization of school facilities including classrooms, libraries, and digital learning environments.",
    color: "from-orange-500 to-orange-600",
    link: "/projects/infrastructure",
  },
  {
    icon: BookOpen,
    title: "Curriculum Support",
    description:
      "Implementation of updated curriculum standards and provision of quality learning materials for students.",
    color: "from-purple-500 to-purple-600",
    link: "/services#curriculum",
  },
  {
    icon: Lightbulb,
    title: "EdTech Integration",
    description:
      "Introduction of digital learning tools and smart classroom technologies to enhance educational outcomes.",
    color: "from-pink-500 to-pink-600",
    link: "/projects/edtech",
  },
  {
    icon: BarChart3,
    title: "Quality Assurance",
    description:
      "Regular monitoring and evaluation of educational standards through comprehensive assessment programs.",
    color: "from-cyan-500 to-cyan-600",
    link: "/services#quality",
  },
];

export function ServicesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  // return (
  //   // <section ref={ref} className="py-16 bg-background relative">
      
       
  //   // </section>
  // );
}
