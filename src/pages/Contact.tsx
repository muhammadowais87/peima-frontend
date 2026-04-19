import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

interface DepartmentContact {
  _id: string;
  departmentName: string;
  phoneNumber: string;
}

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
}

export default function Contact() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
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
    workingHours: 'Mon - Fri: 9:00 AM - 5:00 PM'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [departmentContacts, setDepartmentContacts] = useState<DepartmentContact[]>([]);

  useEffect(() => {
    fetchSettings();
    fetchDepartmentContacts();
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

  const fetchDepartmentContacts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts/departments`);
      if (response.ok) {
        const data = await response.json();
        setDepartmentContacts(data);
      }
    } catch (error) {
      console.error('Error fetching department contacts:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage('Message sent successfully! We will get back to you soon.');
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      } else {
        setMessage('Error sending message. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessage('Error sending message. Please try again.');
    } finally {
      setLoading(false);
    }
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
            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-2">
              Contact Us
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
              Get in touch with us for any inquiries or support
            </p>
          </motion.div>
        </div>
      </section>

      {departmentContacts.length > 0 && (
        <section className="section-padding bg-background !pt-4 md:!pt-6 !pb-0">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-white via-secondary/20 to-peima-gold/10 p-6 md:p-8 shadow-peima-lg"
            >
              <div className="absolute -top-20 right-0 h-44 w-44 rounded-full bg-peima-gold/20 blur-3xl" />
              <div className="absolute -bottom-16 left-0 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

              <div className="relative z-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {departmentContacts.map((contact, index) => {
                  const telHref = `tel:${contact.phoneNumber.replace(/\D/g, '')}`;

                  return (
                    <motion.div
                      key={contact._id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                      className="group rounded-2xl border border-white/60 bg-white/85 p-5 shadow-peima-sm backdrop-blur transition-all hover:-translate-y-1 hover:shadow-peima-md"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/10 transition-colors group-hover:bg-primary/15">
                          <Phone className="h-5 w-5 text-primary" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            Department
                          </p>
                          <h3 className="mt-1 truncate text-lg font-bold text-foreground">
                            {contact.departmentName}
                          </h3>
                          <a
                            href={telHref}
                            className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                          >
                            <Phone className="h-4 w-4" />
                            {contact.phoneNumber}
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section className="section-padding bg-background !pt-8 md:!pt-10 !pb-6 md:!pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="bg-card p-8 rounded-2xl shadow-peima-md">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Send Us a Message</h2>
                    <p className="text-muted-foreground text-sm">We'll respond within 24 hours</p>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  {message && (
                    <div className={`p-4 rounded-lg ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {message}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Your name"
                        className="py-6 input-focus"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your@email.com"
                        className="py-6 input-focus"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+92 300 1234567"
                        className="py-6 input-focus"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        placeholder="What is this about?"
                        className="py-6 input-focus"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Your Message</Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Write your message here..."
                      className="min-h-[150px] input-focus"
                      required
                    />
                  </div>

                  <Button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-peima-gold to-peima-gold-dark text-primary font-semibold py-6 hover:shadow-peima-gold"
                  >
                    {loading ? (
                      <>
                        <Send className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl font-bold text-foreground mb-6">Get In Touch</h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Whether you have questions about our programs, want to collaborate, or need
                assistance with educational initiatives, our team is ready to support you.
                Feel free to reach out through any of the channels below.
              </p>

              <div className="space-y-6 mb-10">
                <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-xl">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Office Address</h4>
                    <p className="text-muted-foreground">
                      {settings.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-xl">
                  <div className="w-12 h-12 bg-peima-gold rounded-xl flex items-center justify-center shrink-0">
                    <Phone className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Phone Number</h4>
                    <p className="text-muted-foreground">{settings.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-xl">
                  <div className="w-12 h-12 bg-peima-green rounded-xl flex items-center justify-center shrink-0">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Email Addresses</h4>
                    <p className="text-muted-foreground">{settings.email}</p>
                    <p className="text-muted-foreground">{settings.supportEmail}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-xl">
                  <div className="w-12 h-12 bg-peima-sky-deep rounded-xl flex items-center justify-center shrink-0">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Working Hours</h4>
                    <p className="text-muted-foreground">{settings.workingHours}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="h-96 relative group cursor-pointer">
        <a
          href="https://maps.app.goo.gl/p45RUh9uchT3NyET7?g_st=aw"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 z-10"
        >
          <div className="w-full h-full bg-secondary flex items-center justify-center overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=2000"
              alt="Map Background"
              className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-primary/20 flex flex-col items-center justify-center text-center p-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-white drop-shadow-md">View Our Location on Google Maps</h3>
              <p className="text-white fill-current mt-2 drop-shadow-md">Click to open directions</p>
            </div>
          </div>
        </a>
      </section>
    </MainLayout>
  );
}
