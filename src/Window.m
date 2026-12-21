#import <AppKit/AppKit.h>
#import <WebKit/WebKit.h>
#import <sys/file.h>
#import <unistd.h>
#import <sys/stat.h>
#import "identity.h"

static NSBundle *package;
static NSString *root;
static int lease;
static NSString *asset(NSString *s){return [package.resourcePath stringByAppendingPathComponent:s];}
static NSDictionary *failure(NSString *s){return @{@"error":s};}
static BOOL admitted(void){
  struct stat actual,expected;
  NSString *wanted=[root stringByAppendingPathComponent:@"Codex Theme Playground.app"];
  if (lstat(package.bundlePath.fileSystemRepresentation,&actual) || lstat(wanted.fileSystemRepresentation,&expected))return NO;
  if (!S_ISDIR(expected.st_mode)||actual.st_ino!=expected.st_ino||actual.st_dev!=expected.st_dev)return NO;
  NSString *active=[NSString stringWithContentsOfFile:[root stringByAppendingPathComponent:@".active"] encoding:NSUTF8StringEncoding error:NULL];
  return [active isEqualToString:BUILD_TAG];
}
static void receipt(NSString *phase){
  NSDictionary *item=@{@"build":BUILD_TAG,@"pid":@(getpid()),@"phase":phase,@"app":package.bundlePath};
  [[NSJSONSerialization dataWithJSONObject:item options:0 error:NULL] writeToFile:[root stringByAppendingPathComponent:@".runtime.json"] atomically:YES];
}
@interface Grip : NSView
@end
@implementation Grip
-(void)mouseDown:(NSEvent *)e {if(e.clickCount==2)[self.window zoom:nil];else [self.window performWindowDragWithEvent:e];}
@end

