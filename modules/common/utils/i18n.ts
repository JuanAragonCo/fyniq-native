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
        colors: {
          green: 'Green', blue: 'Blue', amber: 'Amber', orange: 'Orange', purple: 'Purple',
          violet: 'Violet', lime: 'Lime', pink: 'Pink', red: 'Red', teal: 'Teal',
          slate: 'Slate', brown: 'Brown', custom: 'Custom color'
        },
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
          back: "Back",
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
            preferences: 'Preferences',
            household: 'Household',
            actions: 'Household actions',
            spending: 'Spending',
            total: 'Total spent',
            retry: 'Try again',
            unavailable: 'Couldn’t load household information.',
            failed: 'Couldn’t complete this action. Please try again.',
            noInvite: 'An invitation link is unavailable for this household.',
            scan: 'Scan this code to join {{- household}}, or share an invitation link.',
            monthly: 'Monthly · {{days}}',
            monthlyFixed: 'Monthly fixed payments',
            lastReset: 'Last reset {{date}}',
            scheduled: '{{count}} scheduled',
            people_one: '{{count}} person',
            people_other: '{{count}} people',
            monthlyFixedUnavailable: 'Monthly fixed payment total unavailable',
            addPayment: 'Add fixed payment',
            editPayment: 'Edit fixed payment',
            editLimit: 'Edit limit',
            editCategory: 'Edit category',
            deleteLimit: 'Delete limit',
            deletePayment: 'Delete fixed payment',
            remove: 'Remove “{{- name}}” from this household? This can’t be undone.',
            color: 'Color',
            emptyLimits: 'No limits yet',
            emptyCategories: 'No categories yet',
            emptyPayments: 'No fixed payments yet',
            limitCount_one: '{{count}} limit',
            limitCount_other: '{{count}} limits',
            categoryCount_one: '{{count}} category',
            categoryCount_other: '{{count}} categories',
            paymentCount_one: '{{count}} payment',
            paymentCount_other: '{{count}} payments',
            memberCount_one: '{{count}} member',
            memberCount_other: '{{count}} members',
            required: 'Choose a category to continue.',
            close: 'Close',
            deleteExplanation: 'Deleting this household permanently removes its data for all members.',
            leaveExplanation: 'You’ll need a new invitation to access this household again.',
            selectAtLeastOneDay: 'Select at least one day to continue',
            selectACategory: 'Choose a default category for this payment.',
            url: 'URL',
            reference: 'Reference',
            save: 'Save',
            create: 'Create',
            update: 'Save changes',
            amount: 'Amount',
            generalBalance: 'General Balance',
            detail: 'Details',
            members: 'Members',
            member: 'Member',
            settings: 'Settings',
            rename: 'Rename household',
            inviteMember: 'Invite member',
            cancel: 'Cancel',
            leaveHousehold: 'Leave household',
            deleteHousehold: 'Delete household',
            categories: 'Categories',
            createCategory: 'Create category',
            deleteCategory: 'Delete category',
            category: 'Category',
            categoryName: 'Name',
            limits: 'Limits',
            add: 'Add',
            addLimit: 'Add limit',
            name: 'Name',
            invite: 'Invite member',
            share: 'Share invitation',
            copy: 'Copy link',
            deleteHouseholdTitle: 'Delete {{- household}}?',
            thisWillPermanently: 'Permanently delete {{- household}} and its data for everyone? This can’t be undone.',
            owner: 'Owner',
            fixedPayments: 'Fixed payments',
            selectResetDays: 'Payment days',
            selectOnWhichDays: 'Select one or more days each month.',
            leaveHouseholdTitle: 'Leave {{- household}}?',
            leaveHouseholdDescription: 'You’ll lose access to this household and its payments. You’ll need a new invitation to return.',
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
