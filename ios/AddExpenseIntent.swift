//
//  AddExpenseIntent.swift
//  finiq
//
//  Created by Juan Aragon on 3/06/26.
//
import AppIntents

@available(iOS 18.0, *)
struct AddExpenseIntent : AppIntent {
  static var title: LocalizedStringResource = "Add Expense"
  static var description: LocalizedStringResource = "Adds an expense to your current household"
  
  @Parameter(title: "Amount")
  var amount: String
  
  @Parameter(title: "Name")
  var name: String
  
  func perform() async throws -> some IntentResult & OpensIntent {
    #if FYNIQ_DEV
    let base = "fyniq.mssnapps.com"
    #else
    let base = "fyniqapp.com"
    #endif
    let url = URL(string: "https://\(base)/auth/home/dashboard/main?amount=\(amount)&name=\(name)")!
    return .result(opensIntent: OpenURLIntent(url))
    
  }
}
