//
//  AddExpenseIntent.swift
//  finiq
//
//  Created by Juan Aragon on 3/06/26.
//
import AppIntents
import Foundation

@available(iOS 18.0, *)
struct AddExpenseIntent : AppIntent {
  static var title: LocalizedStringResource = "Add Expense"
  static var description: LocalizedStringResource = "Saves a Wallet expense for review in Fyniq"
  
  @Parameter(title: "Amount")
  var amount: String
  
  @Parameter(title: "Name")
  var name: String?
  
  func perform() async throws -> some IntentResult {
    let value = try Self.parseAmount(amount)
    var error: NSError?
    guard RecordWalletExpense(value, name ?? "", &error) else {
      throw error ?? CocoaError(.fileWriteUnknown)
    }
    return .result()
  }

  static func parseAmount(_ input: String, locale: Locale = .current) throws -> String {
    let raw = input.trimmingCharacters(in: .whitespacesAndNewlines)
    let group = locale.groupingSeparator ?? ","
    let separator = locale.decimalSeparator ?? "."
    let grouping = NSRegularExpression.escapedPattern(for: group)
    let decimal = NSRegularExpression.escapedPattern(for: separator)
    let pattern = "^(?:[0-9]+|[0-9]{1,3}(?:\(grouping)[0-9]{3})+)(?:\(decimal)[0-9]+)?$"
    let normalized = raw.replacingOccurrences(of: group, with: "")
      .replacingOccurrences(of: separator, with: ".")
    guard raw.range(of: pattern, options: .regularExpression) != nil,
          let value = Decimal(string: normalized, locale: Locale(identifier: "en_US_POSIX")),
          value > 0, value <= 9_007_199_254_740_991 else {
      throw NSError(domain: "WalletInbox", code: 2,
                    userInfo: [NSLocalizedDescriptionKey: "Provide a positive Wallet amount."])
    }
    return NSDecimalNumber(decimal: value).stringValue
  }
}
