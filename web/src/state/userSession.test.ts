import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_USER, loadUserSession, saveUserSession, validatePasswordChange } from "./userSession.ts";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

describe("user session persistence", () => {
  it("returns the default logged-in user when storage has no saved state", () => {
    assert.deepEqual(loadUserSession(memoryStorage()), DEFAULT_USER);
  });

  it("persists login and logout transitions", () => {
    const store = memoryStorage();
    saveUserSession({ name: "值班员" }, store);
    assert.deepEqual(loadUserSession(store), { name: "值班员" });

    saveUserSession(null, store);
    assert.equal(loadUserSession(store), null);
  });

  it("falls back to default user on malformed JSON or throwing storage", () => {
    const broken = memoryStorage();
    broken.setItem("atmos.userSession.v1", "{bad-json");
    assert.deepEqual(loadUserSession(broken), DEFAULT_USER);

    const failing = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    assert.deepEqual(loadUserSession(failing), DEFAULT_USER);
    assert.doesNotThrow(() => saveUserSession({ name: "测试" }, failing));
  });
});

describe("password change validation", () => {
  it("rejects empty, short, unchanged, or mismatched passwords with concise messages", () => {
    const emptyOld = validatePasswordChange({ oldPassword: "", newPassword: "abcdef", confirmPassword: "abcdef" });
    assert.equal(emptyOld.ok, false);
    assert.equal(emptyOld.field, "oldPassword");

    const shortNew = validatePasswordChange({ oldPassword: "123456", newPassword: "123", confirmPassword: "123" });
    assert.equal(shortNew.ok, false);
    assert.equal(shortNew.field, "newPassword");

    const same = validatePasswordChange({ oldPassword: "abcdef", newPassword: "abcdef", confirmPassword: "abcdef" });
    assert.equal(same.ok, false);
    assert.equal(same.field, "newPassword");

    const mismatch = validatePasswordChange({ oldPassword: "abcdef", newPassword: "123456", confirmPassword: "123457" });
    assert.equal(mismatch.ok, false);
    assert.equal(mismatch.field, "confirmPassword");
    assert.ok(mismatch.message.length <= 20);
  });

  it("accepts a valid password update", () => {
    assert.deepEqual(
      validatePasswordChange({ oldPassword: "old123", newPassword: "new456", confirmPassword: "new456" }),
      { ok: true },
    );
  });
});
