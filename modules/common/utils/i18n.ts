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
          lastPayment: 'Last payment',
          fixedPayments: 'Fixed Payments',
          recentPayments: 'Recent Payments',
          includeFixed: 'Include Fixed Payments',
          expiresInDays: 'Expires in {{days}} days',
          expiredDays: 'Expired {{days}} days ago',
          expiresToday: 'Expires today',
          payment: '{{category}} Payment'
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
        },
        profile: {
          editProfile: 'Edit Profile',
          yourFyniqLevel: 'Your Fyniq Level',
          youAreClose: 'You are getting close to the next level!',
          seeDetails: 'See Details',
          signOut: 'Sign Out',
          settings: {
            preferences: 'Preferences',
            limits: 'Limits',
            households: 'Households',
            notifications: 'Notifications',
            helpAndSupport: 'Help & Support',
          },
          households: {
            nMembers_one: '{{count}} member',
            nMembers_other: '{{count}} members',
            lastUpdated: 'Last updated: {{lastUpdated}}',
            addHousehold: 'Add a new household'
          },
          householdDetail: {
            create: 'Create',
            update: 'Update',
            amount: 'Amount',
            generalBalance: 'General Balance',
            detail: 'Details',
            members: 'Members',
            member: 'Member',
            settings: 'Settings',
            rename: 'Rename',
            inviteMember: 'Invite',
            cancel: 'Cancel',
            leaveHousehold: 'Leave Household',
            deleteHousehold: 'Delete Household',
            categories: 'Categories',
            createCategory: 'Create',
            deleteCategory: 'Delete',
            category: 'Category',
            categoryName: 'Name',
            limits: 'Limits',
            add: 'Add',
            addLimit: 'Add Limit',
            name: 'Name',
            invite: 'Invite',
            share: 'Share',
            copy: 'Copy',
          }
        }
      }
    }
  }
}).then(() => {
  console.log("translations loaded")
})
