import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

const defaultStats = [
  {
    value: 4276,
    suffix: "",
    label: "Schools Under Management",
    description: "Public sector schools managed across Punjab",
  },
  {
    value: 590820,
    suffix: "",
    label: "Students Enrolled",
    description: "Children receiving quality education",
  },
  {
    value: 21095,
    suffix: "",
    label: "Teachers Trained",
    description: "Professional development programs completed",
  },
  {
    value: 41,
    suffix: "",
    label: "Districts Covered",
    description: "Comprehensive coverage across Punjab",
  },
];

const defaultLeadershipMessages = [
  {
    role: "Chairperson's Message",
    name: "Mr. Ali Raza",
    imageUrl: "/person1.png",
    description: "The going on epoch is an era of knowledge. The role of knowledge has come to be identified as an engine of growth and a factor of production. Hence the buzzword of 'knowledge economies' has rained currency in the development of literature. In today's world, the knowledge provides the foundation stone on which the edifice of society has been erected. Therefore, for developing countries like Pakistan to be able to break the straitjacket of poverty, and retention of under-development, the related policy focuses on education to become the topmost national imperative and priority towards its goals.\n\nI am immensely proud that the Government of Punjab has risen to meet the challenges and trying the best efforts to fulfill its promise of promoting education in all over the province through the establishment of the Public-Private Partnership."
  },
  {
    role: "Chief Executive Officer's Message",
    name: "Mr. Imtiaz Shahid Gondal",
    imageUrl: "/person3.png",
    description: "The Punjab Education Initiatives Management Authority (PEIMA) is geared towards building an educated Punjab by providing quality education through Public-Private Partnerships.\n\nPEIMA is committed to strengthening the existing assets and introducing new initiatives to improving equitable access, improving academic standards, and introducing mandatory faculty development programs to improve the teaching standards are a priority for PEIMA.\n\nMonitoring the educational standards of students is important. The assessment tools were developed by adopting best practices in the world and standardized test evaluation was ensured through the E-marking of assessment scripts.\n\nI strongly believe that education is the single best investment that can make our future. PEIMA is committed to uplifting the education sector in Punjab."
  }
];

// leadershipTeam state will hold fetched data instead of static array

function AnimatedCounter({ value }: { value: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const duration = 2000;
      const steps = 60;
      const increment = value / steps;
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= value) {
          setCount(value);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, duration / steps);
      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
    </span>
  );
}

