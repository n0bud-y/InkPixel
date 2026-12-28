// An event registration (28 Dec 2026): the free-entry form on an event's page (first:
// /events/dar-e-nijaat-abdullah-mall). One check shared by the form and the server, which checks every
// field again. Plain functions, not zod, to keep the event page's JavaScript small.

export type RegistrationFields = {
  name: string;
  /** Pakistani mobiles as 03001234567, others as +<country code><number>. */
  phone: string;
  /** The family's city, as they write it. Empty for registrations from before the form asked
   *  (29 Dec 2026). */
  city: string;
  /** Optional: empty when not given. */
  email: string;
  /** How many family members are coming, the person registering included. */
  people: number;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationFields, string>>;

/** The form's list starts at 1 (project head, 29 Dec 2026), though the page says at least two. */
export const PEOPLE_MIN = 1;
export const PEOPLE_MAX = 20;

/** "1 family member", "4 family members". */
export const familyMembers = (people: number) => `${people} family member${people === 1 ? "" : "s"}`;

/** A phone number in one form (so the sheet is easy to search and call from); null if it isn't one. */
export function normalizePhone(input: string) {
  const digits = input.replace(/[\s().-]/g, "");
  const mobile = /^(?:\+92|0092|92|0)?(3\d{9})$/.exec(digits);
  if (mobile) return `0${mobile[1]}`;
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "");

export function checkRegistration(
  input: Partial<Record<keyof RegistrationFields, unknown>>,
): { ok: true; data: RegistrationFields } | { ok: false; errors: RegistrationErrors } {
  const errors: RegistrationErrors = {};
  const name = text(input.name);
  const phone = normalizePhone(text(input.phone));
  const city = text(input.city);
  const email = text(input.email);
  const people = Number(input.people);

  if (name.length < 2 || name.length > 120) errors.name = "Enter your full name";
  if (!phone) errors.phone = "Enter a valid mobile number, e.g. 0300 1234567";
  // Missing altogether (not just empty): sent by a page opened before the form had this field.
  if (input.city !== undefined && (city.length < 2 || city.length > 80)) errors.city = "Enter your city";
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.email = "Enter a valid email, or leave it empty";
  if (!Number.isInteger(people) || people < PEOPLE_MIN || people > PEOPLE_MAX) errors.people = "Choose how many family members are coming";

  if (!phone || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name, phone, city, email, people } };
}
