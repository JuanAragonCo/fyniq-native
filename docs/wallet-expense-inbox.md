# Wallet expense review on iPhone for phone and Watch triggers

A successful Add Expense shortcut run records one pending expense. The user reviews it on iPhone. Only payments passed to the shortcut are in scope. The app cannot infer missed runs from this flow.

## 1. Configure and validate the Wallet automation

After installing the native build, sign in and open the dashboard once to register the account. On iPhone, create a personal automation in Shortcuts. Choose [Transaction → When I Tap](https://support.apple.com/en-euro/guide/shortcuts/apd65c67538a/ios), select the desired Wallet cards and choose Run Immediately. Pass the numeric transaction amount in the phone’s locale without a currency symbol and merchant to Fyniq's Add Expense action, directly or through the existing shortcut. Verify the available fields and amount format. Allow a missing merchant to be filled in during review.

The event is a selected card tap. Do not assume settlement or coverage of online purchases. Test actual taps with each device while Fyniq is terminated, the phone is locked and the phone is disconnected then reconnected. Record separately whether the automation fires, the intent runs and a row appears.

## 2. Capture locally without opening the app

- Keep the intent identity and amount and name parameters in ios/AddExpenseIntent.swift and registration in ios/ExpenseShortcuts.swift. Replace OpenURLIntent with a native write and plain success result. Surface invalid inputs and write failures to Shortcuts.
- Use one SQLite database via ios/finiq/WalletInbox.m in the iOS app's Application Support directory. The app-hosted intent writes directly without React Native running. The app reads the same database. An App Group would only be needed for a separate local extension and cannot sync devices. Keep dev and production separate.

- Store UUID, decimal amount as canonical text, merchant, capturedAt, trigger source if known and account scope. Validate positive amounts using the input locale. Assume household currency until currency is supplied. Use capture time as the payment date unless the automation supplies transaction time.
- Mirror the signed-in account identifier to native storage. Hide other accounts' rows. Require account setup before capture if scope is unavailable. Confirm the active household in the review prompt before submitting.
- Expose list(owner) and remove(owner, id) through the WalletInbox React Native bridge, plus a change event after commit. Delete resolved expense data transactionally. Never deduplicate by merchant or amount.

## 3. Verify Apple Watch payment coverage

The Watch is the payment device. The user should never have to launch a shortcut manually. Verify that paying with the selected card on Watch triggers the iPhone automation and delivers the payment fields. If so, use the same iPhone write path. No companion app or cross-device database is required.

If the automation never fires, storage cannot recover the missing event. Document that configuration as unsupported and keep manual payment entry available. If the automation fires but the intent fails, investigate input mapping and locked-device execution before changing storage.

## 4. Inspect the existing app before drafting any UI

Before drafting a component, mockup or layout, walk through the running iOS app. Open a confirmation sheet in household settings and the dashboard’s Add Payment sheet. Inspect both themes, action order, typography, spacing, currency and date formatting, transitions, backdrop taps and swipe dismissal. Document the patterns to reuse and any gaps before proposing the Wallet review UI.

Source inspection identified these starting points for the walkthrough.

- Compare components/common/confirm-sheet/confirm-sheet.tsx with its household settings callers. ConfirmSheet uses Large and P typography, a primary Button, a ghost secondary action, translated labels, loading feedback and accessible errors.
- ConfirmSheet currently routes both Cancel and modal dismissal to onCancel. Ignore permanently removes a row, while dismissal defers review. Keep those handlers separate. Consider composing components/common/common-sheet/common-sheet.tsx with the existing controls if ConfirmSheet cannot express both behaviors safely.
- Follow the existing theme tokens, localization and payment formatting. Check the handoff to components/home/add-payment-sheet/add-payment-sheet.tsx so the review closes before the payment sheet opens.

## 5. Review on iPhone

- After authentication and household selection, refresh on cold launch, foreground and native arrival while active. Wait for dashboard focus and idle sheets. Serialize prompts and recheck on focus. Show the oldest first with merchant, amount, date, household and remaining count.
- Ignore deletes that row and advances. Create uses setPrePayment and opens AddPaymentSheet in components/home/index.tsx once ready. Replace the shortcut's timer and merchant-based processedPayments tracking. Preserve unrelated manual entry and legacy link handling separately.
- In components/home/add-payment-sheet/add-payment-sheet.tsx pass the captured date and await successful creation via mutateAsync exposed from modules/payments/hooks/mutations/add-payment.ts. Disable repeat submits. Resolve only that ID after success, reset the draft and advance after sheet dismissal. Keep existing manual payment defaults.
- On cancellation or prompt dismissal keep the row and defer review until next foreground. On save failure keep the draft available for retry. If cleanup fails after success, retry cleanup only. Verify backend idempotency support and use the capture UUID as request key if supported. Without server deduplication a crash between save and cleanup can lead to duplicate submission.

## 6. Acceptance tests

Compare the review flow with the inspected screens in light and dark mode. Verify large text, long merchant names, localized amounts, VoiceOver action labels and focus during the sheet transition. Confirm that only an explicit Ignore action discards an unsaved payment.

Automate parsing, persistence across relaunch, repeated purchases at one merchant, repeated reads after Ignore or Create, account isolation, concurrent arrivals, cancellation, failed submission and manual entry regression. On paired devices verify locked capture, disconnected triggers and delayed delivery, terminated phone app, arrival during review and multiple queued payments. Confirm one review per delivered ID and no payment on Ignore.
