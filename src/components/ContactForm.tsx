"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { site, topics } from "@/content/site";
import { Icon } from "./Icon";

/**
 * EmailJS settings. All three are safe to have in browser code.
 * Never put the EmailJS *private* key here.
 */
const EMAILJS = {
  serviceId: "service_yg1yvz1", // Email Services > Service ID
  templateId: "template_002", // Email Templates > Template ID
  publicKey: "7WccIzgFpyQ580mdo", // Account > General > Public Key
};

const MAX = 3000;
const empty = { name: "", email: "", message: "" };
type Field = keyof typeof empty;
type ContactState = {
  status: "idle" | "sent" | "invalid" | "failed";
  errors?: Partial<Record<Field, string>>;
};

const stamp = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });

async function sendMessage(form: FormData): Promise<ContactState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  // People never see this field, so only bots fill it in.
  if (read("website")) return { status: "sent" };

  const name = read("name"), email = read("email"), message = read("message");
  const errors: ContactState["errors"] = {};
  if (!name) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email like name@example.com.";
  if (message.length < 10) errors.message = "Write at least 10 characters.";
  if (Object.keys(errors).length) return { status: "invalid", errors };

  const { serviceId, templateId, publicKey } = EMAILJS;
  if (!serviceId || !templateId || !publicKey) {
    console.warn("Contact form: add the EmailJS IDs at the top of ContactForm.tsx.");
    return { status: "failed" };
  }
  try {
    // These names match the {{placeholders}} in emailjs/template.html.
    await emailjs.send(
      serviceId, templateId,
      { name, email, message, topic: read("topic"), sent_at: stamp.format(new Date()) },
      { publicKey },
    );
    return { status: "sent" };
  } catch (e) {
    console.warn("Contact form: EmailJS could not send the message.", e);
    return { status: "failed" };
  }
}

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState(empty);
  const [topic, setTopic] = useState<string>(topics[0]);
  const [edited, setEdited] = useState<Field[]>([]);
  const [again, setAgain] = useState(false);
  const [state, send, pending] = useActionState(
    (_: ContactState, data: FormData) => sendMessage(data),
    { status: "idle" } as ContactState,
  );
  const sent = state.status === "sent" && !again && !pending;

  useEffect(() => {
    if (state.status === "invalid") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    if (state.status === "sent") done.current?.focus();
  }, [state]);

  const field = (id: Field) => {
    const error = edited.includes(id) ? undefined : state.errors?.[id];
    return {
      error,
      props: {
        id, name: id, value: values[id], placeholder: " ", required: true,
        "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined,
        onChange: (e: { target: { value: string } }) => {
          setValues((v) => ({ ...v, [id]: e.target.value }));
          setEdited((x) => (x.includes(id) ? x : [...x, id]));
        },
      },
    };
  };
  const name = field("name"), email = field("email"), message = field("message");
  const note = (id: Field, error?: string) => error && <p className="field-error" id={`${id}-error`}>{error}</p>;

  if (sent)
    return (
      <div className="form form-done">
        <span className="done-badge"><Icon name="check" /></span>
        <h3 ref={done} tabIndex={-1}>Message sent</h3>
        <p>Thanks, {values.name.trim().split(/\s+/)[0]}. I’ll reply to {values.email.trim()}.</p>
        <button type="button" className="button button-line" onClick={() => { setValues(empty); setTopic(topics[0]); setAgain(true); }}>
          Write another<Icon name="edit" />
        </button>
      </div>
    );

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`${topic}: message from ${values.name}`)}&body=${encodeURIComponent(values.message)}`;

  return (
    <form
      ref={form} className="form" noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const data = new FormData(e.currentTarget);
        setEdited([]);
        setAgain(false);
        startTransition(() => send(data));
      }}
    >
      <fieldset className="chips">
        <legend>What is it about?</legend>
        {topics.map((t) => (
          <label key={t}>
            <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />
            <span>{t}</span>
          </label>
        ))}
      </fieldset>
      <div className="field-row">
        <div className="field">
          <input type="text" autoComplete="name" maxLength={100} {...name.props} />
          <label htmlFor="name">Your name</label>
          <Icon name="user" />
          {note("name", name.error)}
        </div>
        <div className="field">
          <input type="email" autoComplete="email" inputMode="email" maxLength={200} {...email.props} />
          <label htmlFor="email">Your email</label>
          <Icon name="mail" />
          {note("email", email.error)}
        </div>
      </div>
      <div className="field">
        <textarea rows={4} maxLength={MAX} {...message.props} />
        <label htmlFor="message">What do you want to build or fix?</label>
        <Icon name="message" />
        {note("message", message.error)}
      </div>
      <div className="trap" aria-hidden="true">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="form-foot">
        <button type="submit" className="button button-shine" aria-disabled={pending}>
          {pending ? "Sending" : "Send message"}<Icon name="send" className={pending ? "flying" : ""} />
        </button>
        <span className="count">{values.message.length.toLocaleString("en-US")} / {MAX.toLocaleString("en-US")}</span>
      </div>
      <div role="alert">
        {state.status === "failed" && !pending && !again && (
          <p className="form-error">Your message didn’t send. <a href={mailto}>Send it from your email app</a> instead; your text comes along.</p>
        )}
      </div>
    </form>
  );
}
