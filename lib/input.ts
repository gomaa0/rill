/** Turns Arabic and Persian digits into 0-9 and drops everything that isn't a digit. */
export const cleanCode = (raw: string) => raw
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
  .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
  .replace(/\D/g, '');

export const cleanEmail = (raw: unknown) => {
  const email = String(raw ?? '').trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
};

export const cleanName = (raw: unknown, max: number) => {
  const name = String(raw ?? '').trim().replace(/\s+/g, ' ');
  return name && [...name].length <= max ? name : null;
};
