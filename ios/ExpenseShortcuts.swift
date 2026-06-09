//
//  ExpenseShortcuts.swift
//  finiq
//
//  Created by Juan Aragon on 3/06/26.
//
import AppIntents

@available(iOS 18.0, *)
struct ExpenseShortcuts : AppShortcutsProvider {
  static var appShortcuts : [AppShortcut] {
    AppShortcut(
      intent: AddExpenseIntent(),
      phrases: ["Add expense in \(.applicationName)"],
      shortTitle: "Add Expense",
    )
  }
}
