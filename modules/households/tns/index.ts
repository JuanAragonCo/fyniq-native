import { profileTns } from "@/modules/profile/tns";
import { t } from "@juanaragon-co/transformer";

export const householdTns = {
  id: t.string('id'),
  name: t.string('name'),
  image: t.nullableString('image'),
  updatedAt: t.date('updatedAt'),
  members: t.array(t.object(profileTns, { key: 'user' }), {
    key: 'householdToUser'
  })
}
