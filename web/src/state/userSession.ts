export interface UserProfile {
  name: string;
  avatarUrl?: string;
}

export interface PasswordChangeInput {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type PasswordValidationResult =
  | { ok: true }
  | { ok: false; field: keyof PasswordChangeInput; message: string };

export const DEFAULT_USER: Readonly<UserProfile> = Object.freeze({
  name: "管理员",
});

const STORAGE_KEY = "atmos.userSession.v1";
const LOGGED_OUT_SENTINEL = "logged_out";
export const MIN_PASSWORD_LENGTH = 6;

interface SimpleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): SimpleStorage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

export function loadUserSession(storage: SimpleStorage | null = defaultStorage()): UserProfile | null {
  if (!storage) return { ...DEFAULT_USER };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return { ...DEFAULT_USER };
    if (raw === LOGGED_OUT_SENTINEL) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile> | null;
    const name = typeof parsed?.name === "string" ? parsed.name.trim() : "";
    if (!name) return { ...DEFAULT_USER };
    const avatarUrl = typeof parsed?.avatarUrl === "string" && parsed.avatarUrl.trim() ? parsed.avatarUrl.trim() : undefined;
    return avatarUrl ? { name, avatarUrl } : { name };
  } catch {
    return { ...DEFAULT_USER };
  }
}

export function saveUserSession(
  user: UserProfile | null,
  storage: SimpleStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    if (!user) {
      storage.setItem(STORAGE_KEY, LOGGED_OUT_SENTINEL);
      return;
    }
    const name = user.name.trim();
    if (!name) return;
    const payload: UserProfile = user.avatarUrl?.trim() ? { name, avatarUrl: user.avatarUrl.trim() } : { name };
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore disabled storage
  }
}

export function validatePasswordChange(input: PasswordChangeInput): PasswordValidationResult {
  if (!input.oldPassword.trim()) {
    return { ok: false, field: "oldPassword", message: "请输入原密码" };
  }
  if (!input.newPassword.trim()) {
    return { ok: false, field: "newPassword", message: "请输入新密码" };
  }
  if (input.newPassword.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, field: "newPassword", message: `新密码至少 ${MIN_PASSWORD_LENGTH} 位` };
  }
  if (input.newPassword === input.oldPassword) {
    return { ok: false, field: "newPassword", message: "新密码不能与原密码相同" };
  }
  if (!input.confirmPassword.trim()) {
    return { ok: false, field: "confirmPassword", message: "请再次输入新密码" };
  }
  if (input.confirmPassword !== input.newPassword) {
    return { ok: false, field: "confirmPassword", message: "两次输入的新密码不一致" };
  }
  return { ok: true };
}
