import { profileTns } from "@/modules/profile/tns";
import { t } from "@juanaragon-co/transformer";

export const memberTns = {
  profile: t.object(profileTns, {key: 'profile'}),
  inviteCode: t.nullableString('inviteCode'),
  isOwner: t.boolean('isOwner')
}

export const shortHouseholdTns = {
  id: t.string('id'),
  name: t.string('name'),
  image: t.nullableString('image'),
  updatedAt: t.date('updatedAt'),
  lastExecution: t.date('lastExecution')
}

export const householdTns = {
  ...shortHouseholdTns,
  members: t.array(t.object(memberTns), {
    key: 'users',
    defaultValue: []
  })
}

