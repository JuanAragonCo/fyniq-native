import { Redirect } from "expo-router";
import '@formatjs/intl-pluralrules/polyfill-force.js';
import '@formatjs/intl-pluralrules/locale-data/en.js';

export default function Entry() {
  return (
    <Redirect href="/auth/home/dashboard/main" />
  );

}
