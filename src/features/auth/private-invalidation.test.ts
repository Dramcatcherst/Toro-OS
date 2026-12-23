import { expect, it } from "vitest";
import { parsePrivateInvalidation } from "./private-view-guard";
it("accepts only recognized invalidation kinds", () => {
  expect(parsePrivateInvalidation("context:100:abc-123", 100)).toEqual({ kind: "context", at: 100 });
  expect(parsePrivateInvalidation("logout:99:abc", 100)).toEqual({ kind: "logout", at: 99 });
});
it.each([null, "", "context:101:abc", "logout:0:abc", "login:99:abc", "context:99:", "context:99:abc!", "logout:9999999999999999:abc"])("rejects malformed or future signal %s", value => {
  expect(parsePrivateInvalidation(value, 100)).toBeNull();
});
it("rejects invalid reference clocks", () => {
  expect(parsePrivateInvalidation("logout:99:abc", NaN)).toBeNull();
});
