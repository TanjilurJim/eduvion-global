"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/frontend/shared/components/ui/button";
import { regions } from "../home/content/destinations";
import { services } from "../services/content/catalog";
import { contactIntents } from "./contact-content";
import {
  buildEnquirySubject,
  DEFAULT_CONSULTATION_TOPIC,
  ENQUIRY_LIMITS,
  STILL_DECIDING_LABEL,
} from "./enquiry-payload";

type FormStatus =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; text: string }
  | { kind: "error"; text: string };

export function Enquiry() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<string>(DEFAULT_CONSULTATION_TOPIC);
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  const subject = buildEnquirySubject(topic, country);

  function clearFeedback() {
    if (status.kind !== "idle" && status.kind !== "sending") {
      setStatus({ kind: "idle" });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic,
          country,
          message: message.trim(),
          website,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        sent?: boolean;
        error?: string;
      };

      if (response.ok && data.sent) {
        const replyAddress = email.trim();
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
        setWebsite("");
        setStatus({
          kind: "sent",
          text: `Message sent with subject “${subject}”. Our team will reply to ${replyAddress}.`,
        });
        return;
      }

      setStatus({
        kind: "error",
        text: data.error || "Could not send your message right now. Please try again.",
      });
    } catch {
      setStatus({
        kind: "error",
        text: "Network error — could not send your message. Please try again.",
      });
    }
  }

  return (
    <section className="enquiryBox" id="consultation" aria-labelledby="enquiry-title">
      <h2 id="enquiry-title">Start a conversation</h2>

      <div className="intentPills" role="group" aria-label="Quick topic">
        {contactIntents.map((intent) => {
          const active = topic === intent.topic;
          return (
            <button
              key={intent.id}
              type="button"
              className="intentPill"
              aria-pressed={active}
              onClick={() => {
                setTopic(intent.topic);
                clearFeedback();
              }}
            >
              {intent.label}
            </button>
          );
        })}
      </div>

      <form className="enquiryForm" method="post" action="/api/contact" onSubmit={handleSubmit} noValidate>
        <div className="enquiryFields">
          <div className="enquiryRow">
            <label>
              Your name
              <input
                name="name"
                autoComplete="name"
                required
                maxLength={ENQUIRY_LIMITS.name}
                value={name}
                placeholder="Enter your name"
                onChange={(event) => {
                  setName(event.target.value);
                  clearFeedback();
                }}
              />
            </label>

            <label>
              Email address
              <input
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                maxLength={ENQUIRY_LIMITS.email}
                value={email}
                placeholder="you@example.com"
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFeedback();
                }}
              />
            </label>
          </div>

          <label>
            Phone or WhatsApp <span className="fieldOptional">(optional)</span>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={ENQUIRY_LIMITS.phone}
              value={phone}
              placeholder="+880 1XXX XXXXXX"
              onChange={(event) => {
                setPhone(event.target.value);
                clearFeedback();
              }}
            />
          </label>

          <div className="enquiryRow">
            <label>
              How can we help?
              <select
                name="topic"
                value={topic}
                onChange={(event) => {
                  setTopic(event.target.value);
                  clearFeedback();
                }}
              >
                <option>{DEFAULT_CONSULTATION_TOPIC}</option>
                {services.map(([id, title]) => (
                  <option key={id}>{title}</option>
                ))}
                <option>Migration Services</option>
                <option>General enquiry</option>
              </select>
            </label>

            <label>
              Preferred destination
              <select
                name="country"
                value={country}
                onChange={(event) => {
                  setCountry(event.target.value);
                  clearFeedback();
                }}
              >
                <option value="">{STILL_DECIDING_LABEL}</option>
                {regions.map((region) => (
                  <optgroup label={region.name} key={region.name}>
                    {region.countries.map((place) => (
                      <option key={place}>{place}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>

          <label>
            Your message
            <textarea
              name="message"
              rows={2}
              required
              minLength={10}
              maxLength={ENQUIRY_LIMITS.message}
              value={message}
              placeholder="Tell us about your plans or suggest a time to talk."
              onChange={(event) => {
                setMessage(event.target.value);
                clearFeedback();
              }}
            />
          </label>

          {/* Hidden honeypot field to catch automated spam submissions */}
          <div className="sr-only" aria-hidden="true">
            <label>
              Website
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="enquiryActions">
          <p className="enquirySubject">
            <span>Subject</span>
            <strong>{subject}</strong>
          </p>

          <Button
            type="submit"
            variant="wave"
            className="sendEnquiryBtn"
            disabled={status.kind === "sending"}
          >
            <Send size={17} aria-hidden="true" />
            {status.kind === "sending" ? "Sending…" : "Send message"}
          </Button>
        </div>

        {(status.kind === "sent" || status.kind === "error") && (
          <p
            className={`enquiryStatus ${status.kind === "error" ? "isError" : "isSent"}`}
            role="status"
            aria-live="polite"
          >
            {status.text}
          </p>
        )}

        <p className="enquiryNote">
          Online delivery is unavailable. Please call or email us.
        </p>
      </form>
    </section>
  );
}
