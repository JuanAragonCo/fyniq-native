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
        paymentCounter: {
          total: "Total"
        },
        listPayments: {
          listPayments: "List Payments",
          fetching: 'Fetching payments...',
          paymentsNotFound: "Payments not found",
          filters: {
            categories: 'Categories',
            search: 'Search payments',
            applyFilters: 'Apply Filters',
            fixedPayments: 'Fixed Payments',
            cancel: 'Cancel',
            resetFilters: 'Reset filters',
            disabled: "Disabled while filtering by fixed payments",
            filterBy: 'Filter By'
          }
        },
        common: {
          confirm: 'Confirm',
          cancel: 'Cancel',
          loading: 'Loading',
          dashboard: 'Dashboard',
          settings: 'Settings'
        },
        quickstart: {
          welcomeToFyniq: 'Welcome to Fyniq!',
          fyniqWillHelpYou: "Track your spending together with family, friends, or roommates.",
          toUseFyniq: "To get started, create your first Household.",
          householdsAre: "Households help you and your favorite people stay on top of shared spending.",
          getStarted: "Get started!"
        },
        createHousehold: {
          householdCreated: "Created!",
          householdCreatedDescription: "Your household was created successfully!",
          errorCreating: "Error creating a houshold",
          createHousehold: 'Create Household',
          chooseOne: 'Choose how you wish to start',
          createNew: 'Create',
          createANewHousehold: 'Lead a brand new household',
          joinExisting: 'Join',
          joinExistingHousehold: 'Became a member of a existing household',
          selectPicture: 'Select a household picture',
          tellUsAbout: 'Track what you spent together, in one place',
          uploadAPicture: 'Upload a picture of maximum 100MB',
          name: 'Name',
          lattesHousehold: 'Latte\'s household',
          pleaseSelect: 'Please select which days of the month you need to reset your household',
          resetDays: 'Reset Days'
        },
        dashboard: {
          salute: 'Good morning, {{firstName}}',
          totalCount: '{{count, currency(currency: USD; minimumFractionDigits:0)}}',
          totalSpent: 'Total spent',
          lastPayment: 'Last payment',
          fixedPayments: 'Fixed Payments',
          recentPayments: 'Recent Payments',
          includeFixed: 'Include Fixed Payments',
          includeFixedOn: 'Include fixed payments: On',
          includeFixedOff: 'Include fixed payments: Off',
          summaryOptions: 'Summary options',
          showRemainingToLimit: 'Show amount left to next limit',
          showTotalSpent: 'Show total spent',
          remainingToLimit: 'Left to next limit',
          overspent: 'Overspent',
          expiresInDays_one: 'Due tomorrow',
          expiresInDays_other: 'Due in {{count}} days',
          expiredDays_one: 'Due yesterday',
          expiredDays_other: 'Due {{count}} days ago',
          expiresToday: 'Expires today',
          payment: '{{category}} Payment',
          selectHousehold: 'Select Household',
          noRecentPayments: 'You don\'t have any recent payments',
          goToWebsite: 'Go to website',
          copyReference: 'Copy reference',
          refCopied: "Reference copied",
          copiedReference: 'Copied: {{reference}}',
          markAsPaid: "Mark as paid",
          today: 'Today:'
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
            payments: 'Payments',
            households: 'Households',
            notifications: 'Notifications',
            helpAndSupport: 'Help & Support',
            theme: {
              title: 'Theme',
              palette: 'Color palette',
              appearance: 'Appearance',
              light: 'Light',
              dark: 'Dark',
              system: 'System',
            },
          },
          households: {
            nMembers_one: '{{count}} member',
            nMembers_other: '{{count}} members',
            lastUpdated: 'Last updated: {{lastUpdated}}',
            addHousehold: 'Add a new household'
          },
          householdDetail: {
            youCannotLeave: 'You cannot leave a household you own',
            selectAtLeastOneDay: 'Select at least one day to continue',
            selectACategory: 'Select a which category the payment will use by default',
            url: 'URL',
            reference: 'Reference',
            save: 'Save',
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
            deleteHouseholdTitle: 'Delete "{{household}}"?',
            thisWillPermanently: 'This will permanently delete "{{household}}"',
            owner: 'Owner',
            fixedPayments: 'Fixed Payments',
            selectResetDays: 'Select payment days',
            selectOnWhichDays: 'Select which days you need to pay this again',
            leaveHouseholdTitle: 'Leave {{- household}}',
            leaveHouseholdDescription: 'If you leave this household, you will no longer have access to its records, are you sure to leave it now?',
            thereWasAnErrorLeaving: 'It was not possible to leave this household? Is this a kidnapping?',
            urlCopied: "URL Copied!",
            invitationCopied: "Invitation copied to your clipboard"
          },
        },
        join: {
          join: 'I want to join {{- household}}',
          joining: 'Joining...',
          youWereInvited: 'You\'ve got an invitation to join {{- household}}.',
          youCanStart: 'You can start managing your financials with your family and friends.',
          invalidCode: 'Oops, you followed in invalid link!',
          backToSafety: 'Back to safety!',
          cancel: 'Cancel, I\'ll do it later',
          thereWasAnError: 'There was an error while joining the household'
        },
        levelDescription: {
          experience: 'Experience',
          youGainExperience: 'Every action you take--registering payments, adding friends--earns you Experience Points (XP). As you collect XP, you\'ll progress towards the next level.',
          accept: 'Accept'
        },
        editProfile: {
          profile: 'Profile',
          save: 'Save'
        }
      }
    }
  }
}).then(() => {
  console.log("translations loaded")
})
