
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button, Alert } from "@mantine/core";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Send, Check  } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { createPortal } from "react-dom";

import { formatSelectedDates } from "../../utils/formatSelectedDates";
import { contactDetails } from "../../data/contactDetails";

import {
  contactSchema,
  type ContactFormData,
} from "./ContactFormSchema";

import { contactFormContent as content } from "../../data/ContactFormContent";
import { ContactFormFields } from "./ContactFormFields";

import "./ContactForm.css";

const FORMWARD_ENDPOINT =
  "https://forms.formward.eu/f/3ec53f97-7e50-4852-87c3-3478cabfd2a9";

type FormStatus = "idle" | "sending" | "success" | "error" | "limit";

type ContactSuccessDialogProps = {
  onClose: () => void;
};

function ContactSuccessDialog({ onClose }: ContactSuccessDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    if (scrollbarWidth > 0) {
      const currentPaddingRight =
        Number.parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight =
        `${currentPaddingRight + scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (event.key !== "Tab") return;

    const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusableElements?.length) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return createPortal(
    <motion.div
      className="contact-success-dialog"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
      onKeyDown={handleKeyDown}
    >
      <motion.div
        ref={dialogRef}
        className="contact-success-dialog__panel site-border"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-success-title"
        aria-describedby="contact-success-message contact-success-reminder"
        tabIndex={-1}
        initial={{
          opacity: 0,
          y: prefersReducedMotion ? 0 : 14,
          scale: prefersReducedMotion ? 1 : 0.97,
        }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{
          opacity: 0,
          y: prefersReducedMotion ? 0 : 8,
          scale: prefersReducedMotion ? 1 : 0.98,
        }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
      >
        <span className="contact-success-dialog__icon" aria-hidden="true">
          <Check size={23} strokeWidth={1.7} />
        </span>
        <h2 id="contact-success-title">{content.success.title}</h2>
        <p id="contact-success-message">{content.success.message}
        <span
          className="contact-success-dialog__reminder"
          id="contact-success-reminder"
        >{content.success.reminder}
        </span>
        , ifall mitt svar skulle hamna där.
        </p>
        <button
          className="button contact-success-dialog__button"
          type="button"
          ref={closeButtonRef}
          onClick={onClose}
        >
          OK
        </button>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

const defaultValues: ContactFormData = {
  givenName: "",
  familyName: "",
  email: "",
  phone: "",
  occasion: "",
  eventDates: [],
  dateFlexible: false,
  message: "",
};


export function ContactForm() {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const successDialogReturnFocusRef = useRef<HTMLElement | null>(null);
  const [searchParams] = useSearchParams();
  const requestedOccasion = searchParams.get("occasion");
  const initialOccasion = content.fields.occasion.options.find(
    (option) => option === requestedOccasion,
  ) ?? "";
  const initialValues = { ...defaultValues, occasion: initialOccasion };

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: initialValues,
  });

  const selectedDates = watch("eventDates") ?? [];
  const dateFlexible = watch("dateFlexible");

  const onSubmit = async (data: ContactFormData) => {
  setStatus("sending");

  try {
    const formData = new FormData();

    formData.set("Förnamn", data.givenName);
    formData.set("Efternamn", data.familyName);
    formData.set("email", data.email);
    formData.set("Telefon", data.phone);
    formData.set("Vad gäller förfrågan?", data.occasion);

    const formattedDates = formatSelectedDates(data.eventDates ?? []) || "Inget datum valt";

    formData.set("Önskat datum", formattedDates);

    // formData.set(
    //   "Datum inte bestämt",
    //   data.dateFlexible ? "Ja" : "Nej"
    // );

    formData.set("Meddelande", data.message);

    formData.set(
      "_subject",
      `${data.occasion} – ${formattedDates}`
    );

    const response = await fetch(FORMWARD_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    });

    const result = await response.json();
    const isLimitReached =
      response.status === 402 &&
      typeof result === "object" &&
      result !== null &&
      "error" in result &&
      result.error === "submission limit reached";

    if (isLimitReached) {
      setStatus("limit");
      return;
    }

    if (!response.ok || !result?.ok) {
      throw new Error("Formuläret kunde inte skickas.");
    }

    reset(initialValues);
    setCalendarOpen(false);
    successDialogReturnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setStatus("success");

  } catch (error) {
    console.error("Form submission failed:", error);
    setStatus("error");
  }
};

  const onInvalid = () => {
    setStatus("idle");
    setCalendarOpen(false);
  };

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      aria-label={content.accessibility.formLabel}
    >
      <AnimatePresence
        onExitComplete={() => {
          successDialogReturnFocusRef.current?.focus();
          successDialogReturnFocusRef.current = null;
        }}
      >
        {status === "success" && (
          <ContactSuccessDialog
            key="contact-success"
            onClose={() => setStatus("idle")}
          />
        )}
      </AnimatePresence>

      {/* SPAM PROTECTION */}

      <div aria-hidden="true" hidden>
        <label htmlFor="contact-website">
          {content.spamProtection.label}
        </label>

        <input
          id="contact-website"
          type="text"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* FORM FIELDS */}

      <ContactFormFields
        register={register}
        control={control}
        errors={errors}
        calendarOpen={calendarOpen}
        setCalendarOpen={setCalendarOpen}
        selectedDates={selectedDates}
        dateFlexible={dateFlexible}
      />


      {/* ERROR */}

      {(status === "error" || status === "limit") && (
        <Alert className="contact-form__submit-error" color="red" role="alert">
          {status === "limit" ? (
            <>
              {content.errors.limit}{" "}
              <a href={contactDetails.email.href}>
                {contactDetails.email.value}
              </a>
              .
            </>
          ) : (
            content.errors.submit
          )}
        </Alert>
      )}

      {/* SUBMIT */}

      <Button
        className="button button--submit"
        type="submit"
        loading={isSubmitting}
        disabled={isSubmitting || status === "sending"}
        rightSection={
          <Send size={16} strokeWidth={1.5} aria-hidden="true" />
        }
      >
        {content.submit.label}
      </Button>

      
      {/* PRIVACY */}
      
      <div className="contact-form__privacy">
        <p>
          {content.privacy.text}{" "}
          <Link className="text-link-sm" to={content.privacy.linkTo} target="_blank" rel="noopener noreferrer">
            {content.privacy.linkText}
          </Link>.
        </p>
      </div>
    </form>
  );
}
