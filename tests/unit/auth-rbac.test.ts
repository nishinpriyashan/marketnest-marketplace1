import { describe, expect, it } from "vitest";
import {
  loginSchema,
  registerSchema,
  sellerApplicationSchema,
} from "@/lib/validations/auth";
import {
  canAccessAdminDashboard,
  canAccessSellerDashboard,
  hasRole,
  isValidRoleAssignment,
} from "@/lib/permissions/rbac";

describe("auth validation schemas", () => {
  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({ email: "user@example.com", password: "Password1" })
        .success
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "bad-email", password: "123" }).success
    ).toBe(false);
  });

  it("rejects mismatched registration passwords", () => {
    const res = registerSchema.safeParse({
      displayName: "Kasun Perera",
      email: "kasun@example.com",
      phone: "+94771234567",
      password: "Password1",
      confirmPassword: "Password2",
    });
    expect(res.success).toBe(false);
  });

  it("validates seller application payload", () => {
    const valid = sellerApplicationSchema.safeParse({
      businessName: "Ceylon Tech Hub",
      businessType: "company",
      nicOrBrNumber: "PV0012345",
      phone: "+94771234567",
      email: "store@ceylontech.lk",
      address: "123 Galle Road",
      city: "Colombo",
      storeDescription: "Authorized electronics and laptop retailer in Colombo 03.",
    });
    expect(valid.success).toBe(true);
  });
});

describe("RBAC permissions", () => {
  it("enforces role access and blocks suspended users", () => {
    expect(
      canAccessSellerDashboard({ role: "customer", status: "active" })
    ).toBe(false);
    expect(
      canAccessSellerDashboard({ role: "seller", status: "active" })
    ).toBe(true);
    expect(
      canAccessSellerDashboard({ role: "seller", status: "suspended" })
    ).toBe(false);
    expect(
      canAccessAdminDashboard({ role: "seller", status: "active" })
    ).toBe(false);
    expect(
      canAccessAdminDashboard({ role: "admin", status: "active" })
    ).toBe(true);
    expect(
      hasRole({ role: "customer", status: "active" }, ["customer", "seller"])
    ).toBe(true);
  });

  it("allows only admins to assign roles", () => {
    expect(isValidRoleAssignment("customer", "admin")).toBe(false);
    expect(isValidRoleAssignment("seller", "admin")).toBe(false);
    expect(isValidRoleAssignment("admin", "seller")).toBe(true);
  });
});
