#import <CommonCrypto/CommonDigest.h>
#import <React/RCTReloadCommand.h>
#import <FyniqSpec/FyniqSpec.h>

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
  NSLog(@"[BundleUpdate] ios.getState:start");
  NSUserDefaults *defaults = NSUserDefaults.standardUserDefaults;
  NSString *slot = [defaults stringForKey:@"bundleUpdate.activeSlot"];
  NSString *path = slot ? [defaults stringForKey:[@"bundleUpdate.path." stringByAppendingString:slot]] : nil;
  NSNumber *version = slot ? [defaults objectForKey:[@"bundleUpdate.version." stringByAppendingString:slot]] : nil;
  if (path && slot && [NSFileManager.defaultManager fileExistsAtPath:path]) {
    NSLog(@"[BundleUpdate] ios.getState:resolve slot=%@ version=%@ path=%@", slot, version ?: @0, path);
    resolve(@{@"slot": slot, @"version": version ?: @0});
  } else {
    NSLog(@"[BundleUpdate] ios.getState:resolve embedded slot=%@ path=%@", slot ?: @"(nil)", path ?: @"(nil)");
    resolve(@{@"slot": @"embedded", @"version": @0});
  }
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

- (void)activate:(NSString *)slot path:(NSString *)uri version:(double)version resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  NSString *path = [uri hasPrefix:@"file://"] ? [NSURL URLWithString:uri].path : uri;
  NSLog(@"[BundleUpdate] ios.activate:start slot=%@ uri=%@ path=%@ version=%.0f", slot, uri, path, version);
  if (![NSFileManager.defaultManager fileExistsAtPath:path]) {
    NSLog(@"[BundleUpdate] ios.activate:missing-bundle path=%@", path);
    reject(@"bundle_missing", @"Verified bundle file is missing", nil);
    return;
  }
  NSUserDefaults *defaults = NSUserDefaults.standardUserDefaults;
  [defaults setObject:path forKey:[@"bundleUpdate.path." stringByAppendingString:slot]];
  [defaults setObject:@(version) forKey:[@"bundleUpdate.version." stringByAppendingString:slot]];
  [defaults setObject:slot forKey:@"bundleUpdate.activeSlot"];
  BOOL saved = [defaults synchronize];
  NSLog(@"[BundleUpdate] ios.activate:state-saved success=%d slot=%@ version=%.0f", saved, slot, version);
  resolve(nil);
  NSLog(@"[BundleUpdate] ios.activate:promise-resolved; scheduling React reload");
  dispatch_async(dispatch_get_main_queue(), ^{
    NSLog(@"[BundleUpdate] ios.activate:reload-start");
    RCTTriggerReloadCommandListeners(@"Activate downloaded JavaScript bundle");
  });
}
@end
