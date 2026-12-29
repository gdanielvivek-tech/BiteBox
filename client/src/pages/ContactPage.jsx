import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Thank you for reaching out. Our team will respond shortly.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="container-site py-12 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Get in touch</p>
          <h1 className="editorial-heading mt-3 text-4xl">We’d love to hear from you.</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Questions about dietary preferences, private catering, bulk office lunches, or an active
            order? Reach out directly and our kitchen team will help.
          </p>

          <div className="mt-8 space-y-5 border-t border-border pt-7 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-forest" />
              <div>
                <p className="font-medium text-charcoal">Kitchen Address</p>
                <p className="text-muted">42 Indiranagar 100 Feet Road, Bengaluru 560038</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-forest" />
              <div>
                <p className="font-medium text-charcoal">Opening Hours</p>
                <p className="text-muted">Daily, 11:00 AM – 11:00 PM</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-forest" />
              <div>
                <p className="font-medium text-charcoal">Phone</p>
                <p className="text-muted">+91 80 4512 8890</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-forest" />
              <div>
                <p className="font-medium text-charcoal">Email</p>
                <p className="text-muted">hello@bitebox.in</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-card border border-border bg-surface p-6 sm:p-8"
          >
            <h2 className="font-serif text-2xl text-charcoal">Send a note</h2>
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Your name"
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
            />
            <Textarea
              label="Message"
              rows={5}
              required
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="How can we help?"
            />
            <Button type="submit" size="lg">
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
