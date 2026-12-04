"use client";

import { useState, type ReactNode } from "react";
import { sheen } from "@/components/events/styles";
import {
  ageInMonths,
  candidateSchema,
  classForDob,
  classLabel,
  dogSchema,
  showClasses,
  type CandidateInfo,
  type DogInfo,
} from "@/lib/admin/entry-schema";
import { submitEntry } from "@/lib/admin/submit-entry";
import { EntryNotice, type EntryPass } from "./EntryNotice";

type Errors = Record<string, string | undefined>;
type DogDraft = Omit<DogInfo, "gender" | "showClass" | "agree"> & { gender: string; showClass: string; agree: boolean };

const input =
  "mt-1.5 block w-full rounded-xl border border-primary/15 bg-white px-4 py-3 text-[15px] text-primary outline-none transition duration-200 placeholder:text-primary/35 hover:border-primary/30 focus:border-crimson/70 focus:ring-4 focus:ring-crimson/10 aria-invalid:border-crimson";

const emptyCandidate: CandidateInfo = { ownerName: "", ownerMobile: "", email: "", address: "", handlerName: "", handlerMobile: "" };
const emptyDog: DogDraft = {
  dogName: "",
  breed: "",
  gender: "",
  dob: "",
  showClass: "",
  microchip: "",
  pk: "",
  sire: "",
  sireReg: "",
  dam: "",
  damReg: "",
  breeder: "",
  agree: false,
};

const errorsOf = (issues: { path: PropertyKey[]; message: string }[]) => {
  const found: Errors = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    found[key] ??= issue.message;
  }
  return found;
};

