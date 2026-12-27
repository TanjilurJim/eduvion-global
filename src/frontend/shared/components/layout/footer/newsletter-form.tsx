"use client";
import { Button } from "@/frontend/shared/components/ui/button";
import { useState, type FormEvent } from "react";

// Collect an email address using the planned pill layout until the newsletter backend is connected.
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "error">("idle");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !event.currentTarget.checkValidity()) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setStatus("pending");
    setMessage(
      `Thanks — online signup isn’t connected yet, so ${trimmed} wasn’t saved. For now, email info@eduvion-global.com.`,
    );
    setEmail("");
  }

  return (
    <form
      className="newsletterForm"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Join the Eduvion newsletter"
    >
      <div className="newsletterField">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="Enter your email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") {
              setStatus("idle");
              setMessage("");
            }
          }}
        />
        <Button variant="unstyled" type="submit">Subscribe</Button>
      </div>
      {message && (
        <p
          className={`newsletterStatus ${status === "error" ? "isError" : ""}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}
    </form>
  );
}
