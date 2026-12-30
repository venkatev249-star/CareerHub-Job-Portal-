'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmitted(true);
      setForm({ fullName: '', email: '', subject: '', message: '' });
      toast.success('Message sent! Our support team will reply shortly.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-[#E5EAF1] bg-[#172B4D] py-14 text-white">
          <div className="container-page max-w-4xl">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Get in Touch With CareerHub
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
              Have a question about job postings, recruiter accounts, or enterprise partnerships?
              Send us a message and our team will respond promptly.
            </p>
          </div>
        </section>

        <section className="container-page py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Info */}
            <div className="space-y-5 lg:col-span-5">
              <div className="card p-6 space-y-5">
                <h2 className="font-display text-lg font-bold text-[#172B4D]">
                  Contact Information
                </h2>

                {[
                  {
                    icon: Mail,
                    label: 'Email Support',
                    value: 'support@careerhub.dev',
                    sub: 'Replies within 24 business hours',
                  },
                  {
                    icon: Phone,
                    label: 'Phone',
                    value: '+1 (415) 555-0199',
                    sub: 'Mon – Fri, 9:00 AM – 6:00 PM PST',
                  },
                  {
                    icon: MapPin,
                    label: 'Headquarters',
                    value: '548 Market Street, Suite 400',
                    sub: 'San Francisco, CA 94104, USA',
                  },
                  {
                    icon: Clock,
                    label: 'Support Hours',
                    value: 'Monday – Friday',
                    sub: '09:00 – 18:00 PST (Priority for Employers)',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3478F6]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">
                          {item.label}
                        </p>
                        <p className="text-sm font-bold text-[#172033]">{item.value}</p>
                        <p className="text-xs text-[#68758A]">{item.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="card overflow-hidden">
                <div className="bg-gradient-to-br from-[#172B4D] to-[#3478F6] p-6 text-white">
                  <h3 className="font-display text-base font-bold">San Francisco Office</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-blue-100">
                    Located in the heart of downtown SF near Montgomery Station. Schedule an
                    enterprise hiring consultation with our partnerships desk.
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <div className="card p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-bold text-[#172B4D]">
                      Message Received!
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[#68758A]">
                      Thank you for contacting CareerHub. Your inquiry has been securely saved and
                      our team will follow up shortly.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="btn-primary mt-6"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172B4D]">
                        Send Us a Message
                      </h2>
                      <p className="mt-1 text-sm text-[#68758A]">
                        All inquiries are stored directly in our support queue for rapid response.
                      </p>
                    </div>

                    {error && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {error}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="fullName" className="label-text">
                          Full Name
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          required
                          minLength={2}
                          value={form.fullName}
                          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                          placeholder="Jane Doe"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="label-text">
                          Email Address
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="jane@example.com"
                          className="input-field"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="subject" className="label-text">
                        Subject
                      </label>
                      <input
                        id="subject"
                        type="text"
                        required
                        minLength={3}
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="How can we help you?"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="label-text">
                        Message
                      </label>
                      <textarea
                        id="message"
                        rows={6}
                        required
                        minLength={10}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell us more about your request..."
                        className="input-field resize-none"
                      />
                    </div>

                    <button type="submit" disabled={submitting} className="btn-primary w-full py-3 sm:w-auto sm:px-8">
                      <Send className="h-4 w-4" />
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
