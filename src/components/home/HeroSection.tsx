import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Play, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const FALLBACK_HERO_TEXT =
  "Promoting free quality education in public sector schools through\nfinancial and technical assistance, implementing reformatory and\ndynamic initiatives for a brighter future.";

const fallbackHeroSlides = [
  {
    url: "/pic1.png",
    description: FALLBACK_HERO_TEXT,
    visitSiteUrl: "/about",
    watchDemoUrl: "https://www.youtube.com/embed/Duk59ywlbNQ",
    watchDemoTitle: "PEIMA Introduction Video",
  },
  {
    url: "/pic2.png",
    description: FALLBACK_HERO_TEXT,
    visitSiteUrl: "/about",
    watchDemoUrl: "https://www.youtube.com/embed/Duk59ywlbNQ",
    watchDemoTitle: "PEIMA Introduction Video",
  },
  {
    url: "/pic3.png",
    description: FALLBACK_HERO_TEXT,
    visitSiteUrl: "/about",
    watchDemoUrl: "https://www.youtube.com/embed/Duk59ywlbNQ",
    watchDemoTitle: "PEIMA Introduction Video",
  },
];

type HeroSlide = {
  url: string;
  description: string;
  visitSiteUrl: string;
  watchDemoUrl: string;
  watchDemoTitle: string;
};

type HeroBackgroundImage = Partial<HeroSlide>;

export function HeroSection() {
  const [currentImage, setCurrentImage] = useState(0);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(fallbackHeroSlides as HeroSlide[]);
  const [stats, setStats] = useState([
    { value: "4276", label: "Schools Managed" },
    { value: "590820", label: "Students Enrolled" },
    { value: "21095", label: "Teachers Trained" },
    { value: "41", label: "Districts Covered" },
  ]);

  useEffect(() => {
    if (!heroSlides.length) return;
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    if (!heroSlides.length) {
      setCurrentImage(0);
      return;
    }
    setCurrentImage((prev) => prev % heroSlides.length);
  }, [heroSlides]);

  const fetchHeroStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/school-info`);
      if (!res.ok) throw new Error('Failed to fetch school info');
      const data = await res.json();
      const fetchedHeroSlides = Array.isArray(data?.heroBackgroundImages)
        ? data.heroBackgroundImages
            .map((img: HeroBackgroundImage) => ({
              url: img?.url as string,
              description: img?.description || FALLBACK_HERO_TEXT,
              visitSiteUrl: img?.visitSiteUrl || "/about",
              watchDemoUrl:
                img?.watchDemoUrl ||
                "https://www.youtube.com/embed/Duk59ywlbNQ",
              watchDemoTitle:
                img?.watchDemoTitle || "PEIMA Introduction Video",
            }))
            .filter((s) => Boolean((s as HeroSlide).url))
        : [];
      setHeroSlides(fetchedHeroSlides.length ? fetchedHeroSlides : fallbackHeroSlides);
      const labels = data?.statLabels || {};
      setStats([
        { value: `${Number(data.totalSchools ?? 4276).toLocaleString()}`, label: labels.schools || 'Schools Managed' },
        { value: `${Number(data.students ?? 590820).toLocaleString()}+`, label: labels.students || 'Students Enrolled' },
        { value: `${Number(data.teachers ?? 21095).toLocaleString()}+`, label: labels.teachers || 'Teachers Trained' },
        { value: `${Number(data.districts ?? 41).toLocaleString()}`, label: labels.districts || 'Districts Covered' },
      ]);
    } catch (err) {
      console.error('Hero stats fetch error:', err);
    }
  };

  useEffect(() => {
    fetchHeroStats();

    const onUpdate = () => fetchHeroStats();
    window.addEventListener('schoolInfoUpdated', onUpdate);
    return () => window.removeEventListener('schoolInfoUpdated', onUpdate);
  }, []);

  const nextSlide = () => {
    if (!heroSlides.length) return;
    setCurrentImage((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    if (!heroSlides.length) return;
    setCurrentImage((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden group">
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="popLayout">
          {heroSlides.length > 0 && (
            <motion.img
              key={currentImage}
              src={heroSlides[currentImage]?.url}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              alt="PEIMA Education"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
        </AnimatePresence>
        {/* Lighter overlay to ensure images are visible */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-3 rounded-none transition-colors hidden group-hover:block"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-3 rounded-none transition-colors hidden group-hover:block"
        aria-label="Next Slide"
      >
        <ChevronRight className="h-8 w-8" />
      </button>

      {/* Animated Patterns */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-72 h-72 bg-peima-gold/10 rounded-full blur-3xl float-animation" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-peima-sky/10 rounded-full blur-3xl float-animation" style={{ animationDelay: "2s" }} />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">
        <div className="max-w-4xl">
          

          <motion.p
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-primary-foreground/90 font-medium mb-8 max-w-2xl mx-auto drop-shadow-md whitespace-pre-line"
          >
            {heroSlides[currentImage]?.description || FALLBACK_HERO_TEXT}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="flex flex-wrap gap-4 justify-center"
          >
            {heroSlides[currentImage]?.visitSiteUrl?.startsWith("/") ? (
              <Link to={heroSlides[currentImage]?.visitSiteUrl || "/about"}>
                <Button className="btn-hero shadow-lg shadow-peima-gold/20">
                  Explore Our Work
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <a
                href={heroSlides[currentImage]?.visitSiteUrl || "/about"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="btn-hero shadow-lg shadow-peima-gold/20">
                  Explore Our Work
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            )}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="btn-hero-outline bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm">
                  <Play className="mr-2 h-5 w-5" />
                  Watch Video
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden bg-black border-none">
                <DialogHeader className="sr-only">
                  <DialogTitle>{heroSlides[currentImage]?.watchDemoTitle || "PEIMA Introduction Video"}</DialogTitle>
                </DialogHeader>
                <div className="aspect-video w-full">
                  <iframe
                    width="100%"
                    height="100%"
                    src={heroSlides[currentImage]?.watchDemoUrl || "https://www.youtube.com/embed/Duk59ywlbNQ"}
                    title={heroSlides[currentImage]?.watchDemoTitle || "PEIMA Introduction Video"}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full"
                  ></iframe>
                </div>
              </DialogContent>
            </Dialog>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-4 rounded-xl bg-black/20 backdrop-blur-md border border-white/10 hover:bg-black/30 transition-colors"
              >
                <div className="text-3xl md:text-4xl font-bold text-peima-gold mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-primary-foreground/90 font-medium shadow-black">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="w-6 h-10 rounded-full border-2 border-primary-foreground/30 flex justify-center pt-2">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-1.5 h-1.5 bg-peima-gold rounded-full"
          />
        </div>
      </motion.div>
    </section>
  );
}
