#import <CommonCrypto/CommonDigest.h>
#import <React/RCTReloadCommand.h>
#import <FyniqSpec/FyniqSpec.h>

// Expose only the Swift verifier's @objc entry point to this Objective-C++ module.
@interface BundleSignatureVerifier : NSObject
+ (NSDictionary *)activeSlotState;
+ (nullable NSNumber *)verify:(NSString *)json slot:(nullable NSString *)slot
                          uri:(nullable NSString *)uri error:(NSError **)error;
@end

static dispatch_queue_t verificationQueue() {
  static dispatch_queue_t queue;
  static dispatch_once_t once;
  dispatch_once(&once, ^{
    queue = dispatch_queue_create("fyniq.bundle.verification", DISPATCH_QUEUE_SERIAL);
  });
  return queue;
}

@interface BundleUpdater : NSObject <NativeBundleUpdaterSpec>
@end

@implementation BundleUpdater
RCT_EXPORT_MODULE(NativeBundleUpdater)

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeBundleUpdaterSpecJSI>(params);
}

- (void)getState:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  dispatch_async(verificationQueue(), ^{
    resolve([BundleSignatureVerifier activeSlotState]);
  });
}

- (void)sha256:(NSString *)uri resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  NSString *path = [uri hasPrefix:@"file://"] ? [NSURL URLWithString:uri].path : uri;
  NSLog(@"[BundleUpdate] ios.sha256:start uri=%@ path=%@", uri, path);
  NSInputStream *stream = [NSInputStream inputStreamWithFileAtPath:path];
  if (!stream) {
    NSLog(@"[BundleUpdate] ios.sha256:missing path=%@", path);
    reject(@"bundle_missing", @"Bundle file not found", nil);
    return;
  }
  [stream open];
  CC_SHA256_CTX context;
  CC_SHA256_Init(&context);
  uint8_t buffer[64 * 1024];
  NSInteger count;
  while ((count = [stream read:buffer maxLength:sizeof(buffer)]) > 0) CC_SHA256_Update(&context, buffer, (CC_LONG)count);
  [stream close];
  if (count < 0) {
    NSLog(@"[BundleUpdate] ios.sha256:read-failed path=%@", path);
    reject(@"bundle_read_failed", @"Could not read bundle file", nil);
    return;
  }
  unsigned char digest[CC_SHA256_DIGEST_LENGTH];
  CC_SHA256_Final(digest, &context);
  NSMutableString *hash = [NSMutableString stringWithCapacity:CC_SHA256_DIGEST_LENGTH * 2];
  for (NSUInteger i = 0; i < CC_SHA256_DIGEST_LENGTH; i++) [hash appendFormat:@"%02x", digest[i]];
  NSLog(@"[BundleUpdate] ios.sha256:complete path=%@ hash=%@", path, hash);
  resolve(hash);
}

- (void)verifyManifest:(NSString *)json resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  dispatch_async(verificationQueue(), ^{
    NSError *error = nil;
    if (![BundleSignatureVerifier verify:json slot:nil uri:nil error:&error]) {
      reject(error.domain, error.localizedDescription, error);
      return;
    }
    resolve(nil);
  });
}

- (void)activate:(NSString *)slot path:(NSString *)uri manifestJson:(NSString *)json resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  dispatch_async(verificationQueue(), ^{
    NSUserDefaults *defaults = NSUserDefaults.standardUserDefaults;
    if ([slot isEqualToString:[defaults stringForKey:@"bundleUpdate.activeSlot"]]) {
      reject(@"bundle_slot_invalid", @"Cannot replace the active slot", nil);
      return;
    }
    NSError *error = nil;
    NSNumber *version = [BundleSignatureVerifier verify:json slot:slot uri:uri error:&error];
    if (!version) {
      reject(error.domain, error.localizedDescription, error);
      return;
    }
    [defaults setObject:[NSURL URLWithString:uri].path forKey:[@"bundleUpdate.path." stringByAppendingString:slot]];
    [defaults setObject:version forKey:[@"bundleUpdate.version." stringByAppendingString:slot]];
    [defaults setObject:slot forKey:@"bundleUpdate.activeSlot"];
    resolve(nil);
    dispatch_async(dispatch_get_main_queue(), ^{
      RCTTriggerReloadCommandListeners(@"Activate downloaded JavaScript bundle");
    });
  });
}
@end
