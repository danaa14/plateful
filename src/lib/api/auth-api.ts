import { mockDelay } from "@/lib/api/mock-api";

export async function loginMock() {
  await mockDelay(700);
  return { ok: true };
}

export async function signupMock() {
  await mockDelay(900);
  return { ok: true };
}