export function StatsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [stats, setStats] = useState(defaultStats);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [teamStartIndex, setTeamStartIndex] = useState(0);
  type LeadershipTeamMember = {
    imageUrl?: string;
    image?: string;
    designation?: string;
    name?: string;
  };
  type LeadershipMessage = {
    role: string;
    name: string;
    description: string;
    imageUrl?: string;
  };

  const [leadershipTeam, setLeadershipTeam] = useState<LeadershipTeamMember[]>([]);
  const [leadershipMessages, setLeadershipMessages] = useState<LeadershipMessage[]>(
    defaultLeadershipMessages as LeadershipMessage[]
  );

  const leadershipMessagesWithImages = useMemo(() => {
    return leadershipMessages.map((message, index) => ({
      ...message,
      image: message.imageUrl || leadershipTeam[index]?.imageUrl || "",
    }));
  }, [leadershipMessages, leadershipTeam]);
  const teamVisibleCount = 3;
  const teamMaxStartIndex = Math.max(0, leadershipTeam.length - teamVisibleCount);
  const cardShiftPercent = 100 / teamVisibleCount;

  const showPrevTeam = () => setTeamStartIndex((prev) => Math.max(0, prev - 1));
  const showNextTeam = () => setTeamStartIndex((prev) => Math.min(teamMaxStartIndex, prev + 1));

  const fetchSchoolInfo = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/school-info`);
      if (!res.ok) throw new Error('Failed to fetch school info');
      const data = await res.json();

      setStats([
        {
          value: Number(data.totalSchools ?? defaultStats[0].value),
          suffix: "",
          label: "Schools Under Management",
          description: "Public sector schools managed across Punjab",
        },
        {
          value: Number(data.students ?? defaultStats[1].value),
          suffix: "+",
          label: "Students Enrolled",
          description: "Children receiving quality education",
        },
        {
          value: Number(data.teachers ?? defaultStats[2].value),
          suffix: "+",
          label: "Teachers Trained",
          description: "Professional development programs completed",
        },
        {
          value: Number(data.districts ?? defaultStats[3].value),
          suffix: "",
          label: "Districts Covered",
          description: "Comprehensive coverage across Punjab",
        },
      ]);
    } catch (error) {
      console.error('School stats fetch error:', error);
    }
  };

  const fetchLeadershipTeam = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/images`);
      if (!res.ok) throw new Error('Failed to fetch leadership team images');
      const data = await res.json();
      setLeadershipTeam(data);
    } catch (error) {
      console.error('Leadership images fetch error:', error);
    }
  };

  const fetchLeadershipMessages = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/leadership-messages`);
      if (!res.ok) throw new Error("Failed to fetch leadership messages");
      const data = await res.json();
      if (Array.isArray(data) && data.length) setLeadershipMessages(data);
    } catch (error) {
      console.error("Leadership messages fetch error:", error);
      setLeadershipMessages(defaultLeadershipMessages);
    }
  };

  useEffect(() => {
    fetchSchoolInfo();
    fetchLeadershipTeam();
    fetchLeadershipMessages();

    const handleSchoolInfoUpdate = () => {
      fetchSchoolInfo();
      fetchLeadershipTeam();
    };

    window.addEventListener('schoolInfoUpdated', handleSchoolInfoUpdate);
    const handleLeadershipMessagesUpdate = () => fetchLeadershipMessages();
    window.addEventListener("leadershipMessagesUpdated", handleLeadershipMessagesUpdate);

    return () => {
      window.removeEventListener('schoolInfoUpdated', handleSchoolInfoUpdate);
      window.removeEventListener("leadershipMessagesUpdated", handleLeadershipMessagesUpdate);
    };
  }, []);

  const nextSlide = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % leadershipMessages.length);
    setTimeout(() => setIsTransitioning(false), 400);
  };

  const prevSlide = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setDirection(-1);
    setCurrentIndex((prev: number) => (prev - 1 + leadershipMessages.length) % leadershipMessages.length);
    setTimeout(() => setIsTransitioning(false), 400);
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 80 : -80,
      opacity: 0,
      scale: 0.98
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 80 : -80,
      opacity: 0,
      scale: 0.98
    })
  };

  return (
    <section ref={ref} className="!py-12 bg-gradient-to-br from-primary via-peima-navy to-peima-navy-light relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-peima-gold/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-peima-sky/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <h2 className="section-title text-primary-foreground mb-4">Our Impact in Numbers</h2>
          <p className="section-subtitle text-primary-foreground/70">
            Transforming education across Punjab with measurable results
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="stat-card group"
            >
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2 group-hover:text-peima-gold transition-colors">
                {stat.suffix ? (
                  <div className="flex flex-col items-center gap-1">
                    <span className="tabular-nums leading-none">
                      <AnimatedCounter value={stat.value} />
                    </span>
                    <span className="text-3xl md:text-4xl font-semibold leading-none">
                      {stat.suffix}
                    </span>
                  </div>
                ) : (
                  <span className="tabular-nums leading-none">
                    <AnimatedCounter value={stat.value} />
                  </span>
                )}
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{stat.label}</h3>
              <p className="text-sm text-muted-foreground">{stat.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Sliding Leadership Message Section */}
        <div className="max-w-6xl mx-auto bg-white rounded-xl overflow-hidden shadow-2xl relative">
          <div className="relative min-h-[400px] overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="sync">
              <motion.div
                key={currentIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "tween", duration: 0.32, ease: "easeInOut" },
                  opacity: { duration: 0.25 },
                  scale: { type: "tween", duration: 0.32, ease: "easeInOut" }
                }}
                className="absolute inset-0 flex flex-col md:flex-row"
              >
              {/* Image Container with Controls */}
              <div className="w-full md:w-2/5 relative overflow-hidden group h-56 sm:h-64 md:h-auto md:min-h-[400px] flex-shrink-0">
                <img
                  src={leadershipMessagesWithImages[currentIndex].image}
                  alt={leadershipMessagesWithImages[currentIndex].name}
                  className="block w-full h-full object-cover"
                />

                {/* Navigation Buttons */}
                <button
                  onClick={prevSlide}
                  disabled={isTransitioning}
                  className="absolute left-0 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 transition-colors z-20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={nextSlide}
                  disabled={isTransitioning}
                  className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 transition-colors z-20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Text Content Container */}
              <div className="w-full md:w-3/5 p-6 md:p-8 flex flex-col justify-center flex-1">
                <h3 className="text-xl font-bold text-green-600 mb-2">
                  {leadershipMessagesWithImages[currentIndex].role}
                </h3>
                <h4 className="text-2xl font-bold text-green-500 mb-6">
                  {leadershipMessagesWithImages[currentIndex].name}
                </h4>


                <div className="max-h-72 sm:max-h-80 md:max-h-none overflow-y-auto md:overflow-visible pr-1">
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {leadershipMessagesWithImages[currentIndex].description}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          </div>
        </div>

        {/* Leadership Team Row */}
        <div className="mt-12 max-w-6xl mx-auto relative">
          <button
            onClick={showPrevTeam}
            disabled={teamStartIndex === 0}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/20 hover:bg-black/40 text-white p-2 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Show previous leadership members"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={showNextTeam}
            disabled={teamStartIndex >= teamMaxStartIndex}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/20 hover:bg-black/40 text-white p-2 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Show next leadership members"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="overflow-hidden">
            <motion.div
              className="flex gap-4 transition-transform duration-500"
              style={{
                transform: `translateX(-${teamStartIndex * cardShiftPercent}%)`
              }}
            >
              {leadershipTeam.map((member, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                  className="flex-shrink-0 flex flex-col items-center text-center"
                  style={{ width: `calc((100% - 2rem) / 3)`, minWidth: `calc((100% - 2rem) / 3)`}}
                >
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-white/20 rounded-full blur-xl animate-pulse" />
                    <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full border-4 border-white overflow-hidden shadow-2xl">
                      <img
                        src={member.imageUrl || member.image}
                        alt={member.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                    </div>
                  </div>
                  <h4 className="text-lg md:text-xl font-bold text-white mb-1 tracking-wider uppercase">
                    {member.name}
                  </h4>
                  <p className="text-peima-gold font-medium text-sm md:text-base">
                    {member.designation}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

