import { HouseholdId } from "../models/household.model";

export const HOUSEHOLDS_Q_KEY = ['households-q-key'];
export const HOUSEHOLD_SUMMARY_Q_KEY = (id: HouseholdId) => [  'household-summary', id ]
export const HOUSEHOLD_CODE_Q_KEY = (code: string | null) => ['household-by-code', code]