typedef void (^Reply)(id,NSString *);
@interface Host : NSObject<NSApplicationDelegate,NSWindowDelegate,WKNavigationDelegate,WKScriptMessageHandlerWithReply>
@property(strong) NSWindow *window;
@property(strong) WKWebView *web;
@property BOOL transaction;
@end
@implementation Host
-(void)applicationDidFinishLaunching:(NSNotification *)n {
  NSMenu *menu=[NSMenu new];NSMenuItem *app=[menu addItemWithTitle:@"Codex Theme Playground" action:nil keyEquivalent:@""];
  app.submenu=[NSMenu new];[app.submenu addItemWithTitle:@"隐藏 Codex Theme Playground" action:@selector(hide:) keyEquivalent:@"h"];
  [app.submenu addItemWithTitle:@"退出 Codex Theme Playground" action:@selector(terminate:) keyEquivalent:@"q"];
  NSMenuItem *edit=[menu addItemWithTitle:@"编辑" action:nil keyEquivalent:@""];
  edit.submenu=[[NSMenu alloc]initWithTitle:@"编辑"];
  [edit.submenu addItemWithTitle:@"剪切" action:@selector(cut:) keyEquivalent:@"x"];
  [edit.submenu addItemWithTitle:@"复制" action:@selector(copy:) keyEquivalent:@"c"];
  [edit.submenu addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
  [edit.submenu addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];
  NSMenuItem *win=[menu addItemWithTitle:@"窗口" action:nil keyEquivalent:@""];
  win.submenu=[[NSMenu alloc]initWithTitle:@"窗口"];
  [win.submenu addItemWithTitle:@"最小化" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
  [win.submenu addItemWithTitle:@"关闭" action:@selector(performClose:) keyEquivalent:@"w"];
  NSApp.mainMenu=menu;
  NSRect s=NSScreen.mainScreen.visibleFrame;
  NSRect f=NSMakeRect(0,0,MIN(1737,NSWidth(s)-46),MIN(1410,NSHeight(s)-44));
  NSWindowStyleMask style=NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskResizable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskFullSizeContentView;
  NSWindow *w=[[NSWindow alloc]initWithContentRect:f styleMask:style backing:NSBackingStoreBuffered defer:NO];self.window=w;
  w.delegate=self;w.title=@"Codex Theme Playground";w.titlebarAppearsTransparent=YES;w.titleVisibility=NSWindowTitleHidden;
  w.titlebarSeparatorStyle=NSTitlebarSeparatorStyleNone;w.toolbarStyle=NSWindowToolbarStyleUnifiedCompact;
  NSToolbar *bar=[[NSToolbar alloc]initWithIdentifier:@"DesignerHeader"];w.toolbar=bar;
  w.releasedWhenClosed=NO;w.minSize=NSMakeSize(640,510);w.backgroundColor=[NSColor colorWithSRGBRed:27./255 green:30./255 blue:17./255 alpha:1];
  [w center];[w setFrameAutosaveName:WINDOW_KEY];
  WKWebViewConfiguration *cfg=[WKWebViewConfiguration new];
#ifdef FIXTURE
  cfg.websiteDataStore=WKWebsiteDataStore.nonPersistentDataStore;
#endif
  [cfg.userContentController addScriptMessageHandlerWithReply:self contentWorld:WKContentWorld.pageWorld name:@"studio"];
  WKWebView *web=[[WKWebView alloc]initWithFrame:w.contentView.bounds configuration:cfg];self.web=web;
  web.navigationDelegate=self;web.autoresizingMask=NSViewWidthSizable|NSViewHeightSizable;web.allowsMagnification=NO;
  [w.contentView addSubview:web];
  Grip *grip=[[Grip alloc]initWithFrame:NSMakeRect(0,w.contentView.bounds.size.height-40,NSWidth(w.contentView.bounds),40)];
  grip.autoresizingMask=NSViewWidthSizable|NSViewMinYMargin;
  [w.contentView addSubview:grip];
  NSURL *page=[NSURL fileURLWithPath:asset(@"web/index.html")];
  [web loadFileURL:page allowingReadAccessToURL:page.URLByDeletingLastPathComponent];
#ifndef FIXTURE
  [w makeKeyAndOrderFront:nil];
#endif
  receipt(@"starting");
}
-(void)webView:(WKWebView *)web didFinishNavigation:(WKNavigation *)nav {
  [web evaluateJavaScript:@"document.body.dataset.ready==='true' && !!document.querySelector('#themeButton') && !!document.querySelector('[data-do=apply]')" completionHandler:^(id ok,NSError *err){if(err||![ok boolValue]){receipt(@"error");return;}
#ifdef FIXTURE
    NSString *action=@"state.mode='dark';state.dark.theme.accent='#667799';applyDialog();await commit(false);"
      "const saved=document.querySelector('#restartGuide')?.textContent.includes('⌘Q')&&document.querySelector('#heading').textContent==='主题已写入';"
      "const next=await request('read');applyDialog();await commit(true);"
      "return saved&&next.dark.theme.accent==='#667799'&&document.querySelector('#restartGuide')?.textContent.includes('完全退出')&&document.querySelector('#heading').textContent==='外观已恢复';";
    [web callAsyncJavaScript:action arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id passed,NSError *failure){
        if(failure)NSLog(@"fixture %@",failure.userInfo);
        receipt([passed boolValue]?@"ready":@"bridge-failed");
    }];
#else
    receipt(@"ready");
#endif
  }];
}
-(void)webView:(WKWebView *)web decidePolicyForNavigationAction:(WKNavigationAction *)a decisionHandler:(void (^)(WKNavigationActionPolicy))h{
  NSURL *url=a.request.URL;
  h(url.isFileURL&&[url.path isEqualToString:asset(@"web/index.html")]?WKNavigationActionPolicyAllow:WKNavigationActionPolicyCancel);
}
-(void)webViewWebContentProcessDidTerminate:(WKWebView *)w{receipt(@"reloading");[w reload];}
-(BOOL)windowShouldClose:(NSWindow *)w{return !self.transaction;}
-(NSApplicationTerminateReply)applicationShouldTerminate:(NSApplication *)s{return self.transaction?NSTerminateCancel:NSTerminateNow;}
-(BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app{return YES;}
-(void)applicationWillTerminate:(NSNotification *)n{receipt(@"stopped");}
-(BOOL)applicationShouldHandleReopen:(NSApplication *)app hasVisibleWindows:(BOOL)flag{
  [self.window makeKeyAndOrderFront:nil];return YES;
}
-(void)invoke:(NSDictionary *)q commit:(BOOL)commit completion:(void (^)(NSDictionary *))done{
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
    @autoreleasepool{
      NSDictionary *res=nil;
      @try{
        NSTask *task=[NSTask new];task.executableURL=[NSURL fileURLWithPath:@"/opt/homebrew/bin/python3"];
        #ifdef FIXTURE
        task.arguments=@[@"-B",asset(@"fixture_driver.py"),commit?@"commit":@"inspect"];
#else
        task.arguments=@[@"-I",@"-B",asset(@"transfer.py"),commit?@"commit":@"inspect"];
#endif
        task.environment=@{@"HOME":NSHomeDirectory(),@"PATH":@"/usr/bin:/bin",@"TMPDIR":NSTemporaryDirectory()};
        task.currentDirectoryURL=[NSURL fileURLWithPath:package.resourcePath];
        NSPipe *input=[NSPipe pipe],*output=[NSPipe pipe];
        task.standardInput=input;task.standardOutput=output;task.standardError=NSFileHandle.fileHandleWithNullDevice;
        NSError *error=nil;
        if([task launchAndReturnError:&error]){
          [input.fileHandleForWriting writeData:[NSJSONSerialization dataWithJSONObject:q options:0 error:NULL]];
          [input.fileHandleForWriting closeFile];
          NSData *result=[output.fileHandleForReading readDataToEndOfFile];[task waitUntilExit];
          if(result.length&&task.terminationStatus==0)res=[NSJSONSerialization JSONObjectWithData:result options:0 error:NULL];
        }
      }@catch(NSException *e){}
      NSDictionary *answer=[res isKindOfClass:NSDictionary.class]?res:failure(@"无法调用本机配置助手。请改用复制主题码。");
      dispatch_async(dispatch_get_main_queue(),^{done(answer);});
    }
  });
}
-(void)userContentController:(WKUserContentController *)c didReceiveScriptMessage:(WKScriptMessage *)msg replyHandler:(Reply)reply{
#ifdef FIXTURE
  if(![@[@"read",@"apply",@"restore"] containsObject:msg.body[@"op"]]){reply(failure(@"隔离验收"),nil);return;}
#endif
  if(!admitted()||!msg.frameInfo.isMainFrame||![msg.webView.URL.path isEqualToString:asset(@"web/index.html")]||![msg.body isKindOfClass:NSDictionary.class]){reply(nil,@"非法来源");return;}
  NSDictionary *q=msg.body;NSString *op=q[@"op"];
  if([op isEqual:@"copy"]){
    NSString *text=q[@"text"];
    if(![text isKindOfClass:NSString.class]||text.length>50000||(![text hasPrefix:@"codex-theme-v1:"]&&![text hasPrefix:@"const theme"])){reply(nil,@"无效主题码");return;}
    NSPasteboard *board=NSPasteboard.generalPasteboard;[board clearContents];BOOL ok=[board setString:text forType:NSPasteboardTypeString];
    reply(ok?@{}:failure(@"剪贴板不可用。"),nil);return;
  }
  if([op isEqual:@"settings"]){
    NSURL *url=[NSURL URLWithString:@"codex://settings"];
    NSURL *app=[NSWorkspace.sharedWorkspace URLForApplicationToOpenURL:url];
    BOOL ok=[app.path isEqualToString:@"/Applications/ChatGPT.app"]&&[NSWorkspace.sharedWorkspace openURL:url];
    reply(ok?@{}:failure(@"请手动打开 ChatGPT → Settings → Appearance。"),nil);return;
  }
  if(![@[@"apply",@"restore",@"read"] containsObject:op]||self.transaction||[NSJSONSerialization dataWithJSONObject:q options:0 error:NULL].length>65536){reply(failure(@"操作不可用，请检查输入。"),nil);return;}
  self.transaction=YES;
  [self invoke:q commit:NO completion:^(NSDictionary *result){
    if([op isEqual:@"read"]||!result[@"stamp"]||result[@"error"]){self.transaction=NO;reply(result,nil);return;}
#ifdef FIXTURE
    NSMutableDictionary *fixture=[q mutableCopy];fixture[@"stamp"]=result[@"stamp"];
    [self invoke:fixture commit:YES completion:^(NSDictionary *ack){self.transaction=NO;reply(ack,nil);}];return;
#endif
    NSAlert *alert=[NSAlert new];BOOL restore=[op isEqual:@"restore"];
    alert.messageText=restore?@"恢复上一次应用前的外观？":@"将这份主题应用到本机 ChatGPT？";
    alert.informativeText=[result[@"summary"] stringByAppendingString:@"\n\n只保存以上项目，写入前备份。保存后请切回 Codex（ChatGPT 桌面端），按 ⌘Q 完全退出，再重新打开，主题才会生效。"];
    [alert addButtonWithTitle:restore?@"恢复设置":@"确认应用"];[alert addButtonWithTitle:@"取消"];
    [alert beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse answer){
      if(answer!=NSAlertFirstButtonReturn||!admitted()){self.transaction=NO;reply(@{@"cancelled":@YES},nil);return;}
      NSMutableDictionary *final=[q mutableCopy];final[@"stamp"]=result[@"stamp"];
      [self invoke:final commit:YES completion:^(NSDictionary *ack){self.transaction=NO;reply(ack,nil);}];
    }];
  }];
}
@end
int main(int argc,char **argv){@autoreleasepool {
  package=NSBundle.mainBundle;root=APP_ROOT;
  if(!admitted())return 72;
  lease=open([[root stringByAppendingPathComponent:@".runtime.lock"] fileSystemRepresentation],O_CREAT|O_RDWR|O_CLOEXEC,0600);
  if(lease<0||flock(lease,LOCK_EX|LOCK_NB))return 73;
  if(!admitted())return 72;
  [NSApplication sharedApplication];
#ifdef FIXTURE
  [NSApp setActivationPolicy:NSApplicationActivationPolicyProhibited];
#else
  [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
#endif
  Host *host=[Host new];NSApp.delegate=host;[NSApp run];[host self];
}return 0;}
