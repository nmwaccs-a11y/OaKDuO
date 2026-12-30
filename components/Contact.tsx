"use client";

import { useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { site } from "@/lib/site";
import { SubmitButton } from "./Button";
import { DrawnMark } from "./Mark";
import { RingEdge } from "./RingEdge";
import { SplitHeading } from "./SplitHeading";
import styles from "./Contact.module.css";

type Field = "message" | "name" | "email";
type Status = "idle" | "sending" | "sent" | "failed";

function check(values: Record<Field, string>) {
  const errors: Partial<Record<Field, string>> = {};
  if (values.message.trim().length < 10) errors.message = "Tell us a little more, a sentence is enough.";
  if (!values.name.trim()) errors.name = "Add your name so we know who to reply to.";
  if (!/^\S+@\S+\.\S{2,}$/.test(values.email.trim())) errors.email = "Check this address, for example you@company.com.";
  return errors;
}

export function Contact({ topic, heading = "What’s slowing you down?" }: { topic?: string; heading?: string }) {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const thanks = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (status !== "sent") return;
      thanks.current?.focus({ preventScroll: true });
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap
          .timeline({ defaults: { ease: "power2.inOut" } })
          .from("[data-ring]", { drawSVG: "0% 0%", duration: 0.8, stagger: 0.18 })
          .from("[data-leaf]", { scaleX: 0, svgOrigin: "5 0", duration: 0.7, ease: "power3.out" }, "-=0.25");
      });
    },
    { scope: root, dependencies: [status] },
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "");
    const values = { message: get("message"), name: get("name"), email: get("email") };
    const found = check(values);
    setErrors(found);
    const first = (["message", "name", "email"] as const).find((f) => found[f]);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, topic, website: get("website") }),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  const field = (name: Field) => ({
    id: name,
    name,
    required: true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: () => errors[name] && setErrors((e) => ({ ...e, [name]: undefined })),
  });
  const error = (name: Field) =>
    errors[name] && (
      <p id={`${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    );

  return (
    <section ref={root} id="contact" tabIndex={-1} className={styles.contact}>
      <RingEdge ground="acorn" />
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.side}>
          <SplitHeading className={styles.heading}>{heading}</SplitHeading>
          {(site.email || site.phone) && (
            <p className={styles.direct}>
              Rather talk?{" "}
              {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
              {site.email && site.phone && " or "}
              {site.phone && <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a>}
            </p>
          )}
        </div>

        {status === "sent" ? (
          <div ref={thanks} tabIndex={-1} role="status" className={styles.sent}>
            <svg viewBox="-84 -84 168 168" aria-hidden="true">
              <DrawnMark rings="var(--canopy)" leaf="var(--canopy)" />
            </svg>
            <h3>Got it. Thank you.</h3>
            <p>Your message is with us. We’ll reply to the address you gave.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="message">Describe it in a sentence or two</label>
              <textarea rows={4} maxLength={4000} placeholder="We count stock by hand every Friday…" {...field("message")} />
              {error("message")}
            </div>
            <div className={styles.pair}>
              <div className={styles.field}>
                <label htmlFor="name">Your name</label>
                <input type="text" autoComplete="name" maxLength={120} {...field("name")} />
                {error("name")}
              </div>
              <div className={styles.field}>
                <label htmlFor="email">Email</label>
                <input type="email" autoComplete="email" inputMode="email" maxLength={200} {...field("email")} />
                {error("email")}
              </div>
            </div>
            <div className={styles.trap} aria-hidden="true">
              <label htmlFor="website">Leave this empty</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <SubmitButton disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send it over"}</SubmitButton>
            <div role="alert">
              {status === "failed" && (
                <p className={styles.failed}>
                  Your message wasn’t sent, and what you wrote is still here. Please try again in a few minutes
                  {site.email ? (
                    <>
                      , or email <a href={`mailto:${site.email}`}>{site.email}</a>
                    </>
                  ) : null}
                  .
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
