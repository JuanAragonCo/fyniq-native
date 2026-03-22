import { profileTns } from "@/modules/profile/tns";
import { t } from "@juanaragon-co/transformer";

export const memberTns = {
  profile: t.object(profileTns, {key: 'user'}),
  inviteCode: t.string('inviteCode'),
  isOwner: t.boolean('isOwner')
}

export const householdTns = {
  id: t.string('id'),
  name: t.string('name'),
  image: t.nullableString('image'),
  updatedAt: t.date('updatedAt'),
  members: t.array(t.object(memberTns), {
    key: 'householdToUser',
    defaultValue: []
  })
}

