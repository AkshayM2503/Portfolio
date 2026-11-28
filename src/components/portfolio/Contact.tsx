import { useRef, useState, type FormEvent } from "react";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { portfolio } from "@/data/portfolio";
import {
  CONTACT_FIELD_LIMITS,
  contactSchema,
} from "@/lib/contact-validation";

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

type SubmitFeedback =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

export function Contact() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmitFeedback>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inFlightRef = useRef(false);

  const updateField = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (feedback) {
      setFeedback(null);
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlightRef.current || submitting) {
      return;
    }

    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !map[key]) {
          map[key] = issue.message;
        }
      }
      setErrors(map);
      setFeedback({
        type: "error",
        message: "Please fix the highlighted fields before sending.",
      });
      return;
    }

    setErrors({});
    setFeedback(null);
    inFlightRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(parsed.data),
      });

      let data: {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      } = {};

      try {
        data = await response.json();
      } catch {
        // Non-JSON error response handled below
      }

      if (!response.ok || !data.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setErrors(data.fieldErrors);
        }
        const errorMessage =
          data.error ||
          "Unable to send your message right now. Please try again or email directly.";
        setFeedback({ type: "error", message: errorMessage });
        toast.error("Message not sent", { description: errorMessage });
        return;
      }

      const successMessage =
        data.message || "Your message has been sent. I will get back to you soon.";
      setValues(INITIAL_VALUES);
      setErrors({});
      setFeedback({ type: "success", message: successMessage });
      toast.success("Message sent", { description: successMessage });
    } catch {
      const networkError =
        "Network error while sending your message. Please check your connection and try again.";
      setFeedback({ type: "error", message: networkError });
      toast.error("Connection error", { description: networkError });
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(portfolio.email);
      setCopiedEmail(true);
      toast.success("Email copied", { description: portfolio.email });
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      toast.error("Could not copy automatically", {
        description: `Please copy manually: ${portfolio.email}`,
      });
    }
  };

  const socials = [
    {
      icon: Linkedin,
      label: "LinkedIn",
      value: "akshay-m",
      href: portfolio.linkedin,
    },
    {
      icon: Github,
      label: "GitHub",
      value: "AkshayM2503",
      href: portfolio.github,
    },
    {
      icon: MapPin,
      label: "Location",
      value: portfolio.location,
      href: null,
    },
  ];

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title={
        <>
          Let&apos;s build something <span className="text-gradient">together</span>.
        </>
      }
      subtitle="Interested in Data Analyst and Business Intelligence opportunities."
    >
      <div className="grid gap-8 md:grid-cols-[1.25fr_1fr]">
        <Reveal direction="left">
          <form
            onSubmit={onSubmit}
            className="glass relative space-y-4 rounded-3xl p-6 sm:p-8"
            noValidate
            aria-busy={submitting}
          >
            {/* Honeypot field for basic spam protection */}
            <div
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              aria-hidden="true"
            >
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(e) => updateField("website", e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="contact-name"
                label="Name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={CONTACT_FIELD_LIMITS.nameMax}
                value={values.name}
                onChange={(v) => updateField("name", v)}
                error={errors.name}
                placeholder="Your full name"
                disabled={submitting}
              />
              <Field
                id="contact-email"
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={CONTACT_FIELD_LIMITS.emailMax}
                value={values.email}
                onChange={(v) => updateField("email", v)}
                error={errors.email}
                placeholder="you@example.com"
                disabled={submitting}
              />
            </div>

            <Field
              id="contact-subject"
              label="Subject"
              name="subject"
              type="text"
              required
              maxLength={CONTACT_FIELD_LIMITS.subjectMax}
              value={values.subject}
              onChange={(v) => updateField("subject", v)}
              error={errors.subject}
              placeholder="Role, project, or collaboration inquiry"
              disabled={submitting}
            />

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="contact-message" className="block text-sm font-medium">
                  Message <span className="text-primary" aria-hidden="true">*</span>
                </label>
                <span className="text-xs text-muted-foreground">
                  {values.message.length}/{CONTACT_FIELD_LIMITS.messageMax}
                </span>
              </div>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                maxLength={CONTACT_FIELD_LIMITS.messageMax}
                value={values.message}
                onChange={(e) => updateField("message", e.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                placeholder="Tell me about the role, project, or how we can work together…"
                className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              />
              {errors.message && (
                <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-destructive">
                  {errors.message}
                </p>
              )}
            </div>

            {feedback && (
              <div
                role={feedback.type === "error" ? "alert" : "status"}
                aria-live="polite"
                className={
                  feedback.type === "success"
                    ? "flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
                    : "flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-200"
                }
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-5 py-3 text-sm font-medium text-white shadow-[0_10px_30px_-10px_rgba(139,92,246,0.8)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Send Message
                </>
              )}
            </button>
          </form>
        </Reveal>

        <Reveal direction="right">
          <ul className="grid gap-3">
            <li>
              <div className="glass flex items-center justify-between gap-3 rounded-2xl p-4 transition-colors hover:border-primary/40 motion-reduce:transition-none">
                <a
                  href={`mailto:${portfolio.email}`}
                  className="group flex min-w-0 flex-1 items-center gap-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 ring-1 ring-white/10">
                    <Mail className="size-5 text-primary" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs uppercase tracking-widest text-muted-foreground">
                      Email
                    </div>
                    <div className="truncate text-sm font-medium group-hover:text-primary transition-colors motion-reduce:transition-none">
                      {portfolio.email}
                    </div>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copiedEmail ? "Email copied to clipboard" : `Copy email ${portfolio.email}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 motion-reduce:transition-none"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </li>

            {socials.map(({ icon: Icon, label, value, href }) => {
              const inner = (
                <div className="glass group flex items-center justify-between gap-4 rounded-2xl p-4 transition-colors hover:border-primary/40 motion-reduce:transition-none">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 ring-1 ring-white/10">
                      <Icon className="size-5 text-primary" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs uppercase tracking-widest text-muted-foreground">
                        {label}
                      </div>
                      <div className="truncate text-sm font-medium">{value}</div>
                    </div>
                  </div>
                  {href && (
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );

              return (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                    >
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

function Field({
  id,
  label,
  name,
  type,
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  required,
  maxLength,
  disabled,
}: {
  id: string;
  label: string;
  name: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  disabled?: boolean;
}) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label} {required && <span className="text-primary" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
