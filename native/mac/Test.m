#import <ScreenSaver/ScreenSaver.h>
#import <WebKit/WebKit.h>
#import <objc/runtime.h>

// Scope preference writes to RAM within the test process.
@interface MemoryDefaults : NSObject
@property(nonatomic,strong) NSData *data;
@end
@implementation MemoryDefaults
- (NSData *)dataForKey:(NSString *)key { return self.data; }
- (void)setObject:(id)value forKey:(NSString *)key { self.data = value; }
@end

static void check(BOOL condition, NSString *message) {
    if (!condition) {
        NSLog(@"FAIL %@", message);
        exit(1);
    }
    NSLog(@"OK %@", message);
}

static void pump(double seconds) {
    NSDate *until = [NSDate dateWithTimeIntervalSinceNow:seconds];
    while (until.timeIntervalSinceNow > 0) {
        @autoreleasepool {
            NSEvent *event = [NSApp nextEventMatchingMask:NSEventMaskAny untilDate:until inMode:NSDefaultRunLoopMode dequeue:YES];
            if (event) [NSApp sendEvent:event];
            [NSApp updateWindows];
        }
    }
}

static id js(WKWebView *web, NSString *script) {
    __block id answer = nil;
    [web evaluateJavaScript:script completionHandler:^(id value, NSError *error) {
        if (error) NSLog(@"Script failed %@", error);
        answer = value ?: NSNull.null;
    }];
    for (int i=0; i<100 && !answer; ++i) pump(.05);
    return answer;
}

static void snapshot(WKWebView *web, NSString *name) {
    __block BOOL written = NO;
    [web takeSnapshotWithConfiguration:nil completionHandler:^(NSImage *image, NSError *error) {
        if (error) NSLog(@"%@",error);
        NSBitmapImageRep *bitmap = [NSBitmapImageRep imageRepWithData:image.TIFFRepresentation];
        NSData *png = [bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
        written = [png writeToFile:name atomically:YES];
    }];
    for (int i=0; i<100 && !written; ++i) pump(.05);
    check(written, name);
}

static WKWebView *inspect(ScreenSaverView *clock) {
    for (int i=0; i<200 && ![[clock valueForKey:@"ready"] boolValue]; ++i) pump(.05);
    WKWebView *web = [clock valueForKey:@"dial"];
    check(web && web.alphaValue == 0 && [clock valueForKey:@"frameImage"] != nil, @"runtime visible");
    NSLog(@"renderer %@ DPR %@ size %@", js(web, @"document.body.dataset.renderer"),js(web,@"devicePixelRatio"), NSStringFromSize(web.bounds.size));
    return web;
}

int main(int argc, const char **argv) {
    if (argc != 3) return 2;
    @autoreleasepool {
        [NSApplication sharedApplication];
        [NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
        [NSApp finishLaunching];
        NSBundle *bundle = [NSBundle bundleWithPath:@(argv[1])];
        Class view = bundle.principalClass;
        check([view isSubclassOfClass:ScreenSaverView.class],@"load .saver");
        MemoryDefaults *memory = [MemoryDefaults new];
        Class isolated = objc_allocateClassPair(view, "HoroTestView", 0);
        check(class_addMethod(isolated, NSSelectorFromString(@"preferences"), imp_implementationWithBlock(^id(id owner){ return memory; }), "@@:"), @"isolate preferences");
        objc_registerClassPair(isolated);
        NSWindow *window = [[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,960,600) styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
        [window center];
        window.title = @"Horologium • test";
        ScreenSaverView *clock = [[isolated alloc] initWithFrame:window.contentView.bounds isPreview:NO];
        window.contentView = clock;
        [window makeKeyAndOrderFront:nil];
        [clock startAnimation];
        WKWebView *web = inspect(clock);
        pump(2);
        NSLog(@"warmup %@",js(web, @"[document.body.dataset.renderer,document.visibilityState]"));
        snapshot(web, @"mac-classic.png");
        NSString *script = [NSString stringWithContentsOfFile:@(argv[2]) encoding:NSUTF8StringEncoding error:nil];
        id image = js(web,script);
        if ([image isKindOfClass:NSString.class] && [image hasPrefix:@"data:image/png;base64,"]) {
            NSData *png = [[NSData alloc] initWithBase64EncodedString:[image substringFromIndex:22] options:0];
            check([png writeToFile:@"mac-three-probe.png" atomically:YES], @"independent single-frame Three.js render");
        } else {
            NSLog(@"WebGL probe unavailable");
        }
        check(clock.hasConfigureSheet, @"sheet available");
        NSWindow *panel = clock.configureSheet;
        [window beginSheet:panel completionHandler:nil];
        WKWebView *form = [clock valueForKey:@"form"];
        pump(1);
        snapshot(form, @"mac-settings.png");
        [form evaluateJavaScript:@"document.querySelector('#digital').click();document.querySelector('#save').click();" completionHandler:nil];
        pump(1);
        check(memory.data && !window.attachedSheet, @"saved and closed");
        [clock stopAnimation];
        check(!clock.isAnimating && !web.superview && ![clock valueForKey:@"dial"], @"stop and detach");
        web = nil;
        clock = [[isolated alloc] initWithFrame:NSMakeRect(0,0,360,240) isPreview:YES];
        [window setContentSize:NSMakeSize(360,240)];
        window.contentView = clock;
        [clock startAnimation];
        web = inspect(clock);
        check(clock.preview && [js(web, @"window.horo.config.digital === true") isEqual:@YES],@"preview with saved configuration");
        pump(1);
        NSString *first = js(web, @"document.getElementById('extra').textContent");
        pump(1.3);
        NSString *second = js(web, @"document.getElementById('extra').textContent");
        NSLog(@"time %@ -> %@", first, second);
        check(first.length && second.length && ![first isEqual:second], @"time advances");
        snapshot(web, @"mac-preview.png");
        [web.navigationDelegate webViewWebContentProcessDidTerminate:web];
        check(!web.superview && ![clock valueForKey:@"dial"], @"defensive clock on WebKit termination callback");
        [clock stopAnimation];
        [window orderOut:nil];
    }
}
