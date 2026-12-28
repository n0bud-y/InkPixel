// An event registration (28 Dec 2026): the free-entry form on an event's page (first:
// /events/dar-e-nijaat-abdullah-mall). One check shared by the form and the server, which checks every
// field again. Plain functions, not zod, to keep the event page's JavaScript small.

export type RegistrationFields = {
  name: string;
  email: string;
  /** Optional: empty when not given. Pakistani mobiles as 03001234567, others as +<country
   *  code><number>. */
  phone: string;
  /** How many family members are coming, the person registering included. */
  people: number;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationFields, string>>;

/** It's a family show: no tickets for one person. */
export const PEOPLE_MIN = 2;
export const PEOPLE_MAX = 20;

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
  const givenPhone = text(input.phone);
  const phone = givenPhone ? normalizePhone(givenPhone) : "";
  const email = text(input.email);
  const people = Number(input.people);

  if (name.length < 2 || name.length > 120) errors.name = "Enter your full name";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Enter a valid email";
  if (phone === null) errors.phone = "Enter a valid mobile number, or leave it empty";
  if (!Number.isInteger(people) || people < PEOPLE_MIN || people > PEOPLE_MAX) errors.people = "Choose how many family members are coming";

  if (phone === null || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name, email, phone, people } };
}
