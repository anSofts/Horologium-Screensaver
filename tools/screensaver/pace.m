#import <ScreenSaver/ScreenSaver.h>
#import <objc/runtime.h>
#import <WebKit/WebKit.h>
// pace <saver> <calibre> <fps> <seconds>: pictures that reach the view of the real module at full screen size, preferences in memory.
@interface Mem : NSObject @property(nonatomic,strong) NSData *data; @end
@implementation Mem - (BOOL)synchronize{return YES;} - (NSData*)dataForKey:(NSString*)k{return self.data;} - (void)setObject:(id)v forKey:(NSString*)k{self.data=v;} @end
static int drawn; static NSMutableArray *gaps; static double lastT; static id lastI;
static void pump(double s){ NSDate *u=[NSDate dateWithTimeIntervalSinceNow:s]; while(u.timeIntervalSinceNow>0) @autoreleasepool { NSEvent *e=[NSApp nextEventMatchingMask:NSEventMaskAny untilDate:u inMode:NSDefaultRunLoopMode dequeue:YES]; if(e)[NSApp sendEvent:e]; } }
int main(int c,const char**v){ @autoreleasepool {
 [NSApplication sharedApplication]; [NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory]; [NSApp finishLaunching]; gaps=[NSMutableArray new];
 Class k=[NSBundle bundleWithPath:@(v[1])].principalClass; Mem *m=[Mem new];
 m.data=[NSJSONSerialization dataWithJSONObject:@{@"calibre":@(v[2]),@"fps":@(atoi(v[3])),@"digital":@YES,@"shift":@(getenv("NOSHIFT")==NULL),@"dim":@(getenv("NODIM")==NULL)} options:0 error:nil];
 Class t=objc_allocateClassPair(k,"PaceView",0);
 class_addMethod(t,NSSelectorFromString(@"preferences"),imp_implementationWithBlock(^id(id o){return m;}),"@@:");
 class_addMethod(t,NSSelectorFromString(@"isWatched"),imp_implementationWithBlock(^BOOL(id o){return getenv("REAL")?((BOOL(*)(id,SEL))class_getMethodImplementation(k,NSSelectorFromString(@"isWatched")))(o,NSSelectorFromString(@"isWatched")):YES;}),"B@:");
 IMP sup=class_getMethodImplementation(k,@selector(drawRect:));
 class_addMethod(t,@selector(drawRect:),imp_implementationWithBlock(^(id o,NSRect r){ ((void(*)(id,SEL,NSRect))sup)(o,@selector(drawRect:),r); id i=[o valueForKey:@"frameImage"]; if(i&&i!=lastI){ double n=CACurrentMediaTime(); if(lastT)[gaps addObject:@((n-lastT)*1000)]; lastT=n; lastI=i; drawn++; } }),"v@:{CGRect={CGPoint=dd}{CGSize=dd}}");
 objc_registerClassPair(t);
 NSRect r=NSScreen.mainScreen.frame; NSWindow *w=[[NSWindow alloc] initWithContentRect:r styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
 ScreenSaverView *s=[[t alloc] initWithFrame:r isPreview:NO]; w.contentView=s; [w orderBack:nil]; [s startAnimation]; pump(1); { char *a=getenv("ALPHA"); if(a) [[s valueForKey:@"dial"] setAlphaValue:atof(a)]; char *h=getenv("HZ"); if(h) s.animationTimeInterval=1/atof(h); char *q=getenv("JS"); pump(2); if(q)[(WKWebView*)[s valueForKey:@"dial"] evaluateJavaScript:@(q) completionHandler:^(id v,NSError*e){ if(v)printf("  js %s\n",[v description].UTF8String); }]; } pump(3);
 drawn=0; [gaps removeAllObjects]; double cpu=clock(); double sec=atof(v[4]);
 FILE *f=popen("sleep 3; ps -Axo %cpu,rss,comm | grep -E 'WebKit.(WebContent|GPU)' | sort -rn | head -3 | cut -c1-14","r"); pump(sec);
 NSArray *g=[gaps sortedArrayUsingSelector:@selector(compare:)];
 printf("%s asked %s: %.1f a second, gap median %.1f ms, 95%% %.1f, worst %.1f, own cpu %.0f%%\n",v[2],v[3],drawn/sec,[g[g.count/2] doubleValue],[g[g.count*95/100] doubleValue],[g.lastObject doubleValue],(clock()-cpu)/CLOCKS_PER_SEC/sec*100);
 char b[300]; while(fgets(b,300,f)) printf("  %s",b); [s stopAnimation]; } }
