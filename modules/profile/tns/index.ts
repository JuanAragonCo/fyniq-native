import { t } from "@juanaragon-co/transformer";

export const profileTns = {
  id: t.string('id'),
  firstName: t.string('firstName'),
  lastName: t.string('lastName'),
  email: t.string('email'),
  createdAt: t.date('createdAt'),
  updatedAt: t.date('updatedAt'),
}
