import { use } from 'i18next'
import { initReactI18next } from 'react-i18next';

// eslint-disable-next-line react-hooks/rules-of-hooks -- this is not a hook
use(
  initReactI18next
).init({
  lng: 'en',
  debug: true,
  ns: ['common'],
  defaultNS: 'common',
  resources: {
    en: {
      common: {
        dashboard: {
          salute: 'Good morning, {{firstName}}',
          totalCount: '{{count, currency(currency: USD; minimumFractionDigits:0)}}',
          lastPayment: 'Last payment: {{name}} - {{amount, currency(currency: USD;minimumFractionDigits: 0)}}',
          fixedPayments: 'Fixed Payments',
          recentPayments: 'Recent Payments',
          includeFixed: 'Include Fixed Payments',
          expiresInDays: 'Expires in {{days}} days',
          expiredDays: 'Expired {{days}} days ago',
          expiresToday: 'Expires today'
        },
        login: {
          keepControl: 'Keep control of your household\'s financials',
          email: 'Email',
          password: 'Password',
          logIn: 'Log in',
          loading: 'Loading...',
          wrongPasswordError: 'Email or password are incorrect',
          invalidEmailError: 'Enter a valid email address',
          emptyPasswordError: 'Enter your password'
        },
        paymentCard: {
          paymentName: 'Pago',
          registerMovement: 'Register movement',
          amount: '{{amount, currency(USD)}}',
          add: 'Add',
          cancel: 'Cancel'
        }
      }
    }
  }
}).then(() => {
  console.log("translations loaded")
})
