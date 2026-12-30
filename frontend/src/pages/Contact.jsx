import { useState } from "react";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ORGANIZATION, detectLang, extractHtml } from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SanitizedHtml from "../components/ui/SanitizedHtml";
import Button from "../components/ui/Button";
import styles from "./Contact.module.css";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  website: "", // Honeypot
};

export function Contact() {
  const { getPage } = useSiteData();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", text: string }

  useDocumentMeta({
    title: "Contact & Book an Appointment",
    description:
      "Get in touch with AAIWay India and AYEG in Indore for Happython 2027 partnerships, mentorship, or startup advisory.",
    canonicalPath: "/contact",
  });

  const contactPage = getPage("contact-2");
  const contactHtml = extractHtml(contactPage);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim() || "General Enquiry",
      message: form.message.trim(),
      website: form.website,
    };
    if (form.phone.trim()) {
      payload.phone = form.phone.trim();
    }

    if (!payload.name || !payload.email) {
      setStatus({
        type: "error",
        text: "Please enter both your name and a valid email address.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail =
          typeof body?.detail === "string"
            ? body.detail
            : Array.isArray(body?.detail) && body.detail[0]?.msg
              ? body.detail[0].msg
              : "Could not send your request. Please try again in a moment.";
        setStatus({ type: "error", text: detail });
        return;
      }

      setStatus({
        type: "success",
        text:
          body?.message ||
          "Thank you. Your appointment request has been received.",
      });
      setForm(INITIAL_FORM);
    } catch {
      setStatus({
        type: "error",
        text: "Network error while contacting the server. Please check that the backend is running.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">Contact</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    Let us <em>connect</em>.
                  </>,
                ]}
              />
              <p className={`t-intro ${styles.lead}`}>
                Reach out to book an appointment with our mentorship team,
                discuss campus collaborations, or partner with Happython 2027.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-12">
            <div className={`col-4 ${styles.infoStack}`}>
              <div className={styles.infoCard}>
                <span className="t-label-sm">Base</span>
                <span className="t-list-title">{ORGANIZATION.name}</span>
                <p className="t-body-list" style={{ color: "var(--muted-foreground)" }}>
                  {ORGANIZATION.youthWing}
                  <br />
                  {ORGANIZATION.city}
                </p>
              </div>

              <div className={styles.infoCard}>
                <span className="t-label-sm">Direct Email</span>
                <a
                  href={`mailto:${ORGANIZATION.contactEmail}`}
                  className="link-sweep t-list-title link-accent"
                  style={{ width: "fit-content" }}
                >
                  {ORGANIZATION.contactEmail}
                </a>
                <p className="t-body-list" style={{ color: "var(--muted-foreground)" }}>
                  We respond to appointment, mentorship, and sponsorship
                  enquiries within 2 business days.
                </p>
              </div>

              {contactHtml && (
                <div className={styles.infoCard}>
                  <span className="t-label-sm">Additional Details</span>
                  <SanitizedHtml
                    html={contactHtml}
                    lang={detectLang(contactPage)}
                  />
                </div>
              )}
            </div>

            <div className="col-8">
              <form
                onSubmit={handleSubmit}
                className={styles.formCard}
                noValidate
              >
                <span
                  className="t-label"
                  style={{ color: "var(--primary-text)", display: "block", marginBottom: "8px" }}
                >
                  Appointment &amp; Enquiry Form
                </span>
                <h2 className="t-lead" style={{ marginBottom: "28px" }}>
                  Send a message to AAIWay India
                </h2>

                {/* Honeypot anti-spam field */}
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label htmlFor="contact-name" className={styles.label}>
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-email" className={styles.label}>
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-phone" className={styles.label}>
                      Phone (Optional)
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-subject" className={styles.label}>
                      Topic / Subject *
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="e.g. Happython 2027, Mentorship, Partnership"
                      className={styles.input}
                    />
                  </div>

                  <div className={`${styles.field} ${styles.fullSpan}`}>
                    <label htmlFor="contact-message" className={styles.label}>
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Share a brief overview of how you would like to connect or collaborate..."
                      className={styles.textarea}
                    />
                  </div>
                </div>

                {status && (
                  <div
                    role={status.type === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={[
                      styles.feedback,
                      status.type === "error" ? styles.feedbackError : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {status.text}
                  </div>
                )}

                <div className={styles.submitRow}>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Sending request..." : "Send Appointment Request"}
                  </Button>
                  <span className={styles.note}>
                    Protected by rate limiting and spam filtering.
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default Contact;