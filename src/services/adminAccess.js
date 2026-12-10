const allowedAdminEmails = new Set([
  "rkcharanraj835@gmail.com",
  "gnanavelv123@gmail.com",
]);

export function isAllowedAdmin(user) {
  const email = user?.email?.trim().toLowerCase();
  return Boolean(user?.emailVerified && email && allowedAdminEmails.has(email));
}
