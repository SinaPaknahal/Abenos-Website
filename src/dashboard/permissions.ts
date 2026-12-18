export const rolePermissions = {
  SUPER_ADMIN: ["products", "seo", "finance", "staff", "audit", "journal", "paymentGateways", "orderPayments"],
  PRODUCT_SUPPORT: ["products", "paymentGateways", "orderPayments"],
  SEO_SPECIALIST: ["seo", "journal"],
  CUSTOMER: [],
} as const;
export type Role = keyof typeof rolePermissions;
export type Permission = (typeof rolePermissions.SUPER_ADMIN)[number];
export const can = (role: Role, permission: Permission) =>
  (rolePermissions[role] as readonly Permission[]).includes(permission);
export const roleLabels: Record<Role, string> = {
  SUPER_ADMIN: "مدیر ارشد", PRODUCT_SUPPORT: "پشتیبان محصول", SEO_SPECIALIST: "متخصص سئو", CUSTOMER: "مشتری",
};
