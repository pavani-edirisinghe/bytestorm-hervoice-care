export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isStrongPatientPassword(password: string): boolean {
  return password.length >= 8 && /\d/.test(password);
}

export function isStrongDoctorPassword(password: string): boolean {
  return password.length >= 10 && /\d/.test(password) && /[A-Za-z]/.test(password);
}

/**
 * Builds the scannable QR Visit Pass URL pointing explicitly to the Doctor Web
 * portal (`/doctor/scan-code?t=...`) so native Android patients never embed
 * their own Capacitor loopback origin in clinician QR passes.
 */
export function buildDoctorScanPassUrl(
  doctorWebBaseUrl: string,
  token: string,
): string {
  const cleanBase = doctorWebBaseUrl.trim().replace(/\/$/, "");
  return `${cleanBase}/doctor/scan-code?t=${encodeURIComponent(token.trim())}`;
}

export function buildConsultationWsUrl(
  apiBaseUrl: string,
  appointmentId: string,
): string {
  const cleanBase = apiBaseUrl.trim().replace(/\/$/, "");
  const url = new URL(cleanBase);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/ws/consultations";
  url.search = `?appointmentId=${encodeURIComponent(appointmentId)}`;
  return url.toString();
}
