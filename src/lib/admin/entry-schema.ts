import * as z from "zod";

// The All Breed International CACIB Dog Show entry form (30 Nov 2026, from the club's paper form):
// step 1 the candidate (owner and handler), step 2 the dog. Shared by the form (src/components/
// entry/EntryForm.tsx) and the server, which checks every field again.

/** The show day: classes go by the dog's age on this day. */
export const SHOW_DAY = "2026-12-13";

export const showClasses = [
  { id: "minor-puppy", label: "Minor Puppy", ages: "6 to 9 months", from: 6, to: 9 },
  { id: "puppy", label: "Puppy", ages: "9 to 12 months", from: 9, to: 12 },
  { id: "junior", label: "Junior", ages: "12 to 18 months", from: 12, to: 18 },
  { id: "youth", label: "Youth", ages: "18 to 24 months", from: 18, to: 24 },
  { id: "open", label: "Open", ages: "24 months & above", from: 24, to: Infinity },
] as const;

export type ShowClassId = (typeof showClasses)[number]["id"];

export const classLabel = (id: string) => {
  const found = showClasses.find((item) => item.id === id);
  return found ? `${found.label} (${found.ages})` : id;
};

/** Whole months from `dob` (YYYY-MM-DD) to the show day; null for an invalid date. */
export function ageInMonths(dob: string) {
  const [y, m, d] = dob.split("-").map(Number);
  const [sy, sm, sd] = SHOW_DAY.split("-").map(Number);
  if (!y || !m || !d) return null;
  let months = (sy - y) * 12 + (sm - m);
  if (sd < d) months -= 1;
  return months;
}

/** The class for a date of birth on the show day; null when the dog is under 6 months (or the date is wrong). */
export function classForDob(dob: string): ShowClassId | null {
  const months = ageInMonths(dob);
  if (months === null || months < 6) return null;
  return showClasses.find((item) => months >= item.from && months < item.to)?.id ?? null;
}

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, message: string) => text(max).min(1, message);
const phone = (message: string) =>
  z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d][\d\s()-]{6,}$/, message);
const optionalPhone = z.union([z.literal(""), phone("Enter a valid mobile number")]);

export const candidateSchema = z.object({
  ownerName: required(120, "Enter the owner's name"),
  ownerMobile: phone("Enter a valid mobile number"),
  email: z.union([z.literal(""), z.string().trim().max(254).pipe(z.email("Enter a valid email"))]),
  address: required(300, "Enter the address"),
  handlerName: text(120),
  handlerMobile: optionalPhone,
});

export const dogSchema = z.object({
  dogName: required(120, "Enter the dog's name"),
  breed: required(120, "Enter the breed"),
  gender: z.enum(["male", "female"], "Choose the gender"),
  dob: z.iso.date("Enter the date of birth"),
  showClass: z.enum(showClasses.map((item) => item.id) as [ShowClassId, ...ShowClassId[]], "Choose the show class"),
  microchip: text(60),
  pk: text(60),
  sire: text(120),
  sireReg: text(60),
  dam: text(120),
  damReg: text(60),
  breeder: text(120),
  agree: z.literal(true, "Please confirm the details"),
});

export const entrySchema = z.object({ candidate: candidateSchema, dog: dogSchema });

export type CandidateInfo = z.infer<typeof candidateSchema>;
export type DogInfo = z.infer<typeof dogSchema>;
export type DogShowEntry = z.infer<typeof entrySchema>;
