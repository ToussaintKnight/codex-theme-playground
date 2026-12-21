#import <AppKit/AppKit.h>
#import <WebKit/WebKit.h>
@interface Review:NSObject<WKNavigationDelegate,WKScriptMessageHandlerWithReply>
@property WKWebView *web;
@property NSString *script,*root;
@property NSMutableArray *bridge;
@property NSWindow *window;
@property int round;
@property BOOL outcomes;
@property int applyAttempt;
@end
@implementation Review
-(void)userContentController:(WKUserContentController *)c didReceiveScriptMessage:(WKScriptMessage *)message replyHandler:(void (^)(id, NSString*))reply {
  [self.bridge addObject:message.body];
  if(self.outcomes){
    NSString *op=message.body[@"op"];
    if([op isEqual:@"apply"]){
      self.applyAttempt++;
      if(self.applyAttempt==2){reply(@{@"error":@"test write failure"},nil);return;}
      if(self.applyAttempt>=3){reply(@{@"saved":@YES,@"message":@"已保存2 项设置，未更改其他配置。"},nil);return;}
    }
    if([op isEqual:@"restore"]){reply(@{@"saved":@YES,@"message":@"已恢复2 项设置，未更改其他配置。"},nil);return;}
  }
  reply(@{@"cancelled":@YES},nil);
}
-(void)webView:(WKWebView *)w didFailProvisionalNavigation:(WKNavigation *)n withError:(NSError *)e{NSLog(@"%@",e);exit(4);}
-(void)webView:(WKWebView *)w didFinishNavigation:(WKNavigation *)n{
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW,350*NSEC_PER_MSEC),dispatch_get_main_queue(),^{[self run];});
}
-(void)run{
  NSString *code=[NSString stringWithContentsOfFile:self.script encoding:NSUTF8StringEncoding error:NULL];
  [self.web callAsyncJavaScript:code arguments:@{@"round":@(self.round)} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id result,NSError *err){
    if(err){NSLog(@"%@: %@",err,err.userInfo);exit(3);}
    if(![result isKindOfClass:NSDictionary.class]){NSLog(@"Empty result");exit(5);}
    NSMutableDictionary *report=[result mutableCopy];report[@"bridge"]=self.bridge;
    NSData *data=[NSJSONSerialization dataWithJSONObject:report options:NSJSONWritingPrettyPrinted error:NULL];
    [data writeToFile:[NSString stringWithFormat:@"%@-%d.json",self.root,self.round] atomically:YES];
    if(report[@"reload"]){self.round++;[self.web reload];return;}
    WKSnapshotConfiguration *conf=[WKSnapshotConfiguration new];conf.snapshotWidth=@(self.web.bounds.size.width);
    [self.web takeSnapshotWithConfiguration:conf completionHandler:^(NSImage *snap,NSError *err){
      if(err||!snap){NSLog(@"Snapshot failed %@",err);exit(6);}
      NSBitmapImageRep *bits=[NSBitmapImageRep imageRepWithData:snap.TIFFRepresentation];
      [[bits representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:[self.root stringByAppendingString:@".png"] atomically:YES];
      printf("ok %ld x %ld\n",(long)bits.pixelsWide,(long)bits.pixelsHigh);exit(0);
    }];
  }];
}
@end
int main(int argc,char **argv){@autoreleasepool{
  if(argc<6)return 1;
  [NSApplication sharedApplication];[NSApp setActivationPolicy:NSApplicationActivationPolicyProhibited];
  Review *r=[Review new];r.script=@(argv[2]);r.root=@(argv[3]);r.bridge=[NSMutableArray array];r.outcomes=(argc==7 && !strcmp(argv[6],"--outcomes"));
  WKWebViewConfiguration *cfg=[WKWebViewConfiguration new];cfg.websiteDataStore=WKWebsiteDataStore.nonPersistentDataStore;
  [cfg.userContentController addScriptMessageHandlerWithReply:r contentWorld:WKContentWorld.pageWorld name:@"studio"];
  [cfg.userContentController addUserScript:[[WKUserScript alloc] initWithSource:@"window.__errors=[];window.addEventListener('error',e=>__errors.push(e.message+' '+e.lineno+' '+e.filename),true);window.addEventListener('unhandledrejection',e=>__errors.push(String(e.reason)))" injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
  NSRect f=NSMakeRect(0,0,atoi(argv[4]),atoi(argv[5]));
  r.window=[[NSWindow alloc] initWithContentRect:f styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
  r.web=[[WKWebView alloc] initWithFrame:f configuration:cfg];r.web.navigationDelegate=r;r.window.contentView=r.web;
  NSURL *url=[NSURL fileURLWithPath:@(argv[1])];[r.web loadFileURL:url allowingReadAccessToURL:url.URLByDeletingLastPathComponent];
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW,25*NSEC_PER_SEC),dispatch_get_main_queue(),^{NSLog(@"time limit");exit(7);});
  [NSApp run];[r self];
}return 0;}
