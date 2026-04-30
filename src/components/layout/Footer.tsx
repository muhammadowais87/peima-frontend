import { API_BASE_URL } from "@/lib/apiBaseUrl";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Youtube,
  Instagram,
  ArrowUp,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import peimaLogo from "../../assets/peima logo.png";

interface SettingsData {
  facebook: string;
  instagram: string;
  twitter: string;
  linkedin: string;
  youtube: string;
  address: string;
  phone: string;
  email: string;
  supportEmail: string;
  workingHours: string;
  mapUrl: string;
  footerDescription: string;
}

interface QuickLinkData {
  _id: string;
  title: string;
  url: string;
}

const siteLinks = [
  { name: "About PEIMA", path: "/about" },
  { name: "Our Projects", path: "/projects" },
  { name: "Advertisements", path: "/services" },
  { name: "Training Programs", path: "/training" },
  { name: "News & Events", path: "/news" },
  { name: "Contact Us", path: "/contact" },
];

export function Footer() {
  const [settings, setSettings] = useState<SettingsData>({
    facebook: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    youtube: '',
    address: '50 Babar Block Garden Town, Lahore',
    phone: '(042) 99232040',
    email: 'info@peima.punjab.gov.pk',
    supportEmail: 'support@peima.punjab.gov.pk',
    workingHours: 'Mon - Fri: 9:00 AM - 5:00 PM',
    mapUrl: 'https://maps.app.goo.gl/YM7AiMaCBXiEWifW6',
    footerDescription: 'Punjab Education Initiatives Management Authority (PEIMA) is dedicated to promoting free quality education in public sector schools through financial/technical assistance and implementation of reformatory initiatives.'
  });
  const [logoUrl, setLogoUrl] = useState<string>(peimaLogo);
  const [email, setEmail] = useState('');
  const [quickLinks, setQuickLinks] = useState<QuickLinkData[]>([]);

  useEffect(() => {
    fetchSettings();
    fetchQuickLinks();
    const onQuickLinksUpdate = () => fetchQuickLinks();
    window.addEventListener("quickLinksUpdated", onQuickLinksUpdate);
    const fetchLogo = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/school-info`);
        if (!response.ok) return;
        const data = await response.json();
        setLogoUrl(data?.logoUrl || peimaLogo);
      } catch (error) {
        console.error("Error fetching footer logo:", error);
      }
    };
    fetchLogo();

    const onUpdate = () => fetchLogo();
    window.addEventListener("schoolInfoUpdated", onUpdate);
    return () => {
      window.removeEventListener("quickLinksUpdated", onQuickLinksUpdate);
      window.removeEventListener("schoolInfoUpdated", onUpdate);
    };
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`);
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchQuickLinks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/quick-links`);
      if (response.ok) {
        const data = await response.json();
        setQuickLinks(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching quick links:', error);
    }
  };

  const handleLinkClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = async () => {
    if (!email || !email.includes('@')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/subscribers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Subscription failed');
      }
      alert(data.message || 'Thank you for subscribing!');
      setEmail('');
    } catch (error) {
      console.error('Subscription error:', error);
      alert((error as Error).message || 'Subscription failed. Please try again.');
    }
  };

  const socialLinks = [
    { icon: Facebook, url: settings.facebook },
    { icon: Instagram, url: settings.instagram },
    { icon: Twitter, url: settings.twitter },
    { icon: Linkedin, url: settings.linkedin },
    { icon: Youtube, url: settings.youtube },
  ];

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    settings.address || 'PEIMA Lahore'
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <footer className="relative bg-primary text-primary-foreground">
      {/* Decorative wave */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none">
        <svg
          className="relative block w-full h-12"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 54"
          preserveAspectRatio="none"
        >
          <path
            fill="hsl(var(--background))"
            d="M0,32L80,37.3C160,43,320,53,480,53.3C640,53,800,43,960,37.3C1120,32,1280,32,1360,32L1440,32L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z"
          />
        </svg>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 pt-20 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* About Section */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-16 w-16 rounded-full bg-white p-1.5 flex items-center justify-center shrink-0">
                <img src={logoUrl} alt="PEIMA Logo" className="h-full w-full object-contain rounded-full" />
              </div>
              <div>
                <h3 className="text-lg font-bold">PEIMA</h3>
                <p className="text-[10px] text-primary-foreground/80 leading-tight">Punjab Education Initiative Management Authority</p>
              </div>
            </div>
            <p className="text-primary-foreground/80 text-sm leading-relaxed mb-6">
              {settings.footerDescription}
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social, i) => (
                social.url && (
                  <a
                    key={i}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-peima-gold hover:text-primary transition-all duration-300"
                  >
                    <social.icon className="h-4 w-4" />
                  </a>
                )
              ))}
            </div>
          </div>

          {/* Get in Touch */}
          <div>
            <h4 className="text-lg font-bold mb-6 relative">
              Get In Touch
              <span className="absolute bottom-0 left-0 w-12 h-0.5 bg-peima-gold mt-2"></span>
            </h4>
            <ul className="space-y-4 mb-6">
              <li className="flex items-start gap-3 text-sm">
                <MapPin className="h-5 w-5 text-peima-gold shrink-0 mt-0.5" />
                <span className="text-primary-foreground/80">
                  {settings.address}
                </span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Phone className="h-5 w-5 text-peima-gold shrink-0" />
                <a href={`tel:${settings.phone.replace(/\D/g, '')}`} className="text-primary-foreground/80 hover:text-peima-gold transition-colors">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Mail className="h-5 w-5 text-peima-gold shrink-0" />
                <a href={`mailto:${settings.email}`} className="text-primary-foreground/80 hover:text-peima-gold transition-colors">
                  {settings.email}
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div>
              <p className="text-sm text-primary-foreground/80 mb-3">Subscribe for updates:</p>
              <div className="flex flex-col gap-2">
                <Input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/50 rounded-lg"
                />
                <Button 
                  onClick={handleSubscribe}
                  disabled={!email || !email.includes('@')}
                  className="bg-peima-gold text-primary hover:bg-peima-gold/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Subscribe
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-6 relative">
              Quick Links
              <span className="absolute bottom-0 left-0 w-12 h-0.5 bg-peima-gold mt-2"></span>
            </h4>
            <ul className="space-y-3">
              {siteLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    onClick={handleLinkClick}
                    className="text-primary-foreground/80 hover:text-peima-gold hover:pl-2 transition-all duration-300 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}

              {quickLinks.map((link) => (
                <li key={link._id || link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-foreground/80 hover:text-peima-gold hover:pl-2 transition-all duration-300 text-sm"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location/Map Section */}
          <div>
            <h4 className="text-lg font-bold mb-6 relative">
              Our Location
              <span className="absolute bottom-0 left-0 w-12 h-0.5 bg-peima-gold mt-2"></span>
            </h4>
            <div className="bg-white/10 rounded-lg p-4 mb-4">
              <div className="aspect-video bg-white/5 rounded-lg flex items-center justify-center mb-3 overflow-hidden">
                <iframe
                  title="PEIMA Location Map"
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0 rounded-lg"
                />
              </div>
              <p className="text-primary-foreground/80 text-sm leading-relaxed">
                {settings.address}
              </p>
              <a
                href={settings.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-peima-gold hover:text-peima-gold/80 text-sm font-medium mt-2 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Get Directions
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-foreground/60 text-sm text-center md:text-left">
            © {new Date().getFullYear()} PEIMA - Punjab Education Initiatives Management Authority.
            All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/privacy" onClick={handleLinkClick} className="text-primary-foreground/60 hover:text-peima-gold transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" onClick={handleLinkClick} className="text-primary-foreground/60 hover:text-peima-gold transition-colors">
              Terms of Use
            </Link>
            
          </div>
        </div>
      </div>

      {/* Scroll to Top */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 w-12 h-12 bg-peima-gold text-primary rounded-full shadow-peima-gold flex items-center justify-center hover:scale-110 transition-transform z-40"
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </footer>
  );
}
