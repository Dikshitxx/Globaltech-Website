"use client";

import Script from "next/script";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_LIMIT = 2 * 1024 * 1024;

function Field({ label, children }) {
  return <label className="grid gap-1.5 text-sm font-semibold text-[#24364D]">{label}{children}</label>;
}

export default function TestimonialSubmissionForm({ originTag, captcha }) {
  const captchaRef = useRef(null);
  const avatarInputRef = useRef(null);
  const companyLogoInputRef = useRef(null);
  const widgetId = useRef(null);
  const submittingRef = useRef(false);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [companyLogoFile, setCompanyLogoFile] = useState(null);
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState("");
  const [uploadedCompanyLogoUrl, setUploadedCompanyLogoUrl] = useState("");
  const [uploadingField, setUploadingField] = useState("");
  const avatarPreview = useMemo(() => avatarFile ? URL.createObjectURL(avatarFile) : "", [avatarFile]);
  const companyLogoPreview = useMemo(() => companyLogoFile ? URL.createObjectURL(companyLogoFile) : "", [companyLogoFile]);
  useEffect(() => () => [avatarPreview, companyLogoPreview].forEach((preview) => preview && URL.revokeObjectURL(preview)), [avatarPreview, companyLogoPreview]);
  const scriptSrc = captcha.version === "v3"
    ? `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(captcha.siteKey)}`
    : "https://www.google.com/recaptcha/api.js?render=explicit";

  function captchaReady() {
    if (!captcha.enabled || captcha.version !== "v2" || !captchaRef.current || widgetId.current !== null) return;
    window.grecaptcha?.ready(() => {
      widgetId.current = window.grecaptcha.render(captchaRef.current, {
        sitekey: captcha.siteKey,
        callback: setToken,
        "expired-callback": () => setToken(""),
      });
    });
  }

  async function submit(event) {
    const formElement = event.currentTarget;
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      let captchaToken = token;
      if (captcha.enabled && captcha.version === "v3") {
        if (!window.grecaptcha) throw new Error("CAPTCHA is still loading. Please try again.");
        captchaToken = await new Promise((resolve) => window.grecaptcha.ready(() => window.grecaptcha.execute(captcha.siteKey, { action: "testimonial_submit" }).then(resolve)));
      }
      const form = new FormData(formElement);
      let avatarUrl = uploadedAvatarUrl;
      let companyLogo = uploadedCompanyLogoUrl;
      if (avatarFile && !avatarUrl) {
        setUploadingField("Your photo");
        avatarUrl = await uploadTestimonialImage(avatarFile, "avatar");
        setUploadedAvatarUrl(avatarUrl);
      }
      if (companyLogoFile && !companyLogo) {
        setUploadingField("Company logo");
        companyLogo = await uploadTestimonialImage(companyLogoFile, "companyLogo");
        setUploadedCompanyLogoUrl(companyLogo);
      }
      setUploadingField("");
      const response = await fetch("/api/v1/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          clientName: form.get("clientName"),
          position: form.get("position"),
          company: form.get("company"),
          quote: form.get("quote"),
          avatarUrl,
          companyLogo,
          originTag,
          website: form.get("website"),
          captchaToken,
          consent: form.get("consent") === "yes",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to submit your testimonial.");
      setSubmitted(true);
      setToken("");
      setAvatarFile(null);
      setCompanyLogoFile(null);
      setUploadedAvatarUrl("");
      setUploadedCompanyLogoUrl("");
      if (avatarInputRef.current) avatarInputRef.current.value = "";
      if (companyLogoInputRef.current) companyLogoInputRef.current.value = "";
      if (captcha.enabled && captcha.version === "v2" && widgetId.current !== null) window.grecaptcha?.reset(widgetId.current);
    } catch (requestError) {
      setMessage(requestError.message || "Unable to submit your testimonial.");
      setError(true);
    } finally {
      setUploadingField("");
      submittingRef.current = false;
      setBusy(false);
    }
  }

  async function uploadTestimonialImage(file, field) {
    const response = await fetch(`/api/v1/testimonials/avatar?field=${field}`, {
      method: "POST",
      headers: { "Content-Type": file.type },
      cache: "no-store",
      body: file,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Unable to upload this image.");
    return result.url;
  }

  function selectImage(event, setFile, setUploadedUrl) {
    const file = event.target.files?.[0] || null;
    setUploadedUrl("");
    if (file && !AVATAR_TYPES.includes(file.type)) {
      event.target.value = "";
      setFile(null);
      setMessage("Choose a JPEG, PNG or WebP image.");
      setError(true);
      return;
    }
    if (file && file.size > AVATAR_LIMIT) {
      event.target.value = "";
      setFile(null);
      setMessage("Choose an image no larger than 2 MB.");
      setError(true);
      return;
    }
    setFile(file);
    setMessage("");
    setError(false);
  }

  function removeImage(field) {
    if (field === "avatar") {
      setAvatarFile(null);
      setUploadedAvatarUrl("");
      if (avatarInputRef.current) avatarInputRef.current.value = "";
      return;
    }
    setCompanyLogoFile(null);
    setUploadedCompanyLogoUrl("");
    if (companyLogoInputRef.current) companyLogoInputRef.current.value = "";
  }

  if (submitted) {
    return (
      <section aria-labelledby="testimonial-submitted-title" className="grid justify-items-start gap-4 rounded-2xl border border-[#DCE7F3] bg-white p-6 shadow-[0_12px_36px_rgba(15,39,70,0.06)] sm:p-8" role="status">
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-[#E8F6EE] text-[#167A45]">
          <svg fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="24"><path d="m5 12 4 4L19 6" /></svg>
        </span>
        <h2 className="m-0 text-2xl font-bold tracking-[-0.03em] text-[#111827]" id="testimonial-submitted-title">Thank you for sharing your experience!</h2>
        <p className="m-0 max-w-2xl text-sm leading-6 text-[#52647D]">Your testimonial has been submitted successfully and is awaiting review by our team. Once approved, it may appear on our website.</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF]" href="/">Return to homepage</a>
          <a className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#CBD8E6] px-5 text-sm font-semibold text-[#24364D] no-underline hover:bg-[#F4F8FC] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href="/testimonials">View testimonials</a>
        </div>
      </section>
    );
  }

  return (
    <form className="grid gap-5 rounded-2xl border border-[#DCE7F3] bg-white p-5 shadow-[0_12px_36px_rgba(15,39,70,0.06)] sm:p-7" onSubmit={submit}>
      {captcha.enabled && <Script id="testimonial-recaptcha" src={scriptSrc} strategy="afterInteractive" onReady={captchaReady} />}
      <Field label="Your name" name="clientName"><input className="min-h-11 rounded-lg border border-[#CBD8E6] px-3 font-normal" name="clientName" maxLength={191} autoComplete="name" required /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Role or position (optional)" name="position"><input className="min-h-11 rounded-lg border border-[#CBD8E6] px-3 font-normal" name="position" maxLength={191} autoComplete="organization-title" /></Field>
        <Field label="Company / organization" name="company"><input className="min-h-11 rounded-lg border border-[#CBD8E6] px-3 font-normal" name="company" maxLength={191} autoComplete="organization" required /></Field>
      </div>
      <Field label="Your testimonial" name="quote"><textarea className="rounded-lg border border-[#CBD8E6] px-3 py-2 font-normal leading-6" name="quote" rows={6} minLength={10} maxLength={5000} required /></Field>
      <Field label="Your photo (optional)"><input ref={avatarInputRef} className="min-h-11 rounded-lg border border-[#CBD8E6] px-3 py-2 font-normal file:mr-3 file:rounded-md file:border-0 file:bg-[#EAF3FF] file:px-3 file:py-1 file:font-semibold file:text-[#087BEE]" type="file" name="avatarFile" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectImage(event, setAvatarFile, setUploadedAvatarUrl)} />
        {avatarFile && <span className="flex items-center gap-3 text-xs font-normal text-[#52647D]">
          {avatarPreview && <Image alt="Selected avatar preview" className="h-10 w-10 rounded-full object-cover" height={40} src={avatarPreview} unoptimized width={40} />}
          <span className="min-w-0 flex-1 truncate">{avatarFile.name}</span>
          <button className="font-semibold text-[#087BEE] underline" type="button" onClick={() => removeImage("avatar")}>Remove</button>
        </span>}
        <span className="text-xs font-normal text-[#64748B]">JPEG, PNG or WebP, up to 2 MB.</span>
      </Field>
      <Field label="Company logo (optional)"><input ref={companyLogoInputRef} className="min-h-11 rounded-lg border border-[#CBD8E6] px-3 py-2 font-normal file:mr-3 file:rounded-md file:border-0 file:bg-[#EAF3FF] file:px-3 file:py-1 file:font-semibold file:text-[#087BEE]" type="file" name="companyLogoFile" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectImage(event, setCompanyLogoFile, setUploadedCompanyLogoUrl)} />
        {companyLogoFile && <span className="flex items-center gap-3 text-xs font-normal text-[#52647D]">
          {companyLogoPreview && <Image alt="Selected company logo preview" className="h-10 w-[72px] rounded-md bg-white object-contain" height={40} src={companyLogoPreview} unoptimized width={72} />}
          <span className="min-w-0 flex-1 truncate">{companyLogoFile.name}</span>
          <button className="font-semibold text-[#087BEE] underline" type="button" onClick={() => removeImage("companyLogo")}>Remove</button>
        </span>}
        <span className="text-xs font-normal text-[#64748B]">JPEG, PNG or WebP, up to 2 MB.</span>
      </Field>
      <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" tabIndex={-1}>Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
      <label className="flex items-start gap-2 text-sm font-normal leading-6 text-[#52647D]"><input className="mt-1" type="checkbox" name="consent" value="yes" required /><span>I confirm I have permission to share this testimonial and understand it may be published after review.</span></label>
      {captcha.enabled && captcha.version === "v2" && <div ref={captchaRef} />}
      {message && <p className={`m-0 text-sm ${error ? "text-red-700" : "text-emerald-700"}`} role={error ? "alert" : "status"}>{message}</p>}
      <button className="inline-flex min-h-11 w-fit items-center justify-center rounded-full bg-[#087BEE] px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={busy}>{busy ? uploadingField ? `Uploading ${uploadingField}…` : "Submitting…" : "Submit testimonial"}</button>
    </form>
  );
}
