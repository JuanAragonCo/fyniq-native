#import "WalletInbox.h"
#import <React/RCTEventEmitter.h>
#import <sqlite3.h>

static NSString *const changed = @"WalletInboxChanged";
static NSString *const ownerKey = @"walletInboxOwner";

static NSError *inboxError(NSString *message) {
  return [NSError errorWithDomain:@"WalletInbox" code:1
                        userInfo:@{NSLocalizedDescriptionKey: message}];
}

// Each operation owns its connection. SQLite serializes writes from Shortcuts and React.
static NSArray *execute(const char *sql, NSArray<NSString *> *args, NSError **error) {
  NSURL *dir = [NSFileManager.defaultManager URLForDirectory:NSApplicationSupportDirectory
      inDomain:NSUserDomainMask appropriateForURL:nil create:YES error:error];
  if (!dir) return nil;
  NSURL *file = [dir URLByAppendingPathComponent:@"wallet.sqlite"];
  sqlite3 *db = NULL;
  sqlite3_stmt *stmt = NULL;
  NSMutableArray *rows = [NSMutableArray array];
  int status = sqlite3_open(file.fileSystemRepresentation, &db);
  if (status == SQLITE_OK) {
    sqlite3_busy_timeout(db, 3000);
    status = sqlite3_exec(db, "CREATE TABLE IF NOT EXISTS pending (id TEXT PRIMARY KEY, owner TEXT NOT NULL,"
        "amount TEXT NOT NULL, merchant TEXT NOT NULL, captured INTEGER NOT NULL)", NULL, NULL, NULL);
  }
  if (status == SQLITE_OK) status = sqlite3_prepare_v2(db, sql, -1, &stmt, NULL);
  for (int i = 0; status == SQLITE_OK && i < args.count; i++) {
    status = sqlite3_bind_text(stmt, i + 1, args[i].UTF8String, -1, SQLITE_TRANSIENT);
  }
  if (status == SQLITE_OK) {
    while ((status = sqlite3_step(stmt)) == SQLITE_ROW) {
      [rows addObject:@{@"id": @((const char *)sqlite3_column_text(stmt, 0)),
                        @"amount": @((const char *)sqlite3_column_text(stmt, 1)),
                        @"merchant": @((const char *)sqlite3_column_text(stmt, 2)),
                        @"capturedAt": @(sqlite3_column_int64(stmt, 3))}];
    }
  }
  sqlite3_finalize(stmt);
  sqlite3_close(db);
  if (status == SQLITE_DONE) return rows;
  if (error) *error = inboxError(@"Could not access Wallet expenses.");
  return nil;
}

BOOL RecordWalletExpense(NSString *amount, NSString *merchant, NSError **error) {
  NSString *owner = [NSUserDefaults.standardUserDefaults stringForKey:ownerKey];
  if (!owner.length) {
    if (error) *error = inboxError(@"Open Fyniq and sign in before recording expenses.");
    return NO;
  }
  NSString *timestamp = @((long long)(NSDate.date.timeIntervalSince1970 * 1000)).stringValue;
  if (!execute("INSERT INTO pending VALUES(?,?,?,?,?)",
               @[NSUUID.UUID.UUIDString, owner, amount, merchant, timestamp], error)) return NO;
  [NSNotificationCenter.defaultCenter postNotificationName:changed object:nil];
  return YES;
}

@interface WalletInbox : RCTEventEmitter
@end

@implementation WalletInbox
RCT_EXPORT_MODULE()
+ (BOOL)requiresMainQueueSetup { return NO; }
- (NSArray *)supportedEvents { return @[changed]; }
- (void)startObserving {
  [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(didCapture:) name:changed object:nil];
}
- (void)stopObserving {
  [NSNotificationCenter.defaultCenter removeObserver:self name:changed object:nil];
}
- (void)didCapture:(NSNotification *)notification {
  [self sendEventWithName:changed body:nil];
}

RCT_EXPORT_METHOD(setOwner:(NSString *)owner) {
  [NSUserDefaults.standardUserDefaults setObject:owner forKey:ownerKey];
}

RCT_EXPORT_METHOD(list:(NSString *)owner resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  NSError *error = nil;
  NSArray *rows = execute("SELECT id, amount, merchant, captured FROM pending WHERE owner=? ORDER BY captured,rowid",
                          @[owner], &error);
  if (rows) resolve(rows);
  else reject(@"wallet_read", error.localizedDescription, error);
}

RCT_EXPORT_METHOD(remove:(NSString *)owner identifier:(NSString *)identifier
                  resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  NSError *error = nil;
  if (execute("DELETE FROM pending WHERE owner=? AND id=?", @[owner, identifier], &error)) resolve(nil);
  else reject(@"wallet_remove", error.localizedDescription, error);
}
@end
