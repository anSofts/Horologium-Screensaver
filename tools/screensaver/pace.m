#import <ScreenSaver/ScreenSaver.h>
#import <objc/runtime.h>
#import <WebKit/WebKit.h>
// pace <saver> <calibre> <fps> <seconds>: pictures that reach the view of the real module at full screen size, preferences in memory.
@interface Mem : NSObject @property(nonatomic,strong) NSData *data; @end
@implementation Mem - (BOOL)synchronize{return YES;} - (NSData*)dataForKey:(NSString*)k{return self.data;} - (void)setObject:(id)v forKey:(NSString*)k{self.data=v;} @end
static int drawn; static NSMutableArray *gaps; static double lastT; 
static void pump(double s){ NSDate *u=[NSDate dateWithTimeIntervalSinceNow:s]; while(u.timeIntervalSinceNow>0) @autoreleasepool { NSEvent *e=[NSApp nextEventMatchingMask:NSEventMaskAny untilDate:u inMode:NSDefaultRunLoopMode dequeue:YES]; if(e)[NSApp sendEvent:e]; } }
int main(int c,const char**v){ @autoreleasepool {
 [NSApplication sharedApplication]; [NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory]; [NSApp finishLaunching]; gaps=[NSMutableArray new];
 Class k=[NSBundle bundleWithPath:@(v[1])].principalClass; Mem *m=[Mem new];
 m.data=[NSJSONSerialization dataWithJSONObject:@{@"calibre":@(v[2]),@"fps":@(atoi(v[3])),@"digital":@YES,@"mode":@(getenv("MODE")?:"classic"),@"interval":@20,@"shift":@(getenv("NOSHIFT")==NULL),@"dim":@(getenv("NODIM")==NULL)} options:0 error:nil];
 Class t=objc_allocateClassPair(k,"PaceView",0);
 class_addMethod(t,NSSelectorFromString(@"preferences"),imp_implementationWithBlock(^id(id o){return m;}),"@@:");
 class_addMethod(t,NSSelectorFromString(@"wantedPace"),imp_implementationWithBlock(^double(id o){return [[o valueForKey:@"pace"] doubleValue];}),"d@:");
 class_addMethod(t,NSSelectorFromString(@"sharedData"),imp_implementationWithBlock(^NSData*(id o){return nil;}),"@@:");
 // Pictures that arrive, whichever way the view shows them.
 IMP sup=class_getMethodImplementation(k,NSSelectorFromString(@"countPicture"));
 class_addMethod(t,NSSelectorFromString(@"countPicture"),imp_implementationWithBlock(^(id o){ ((void(*)(id,SEL))sup)(o,NSSelectorFromString(@"countPicture")); double n=CACurrentMediaTime(); if(lastT)[gaps addObject:@((n-lastT)*1000)]; lastT=n; drawn++; }),"v@:");
 objc_registerClassPair(t);
 NSRect r=NSScreen.mainScreen.frame; NSWindow *w=[[NSWindow alloc] initWithContentRect:r styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
 ScreenSaverView *s=[[t alloc] initWithFrame:r isPreview:NO]; w.contentView=s; if(!getenv("HIDE")) [w orderBack:nil]; // HIDE=1: as in the host of the screen saver, whose window WebKit takes for one that is not on screen
 [s startAnimation]; pump(1); { char *a=getenv("ALPHA"); if(a) [[s valueForKey:@"dial"] setAlphaValue:atof(a)]; char *h=getenv("HZ"); if(h) s.animationTimeInterval=1/atof(h); char *q=getenv("JS"); pump(2); if(q)[(WKWebView*)[s valueForKey:@"dial"] evaluateJavaScript:@(q) completionHandler:^(id v,NSError*e){ if(v)printf("  js %s\n",[v description].UTF8String); }]; } pump(3);
 drawn=0; [gaps removeAllObjects]; double cpu=clock(); double sec=atof(v[4]);
 int gpu=0,a=0,b=0; double c0=0,c1=0; FILE *f=popen("pgrep -n -f com.apple.WebKit.GPU","r"); fscanf(f,"%d",&gpu); pclose(f); char q[80]; sprintf(q,"ps -o time= -p %d",gpu);
 f=popen(q,"r"); fscanf(f,"%d:%lf",&a,&c0); pclose(f); pump(sec); f=popen(q,"r"); fscanf(f,"%d:%lf",&b,&c1); pclose(f); double gp=(b*60+c1-a*60-c0)/sec*100;
 if(getenv("SHOT")){ NSBitmapImageRep *z=[s bitmapImageRepForCachingDisplayInRect:s.bounds]; [s cacheDisplayInRect:s.bounds toBitmapImageRep:z]; [[z representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:@(getenv("SHOT")) atomically:YES]; }
 NSArray *g=[gaps sortedArrayUsingSelector:@selector(compare:)];
 printf("%s asked %s: %.1f a second, gap median %.1f ms, 95%% %.1f, worst %.1f, own cpu %.0f%%\n",v[2],v[3],drawn/sec,[g[g.count/2] doubleValue],[g[g.count*95/100] doubleValue],[g.lastObject doubleValue],(clock()-cpu)/CLOCKS_PER_SEC/sec*100);
 printf("  WebKit graphics process %.0f%% of a core, %.1f ms a picture\n",gp,gp*10/(drawn/sec)); [s stopAnimation]; } }