// The dog-show entry form behind a client's one-time link (/entry/<token>): two steps, 1. the
// candidate (owner and handler), 2. the dog, then it is sent (submitEntry). Each step is checked
// before moving on; the show class is filled in from the date of birth (the dog's age on the show
// day) until the client picks one. Once sent, the thank-you notice replaces the form.
export function EntryForm({ token }: { token: string }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [candidate, setCandidate] = useState<CandidateInfo>(emptyCandidate);
  const [dog, setDog] = useState<DogDraft>(emptyDog);
  const [sameHandler, setSameHandler] = useState(true);
  const [classPicked, setClassPicked] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<"sent" | "used" | "missing" | "failed" | null>(null);
  const [pass, setPass] = useState<EntryPass>();

  if (result === "sent")
    return (
      <EntryNotice
        tone="success"
        title="Thank you, your entry is in!"
        text="We've received your entry form. Our team will contact you on WhatsApp with the next steps."
        pass={pass}
      />
    );
  if (result === "used") return <EntryNotice tone="info" title="This form was already submitted" text="An entry has already been sent with this link. Contact us if you need to change anything." />;
  if (result === "missing") return <EntryNotice tone="info" title="This link is no longer valid" text="Ask us for a new entry form link." />;

  const setC = (key: keyof CandidateInfo, value: string) => {
    setCandidate((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const setD = <K extends keyof DogDraft>(key: K, value: DogDraft[K]) => {
    setDog((current) => {
      const next = { ...current, [key]: value };
      if (key === "dob" && !classPicked) next.showClass = classForDob(String(value)) ?? "";
      return next;
    });
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const candidateValue = (): CandidateInfo =>
    sameHandler ? { ...candidate, handlerName: "", handlerMobile: "" } : candidate;

  const focusFirst = (found: Errors) => {
    const first = Object.keys(found).find((key) => found[key]);
    if (first) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
  };

  const next = () => {
    const parsed = candidateSchema.safeParse(candidateValue());
    if (!parsed.success) {
      const found = errorsOf(parsed.error.issues);
      setErrors(found);
      focusFirst(found);
      return;
    }
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    if (sending) return;
    const candidateParsed = candidateSchema.safeParse(candidateValue());
    if (!candidateParsed.success) {
      setStep(1);
      setErrors(errorsOf(candidateParsed.error.issues));
      return;
    }
    const dogParsed = dogSchema.safeParse(dog);
    if (!dogParsed.success) {
      const found = errorsOf(dogParsed.error.issues);
      setErrors(found);
      focusFirst(found);
      return;
    }
    setSending(true);
    const response = await submitEntry(token, { candidate: candidateParsed.data, dog: dogParsed.data }).catch(() => null);
    setSending(false);
    if (!response) return setResult("failed");
    if (response.ok) {
      const sent = { candidate: candidateParsed.data, dog: dogParsed.data };
      setPass({
        leadId: response.leadId,
        details: {
          passNo: response.passNo,
          dogName: sent.dog.dogName,
          breed: sent.dog.breed,
          showClass: classLabel(sent.dog.showClass),
          owner: sent.candidate.handlerName ? `${sent.candidate.ownerName} / ${sent.candidate.handlerName}` : sent.candidate.ownerName,
        },
      });
      return setResult("sent");
    }
    setResult(response.reason === "used" ? "used" : response.reason === "missing" ? "missing" : "failed");
  };

  const months = dog.dob ? ageInMonths(dog.dob) : null;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (step === 1) next();
        else void submit();
      }}
      className="overflow-hidden rounded-[1.75rem] bg-light text-primary shadow-[0_40px_120px_-30px_rgb(0_0_0_/_0.7)]"
    >
      {/* Steps. */}
      <ol className="grid grid-cols-2 border-b border-primary/10">
        {[
          { n: 1, label: "Candidate info" },
          { n: 2, label: "Dog info" },
        ].map(({ n, label }) => {
          const active = step === n;
          const done = step > n;
          return (
            <li key={n} aria-current={active ? "step" : undefined} className="relative flex items-center gap-3 px-5 py-4 sm:px-8 sm:py-5">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-bold transition ${
                  active || done ? "bg-brand-gradient-reverse text-white shadow-[0_10px_24px_-10px_rgb(250_97_67_/_0.8)]" : "bg-primary/[0.06] text-primary/45"
                }`}
              >
                {done ? "✓" : n}
              </span>
              <span>
                <span className="block font-mono text-[10px] tracking-[0.16em] text-primary/45 uppercase">Step {n} of 2</span>
                <span className={`block font-display text-[15px] font-semibold sm:text-[17px] ${active || done ? "text-primary" : "text-primary/45"}`}>{label}</span>
              </span>
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[3px] origin-left bg-brand-gradient-reverse transition-transform duration-500 ${active || done ? "scale-x-100" : "scale-x-0"}`}
              />
            </li>
          );
        })}
      </ol>

      <div className="px-5 py-7 sm:px-8 sm:py-9">
        {step === 1 ? (
          <div key="step-1" className="motion-safe:animate-rise">
            <StepTitle title="Candidate information" text="The dog's owner, and who will handle the dog in the ring." />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Owner's full name" name="ownerName" required error={errors.ownerName} className="sm:col-span-2">
                <input name="ownerName" autoComplete="name" value={candidate.ownerName} onChange={(e) => setC("ownerName", e.target.value)} className={input} aria-invalid={Boolean(errors.ownerName)} />
              </Field>
              <Field label="Mobile number" name="ownerMobile" required error={errors.ownerMobile}>
                <input name="ownerMobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" value={candidate.ownerMobile} onChange={(e) => setC("ownerMobile", e.target.value)} className={input} aria-invalid={Boolean(errors.ownerMobile)} />
              </Field>
              <Field label="Email" name="email" error={errors.email}>
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={candidate.email} onChange={(e) => setC("email", e.target.value)} className={input} aria-invalid={Boolean(errors.email)} />
              </Field>
              <Field label="Address" name="address" required error={errors.address} className="sm:col-span-2">
                <textarea name="address" rows={2} autoComplete="street-address" value={candidate.address} onChange={(e) => setC("address", e.target.value)} className={`${input} resize-none`} aria-invalid={Boolean(errors.address)} />
              </Field>
            </div>

            <div className="mt-7 rounded-2xl bg-white p-5 ring-1 ring-primary/10">
              <p className="font-display text-[16px] font-semibold">Person with the dog (handler)</p>
              <label className="mt-3 flex cursor-pointer items-center gap-3 text-[14px] text-primary/75">
                <input type="checkbox" checked={sameHandler} onChange={(e) => setSameHandler(e.target.checked)} className="size-5 accent-crimson" />
                The owner will handle the dog
              </label>
              {!sameHandler && (
                <div className="mt-4 grid gap-5 sm:grid-cols-2 motion-safe:animate-rise">
                  <Field label="Handler's name" name="handlerName" error={errors.handlerName}>
                    <input name="handlerName" value={candidate.handlerName} onChange={(e) => setC("handlerName", e.target.value)} className={input} />
                  </Field>
                  <Field label="Handler's mobile" name="handlerMobile" error={errors.handlerMobile}>
                    <input name="handlerMobile" type="tel" inputMode="tel" value={candidate.handlerMobile} onChange={(e) => setC("handlerMobile", e.target.value)} className={input} aria-invalid={Boolean(errors.handlerMobile)} />
                  </Field>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div key="step-2" className="motion-safe:animate-rise">
            <StepTitle title="Dog information" text="As on the dog's pedigree / registration papers." />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Dog's name" name="dogName" required error={errors.dogName}>
                <input name="dogName" value={dog.dogName} onChange={(e) => setD("dogName", e.target.value)} className={input} aria-invalid={Boolean(errors.dogName)} />
              </Field>
              <Field label="Breed" name="breed" required error={errors.breed}>
                <input name="breed" placeholder="e.g. German Shepherd" value={dog.breed} onChange={(e) => setD("breed", e.target.value)} className={input} aria-invalid={Boolean(errors.breed)} />
              </Field>
              <Field label="Gender" name="gender" required error={errors.gender} as="fieldset">
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  {(["male", "female"] as const).map((value) => (
                    <label
                      key={value}
                      className="flex cursor-pointer items-center justify-center rounded-xl border border-primary/15 bg-white px-4 py-3 text-[15px] font-medium capitalize transition hover:border-coral/50 has-[:checked]:border-coral has-[:checked]:bg-coral/[0.06] has-[:checked]:text-crimson has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-crimson/15"
                    >
                      <input type="radio" name="gender" value={value} checked={dog.gender === value} onChange={() => setD("gender", value)} className="sr-only" />
                      {value}
                    </label>
                  ))}
                </div>
              </Field>
              <Field label="Date of birth" name="dob" required error={errors.dob}>
                <input name="dob" type="date" max={new Date().toISOString().slice(0, 10)} value={dog.dob} onChange={(e) => setD("dob", e.target.value)} className={input} aria-invalid={Boolean(errors.dob)} />
                {months !== null && (
                  <span className={`mt-1.5 block text-[12px] ${months < 6 ? "text-crimson" : "text-primary/55"}`}>
                    {months < 6 ? "Dogs must be at least 6 months old on the show day." : `${months} months old on the show day.`}
                  </span>
                )}
              </Field>

              <Field label="Show class" name="showClass" required error={errors.showClass} as="fieldset" className="sm:col-span-2">
                <span className="block text-[12px] text-primary/55">Age counted on the day of the show (13 December 2026).</span>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                  {showClasses.map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer flex-col rounded-xl border border-primary/15 bg-white px-4 py-3 transition hover:-translate-y-0.5 hover:border-coral/50 has-[:checked]:border-coral has-[:checked]:ring-2 has-[:checked]:ring-coral/25 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-crimson/15"
                    >
                      <input
                        type="radio"
                        name="showClass"
                        value={item.id}
                        checked={dog.showClass === item.id}
                        onChange={() => {
                          setClassPicked(true);
                          setD("showClass", item.id);
                        }}
                        className="sr-only"
                      />
                      <span className="text-[15px] font-semibold">{item.label}</span>
                      <span className="text-[12px] text-primary/55">{item.ages}</span>
                    </label>
                  ))}
                </div>
              </Field>

              <Field label="Microchip / tattoo no." name="microchip">
                <input name="microchip" value={dog.microchip} onChange={(e) => setD("microchip", e.target.value)} className={input} />
              </Field>
              <Field label="PK no." name="pk">
                <input name="pk" value={dog.pk} onChange={(e) => setD("pk", e.target.value)} className={input} />
              </Field>
              <Field label="Sire" name="sire">
                <input name="sire" value={dog.sire} onChange={(e) => setD("sire", e.target.value)} className={input} />
              </Field>
              <Field label="Sire reg. no." name="sireReg">
                <input name="sireReg" value={dog.sireReg} onChange={(e) => setD("sireReg", e.target.value)} className={input} />
              </Field>
              <Field label="Dam" name="dam">
                <input name="dam" value={dog.dam} onChange={(e) => setD("dam", e.target.value)} className={input} />
              </Field>
              <Field label="Dam reg. no." name="damReg">
                <input name="damReg" value={dog.damReg} onChange={(e) => setD("damReg", e.target.value)} className={input} />
              </Field>
              <Field label="Breeder" name="breeder" className="sm:col-span-2">
                <input name="breeder" value={dog.breeder} onChange={(e) => setD("breeder", e.target.value)} className={input} />
              </Field>
            </div>

            <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 text-[14px] leading-relaxed text-primary/75 ring-1 ring-primary/10 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-crimson/15">
              <input name="agree" type="checkbox" checked={dog.agree} onChange={(e) => setD("agree", e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-crimson" aria-invalid={Boolean(errors.agree)} />
              <span>
                I confirm these details are correct, and I (the owner) and the handler agree to the show&apos;s rules.
                {errors.agree && <span className="mt-1 block text-[13px] font-medium text-crimson">{errors.agree}</span>}
              </span>
            </label>
          </div>
        )}

        {result === "failed" && (
          <p role="alert" className="mt-6 rounded-xl bg-crimson/[0.07] px-4 py-3 text-[14px] text-crimson">
            Your form couldn&apos;t be sent. Check your connection and try again.
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {step === 2 ? (
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setStep(1);
              }}
              className="h-12 rounded-full border border-primary/15 px-6 text-[15px] font-medium text-primary/75 transition hover:border-primary/35 hover:text-primary"
            >
              ← Back
            </button>
          ) : (
            <span className="text-[13px] text-primary/50">* Required</span>
          )}
          <button
            type="submit"
            disabled={sending}
            className={`h-13 rounded-full bg-brand-gradient-reverse px-8 text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgb(201_29_76_/_0.8)] disabled:opacity-60 ${sheen}`}
          >
            {step === 1 ? "Next: Dog info →" : sending ? "Sending…" : "Submit entry"}
          </button>
        </div>
      </div>
    </form>
  );
}

function StepTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-[clamp(1.35rem,2.4vw,1.75rem)] leading-tight font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1 text-[14px] text-primary/60">{text}</p>
    </div>
  );
}

function Field({
  label,
  name,
  required = false,
  error,
  className,
  as = "label",
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  className?: string;
  as?: "label" | "fieldset";
  children: ReactNode;
}) {
  const title = (
    <span className="text-[13px] font-semibold text-primary/80">
      {label}
      {required && <span className="text-crimson"> *</span>}
    </span>
  );
  const message = error && (
    <span id={`${name}-error`} className="mt-1.5 block text-[13px] font-medium text-crimson">
      {error}
    </span>
  );
  if (as === "fieldset") {
    return (
      <fieldset className={className}>
        <legend>{title}</legend>
        {children}
        {message}
      </fieldset>
    );
  }
  return (
    <label className={`block ${className ?? ""}`}>
      {title}
      {children}
      {message}
    </label>
  );
}
