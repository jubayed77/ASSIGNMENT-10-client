"use client";

/**
 * Contact form — validates with zod + react-hook-form, then opens the
 * visitor's email app pre-filled to support@bechedaw.com (the API has no
 * contact endpoint, so nothing is faked server-side).
 */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Send, Copy, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/auth/FormField";
import { SubmitButton } from "@/components/auth/SubmitButton";

const SUPPORT_EMAIL = "support@bechedaw.com";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  subject: z.string().min(3, "Please add a short subject"),
  message: z.string().min(10, "Message should be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [copied, setCopied] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactFormValues) => {
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      "",
      values.message,
    ].join("\n");
    const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[Bechedaw] ${values.subject}`)}&body=${encodeURIComponent(body)}`;

    // Opening the mail client is synchronous; loading state is instant.
    window.location.assign(href);
    toast.success("Opening your email app — press Send to reach us!");
    reset();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      toast.success("Email address copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — select the address manually");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="font-heading text-lg font-semibold text-[#0F172A]">Send us a message</h2>
      <p className="mt-1.5 text-sm text-slate-500">
        Fill this in and we&apos;ll open your email app with everything pre-filled. Prefer email?{" "}
        <button
          type="button"
          onClick={() => void copyEmail()}
          className="inline-flex items-center gap-1 font-medium text-[#0F766E] hover:underline"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied!" : SUPPORT_EMAIL}
        </button>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Your name" htmlFor="contact-name" required error={errors.name?.message}>
            <Input id="contact-name" placeholder="e.g. Rahim Uddin" autoComplete="name" {...register("name")} />
          </FormField>
          <FormField label="Email address" htmlFor="contact-email" required error={errors.email?.message}>
            <Input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...register("email")}
            />
          </FormField>
        </div>

        <FormField label="Subject" htmlFor="contact-subject" required error={errors.subject?.message}>
          <Input id="contact-subject" placeholder="What is this about?" {...register("subject")} />
        </FormField>

        <FormField
          label="Message"
          htmlFor="contact-message"
          required
          error={errors.message?.message}
          helperText="Minimum 10 characters. Order issues? Include your order ID."
        >
          <Textarea
            id="contact-message"
            rows={5}
            placeholder="Tell us how we can help..."
            className="resize-y"
            {...register("message")}
          />
        </FormField>

        <div className="flex items-center gap-3">
          <SubmitButton loading={isSubmitting} loadingText="Opening..." className="w-auto px-6">
            <Send className="mr-2 h-4 w-4" />
            Send message
          </SubmitButton>
          <p className="text-xs text-slate-400">We usually reply within one business day.</p>
        </div>
      </form>
    </div>
  );
}
