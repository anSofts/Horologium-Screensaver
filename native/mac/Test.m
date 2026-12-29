#import <ScreenSaver/ScreenSaver.h>
#import <WebKit/WebKit.h>
#import <objc/runtime.h>
#import <IOSurface/IOSurfaceObjC.h>

@interface ScreenSaverView (HoroKeysTest)
- (BOOL)handleChronographKey:(NSEvent *)event;
@end

// Scope preference writes to RAM within the test process.
@interface MemoryDefaults : NSObject
@property(nonatomic,strong) NSData *data;
@end
@implementation MemoryDefaults
- (BOOL)synchronize { return YES; }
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

// The surface that the layer of the view shows, as an image.
static NSImage *presented(ScreenSaverView *view) {
    IOSurface *surface = [view valueForKey:@"frameImage"];
    CALayer *layer = [view valueForKey:@"wholeLayer"];
    if (!surface || layer.contents != surface || layer.hidden || layer.superlayer != view.layer) return nil;
    CFTypeRef colours = IOSurfaceCopyValue((__bridge IOSurfaceRef)surface, kIOSurfaceColorSpace);
    CGColorSpaceRef space = colours ? CGColorSpaceCreateWithPropertyList(colours) : NULL;
    if (!space) return nil;
    [surface lockWithOptions:kIOSurfaceLockReadOnly seed:nil];
    CGContextRef pen = CGBitmapContextCreate(surface.baseAddress, surface.width, surface.height, 8, surface.bytesPerRow, space,
        (CGBitmapInfo)kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little);
    CGImageRef picture = CGBitmapContextCreateImage(pen);
    [surface unlockWithOptions:kIOSurfaceLockReadOnly seed:nil];
    NSBitmapImageRep *pixels = [[NSBitmapImageRep alloc] initWithCGImage:picture];
    NSImage *image = [[NSImage alloc] initWithSize:pixels.size];
    [image addRepresentation:pixels];
    CGImageRelease(picture);
    CGContextRelease(pen);
    CGColorSpaceRelease(space);
    CFRelease(colours);
    return image;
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
        // The test window lies behind the others: the pace is that of a view in sight, unless the test says otherwise.
        static BOOL watched = YES;
        check(class_addMethod(isolated, NSSelectorFromString(@"wantedPace"), imp_implementationWithBlock(^double(id owner){ return watched ? [[owner valueForKey:@"pace"] doubleValue] : 1; }), "d@:"), @"visible for the test");
        __block NSData *file = nil;
        check(class_addMethod(isolated, NSSelectorFromString(@"sharedData"), imp_implementationWithBlock(^NSData *(id owner){ return file; }), "@@:"), @"isolate the shared file");
        objc_registerClassPair(isolated);
        NSWindow *window = [[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,1800,1169) styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
        [window center];
        window.title = @"Horologium • test";
        ScreenSaverView *clock = [[isolated alloc] initWithFrame:window.contentView.bounds isPreview:NO];
        window.contentView = clock;
        [window orderBack:nil];
        // The last choice wins, whether it comes from the options of macOS or from the app.
        NSData *(^choice)(NSString *, double) = ^NSData *(NSString *calibre, double saved) {
            return [NSJSONSerialization dataWithJSONObject:saved ? @{@"calibre":calibre, @"saved":@(saved)} : @{@"calibre":calibre} options:0 error:nil];
        };
        NSString *(^chosen)(void) = ^NSString *{ return [clock valueForKey:@"config"][@"calibre"]; };
        file = choice(@"Breguet 569", 20);
        check([chosen() isEqual:@"Breguet 569"], @"options from the app alone");
        memory.data = choice(@"NH35A", 0);
        check([chosen() isEqual:@"Breguet 569"], @"the app wins over an earlier choice");
        memory.data = choice(@"ETA 2824-2", 30);
        check([chosen() isEqual:@"ETA 2824-2"], @"the options of macOS win when they are later");
        file = [@"{broken" dataUsingEncoding:NSUTF8StringEncoding];
        check([chosen() isEqual:@"ETA 2824-2"], @"a damaged file is ignored");
        file = nil;
        memory.data = nil;
        [clock startAnimation];
        WKWebView *web = inspect(clock);
        pump(2);
        NSLog(@"warmup %@",js(web, @"[document.body.dataset.renderer,document.visibilityState]"));
        NSImage *frame = presented(clock);
        check(frame != nil, @"the layer shows the picture, colours named");
        NSLog(@"backing %@ snapshot %ld x %ld WebGL %@", NSStringFromRect([clock convertRectToBacking:clock.bounds]), (long)frame.representations.firstObject.pixelsWide,(long)frame.representations.firstObject.pixelsHigh,js(web,@"(()=>{let c=document.querySelector('#model'),g=c.getContext('webgl2');return JSON.stringify([c.clientWidth,c.clientHeight,g.drawingBufferWidth,g.drawingBufferHeight,g.getContextAttributes().antialias,g.getParameter(g.SAMPLES)])})()"));
        [frame.TIFFRepresentation writeToFile:@"presented.tiff" atomically:YES];
        if (getenv("MEASURE_ONLY")) return 0;
        NSRect region = [[clock valueForKey:@"frameRect"] rectValue];
        NSRect pixels = [clock convertRectToBacking:region];
        check(frame.representations.firstObject.pixelsWide == NSWidth(pixels) &&
              frame.representations.firstObject.pixelsHigh == NSHeight(pixels), @"1:1 Retina crop");
        if (getenv("SWEEP")) {
            js(web, @"window.RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[2026,1,1,10,8,window.sec||0]))}};true");
            for (int i=0;i<60;i++) @autoreleasepool {
                js(web,[NSString stringWithFormat:@"window.sec=%d",i]);
                pump(.40);
                id before = [clock valueForKey:@"frameImage"];
                pump(.2);
                check([clock valueForKey:@"frameImage"] != before, @"fresh frame");
                frame = presented(clock);
                NSBitmapImageRep *bitmap = [NSBitmapImageRep imageRepWithData:frame.TIFFRepresentation];
                NSData *png = [bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
                [png writeToFile:[NSString stringWithFormat:@"angle-%02d.png",i] atomically:YES];
            }
            js(web, @"window.Date=window.RealDate;true");
        }
        snapshot(web, @"mac-classic.png");
        NSString *script = [NSString stringWithContentsOfFile:@(argv[2]) encoding:NSUTF8StringEncoding error:nil];
        id image = js(web,script);
        if ([image isKindOfClass:NSString.class] && [image hasPrefix:@"data:image/png;base64,"]) {
            NSData *png = [[NSData alloc] initWithBase64EncodedString:[image substringFromIndex:22] options:0];
            check([png writeToFile:@"mac-three-probe.png" atomically:YES], @"one native Three.js render per calibre");
        } else {
            NSLog(@"WebGL probe unavailable");
        }
        // A version installed over the one that runs: another file at the same address. Here nothing may end, only be noticed.
        NSString *program = [NSBundle bundleForClass:view].executablePath, *aside = [program stringByAppendingString:@".old"];
        BOOL (*outdated)(id, SEL) = (void *)[view methodForSelector:NSSelectorFromString(@"outdated")];
        check(!outdated(view, NSSelectorFromString(@"outdated")), @"the version that runs is the one installed");
        [NSFileManager.defaultManager moveItemAtPath:program toPath:aside error:nil];
        check(!outdated(view, NSSelectorFromString(@"outdated")), @"a missing file is not a new version");
        [NSFileManager.defaultManager copyItemAtPath:aside toPath:program error:nil];
        check(outdated(view, NSSelectorFromString(@"outdated")), @"a new version is noticed");
        void (*leave)(id, SEL, BOOL) = (void *)[view methodForSelector:NSSelectorFromString(@"leaveIfOutdated:")];
        leave(view, NSSelectorFromString(@"leaveIfOutdated:"), YES);
        check(YES, @"only the process of macOS ends");
        [NSFileManager.defaultManager removeItemAtPath:program error:nil];
        [NSFileManager.defaultManager moveItemAtPath:aside toPath:program error:nil];
        check(!outdated(view, NSSelectorFromString(@"outdated")), @"the first file is back");
        check(clock.hasConfigureSheet, @"sheet available");
        NSWindow *panel = clock.configureSheet;
        [window beginSheet:panel completionHandler:nil];
        pump(.4);
        NSDictionary *fields = [clock valueForKey:@"fields"];
        check(fields.count == 20, @"native preferences loaded");
        [fields[@"digital"] performClick:nil];
        [NSApp sendAction:NSSelectorFromString(@"cancel:") to:clock from:nil];
        pump(.4);
        check(!window.attachedSheet && !memory.data, @"cancel with no changes");
        panel = clock.configureSheet;
        [window beginSheet:panel completionHandler:nil];
        pump(.4);
        fields = [clock valueForKey:@"fields"];
        check([fields[@"digital"] integerValue] == 0, @"reopen");
        // Cinematic shows the digital time as on, and gives back the choice made for the other modes.
        NSPopUpButton *modes = fields[@"mode"];
        [modes selectItemAtIndex:3];
        [NSApp sendAction:NSSelectorFromString(@"refresh:") to:clock from:modes];
        check([fields[@"digital"] integerValue] == 1 && ![fields[@"digital"] isEnabled] && [fields[@"interval"] isEnabled] && ![fields[@"fps"] isEnabled], @"cinematic forces the digital time");
        [modes selectItemAtIndex:0];
        [NSApp sendAction:NSSelectorFromString(@"refresh:") to:clock from:modes];
        check([fields[@"digital"] integerValue] == 0 && [fields[@"digital"] isEnabled] && ![fields[@"interval"] isEnabled], @"choice of the digital time given back");
        [fields[@"digital"] performClick:nil];
        [(NSPopUpButton *)fields[@"calibre"] selectItemWithTitle:@"Valjoux 7750"];
        [NSApp sendAction:NSSelectorFromString(@"save:") to:clock from:nil];
        pump(1);
        check(memory.data && !window.attachedSheet, @"saved and closed");
        NSLog(@"persisted digital %@", [[NSString alloc] initWithData:memory.data encoding:NSUTF8StringEncoding]);
        [clock stopAnimation];
        check(!clock.isAnimating && !web.superview && ![clock valueForKey:@"dial"], @"stop and detach");
        web = nil;
        clock = [[isolated alloc] initWithFrame:NSMakeRect(0,0,360,240) isPreview:YES];
        [window setContentSize:NSMakeSize(360,240)];
        window.contentView = clock;
        [clock startAnimation];
        web = inspect(clock);
        check(clock.preview && [js(web, @"window.horo.config.digital === true && window.horo.config.calibre === 'Valjoux 7750'") isEqual:@YES],@"preview with saved Valjoux configuration");
        pump(1);
        NSEvent *(^key)(unsigned short, NSEventModifierFlags) = ^NSEvent *(unsigned short code, NSEventModifierFlags mods) {
            return [NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint modifierFlags:mods timestamp:0 windowNumber:window.windowNumber context:nil characters:@" " charactersIgnoringModifiers:@" " isARepeat:NO keyCode:code];
        };
        check([clock handleChronographKey:key(49, 0)], @"space handled");
        pump(4);
        snapshot(web, @"mac-chrono-running.png");
        check([clock handleChronographKey:key(49, 0)], @"space stop handled");
        pump(1.0);
        check([clock handleChronographKey:key(51, 0)], @"backspace reset handled");
        check(![clock handleChronographKey:key(49, NSEventModifierFlagCommand)], @"modified keys passed to host");
        check(![clock handleChronographKey:key(53, 0)], @"escape passed to host");
        pump(1);
        NSString *first = js(web, @"document.getElementById('extra').textContent");
        pump(1.3);
        NSString *second = js(web, @"document.getElementById('extra').textContent");
        NSLog(@"time %@ -> %@", first, second);
        check(first.length && second.length && ![first isEqual:second], @"time advances");
        snapshot(web, @"mac-preview.png");
        // The whole runtime, not only the model, for every calibre.
        [clock stopAnimation];
        [window setContentSize:NSMakeSize(900,600)];
        // The mode in which the calibre itself opens and turns, with the time written under it although the option is off.
        for (NSString *calibre in @[@"NH35A", @"Valjoux 7750", @"ETA 2824-2", @"Unitas 6497-1", @"Miyota 9075", @"IWC 79261", @"Omega 8800", @"Breguet 569"]) {
            memory.data = [NSJSONSerialization dataWithJSONObject:@{@"calibre":calibre, @"mode":@"cinematic", @"digital":@NO} options:0 error:nil];
            clock = [[isolated alloc] initWithFrame:NSMakeRect(0,0,900,600) isPreview:YES];
            window.contentView = clock;
            [clock startAnimation];
            web = inspect(clock);
            pump(2);
            int shown = [[clock valueForKey:@"pictures"] intValue];
            pump(2);
            shown = [[clock valueForKey:@"pictures"] intValue] - shown;
            NSLog(@"%@ cinematic: %.1f pictures a second", calibre, shown / 2.);
            check([js(web, @"document.body.dataset.renderer === 'three' && document.getElementById('aux').hidden && /^[0-9:]{8}$/.test(document.getElementById('extra').textContent)") isEqual:@YES], [calibre stringByAppendingString:@" cinematic"]);
            check(shown / 2. > 40, @"an animated mode runs well above the pace of a dial");
            [clock stopAnimation];
        }
        for (NSString *calibre in @[@"NH35A", @"Valjoux 7750", @"ETA 2824-2", @"Unitas 6497-1", @"Miyota 9075", @"IWC 79261", @"Omega 8800", @"Breguet 569"]) {
            memory.data = [NSJSONSerialization dataWithJSONObject:@{@"calibre":calibre} options:0 error:nil];
            clock = [[isolated alloc] initWithFrame:NSMakeRect(0,0,900,600) isPreview:YES];
            window.contentView = clock;
            [clock startAnimation];
            web = inspect(clock);
            pump(1.5);
            check([js(web, @"document.body.dataset.renderer") isEqual:@"three"], calibre);
            // Pictures that really reach the view in three seconds.
            int shown = [[clock valueForKey:@"pictures"] intValue];
            pump(3);
            shown = [[clock valueForKey:@"pictures"] intValue] - shown;
            NSLog(@"%@: %.1f pictures a second", calibre, shown / 3.);
            if ([calibre isEqual:@"Breguet 569"]) {
                check(shown / 3. > 20, @"balance in sight at the chosen pace");
                watched = NO;
                pump(.5);
                shown = [[clock valueForKey:@"pictures"] intValue];
                pump(4);
                shown = [[clock valueForKey:@"pictures"] intValue] - shown;
                NSLog(@"out of sight: %.2f pictures a second", shown / 4.);
                check(shown >= 2 && shown <= 5, @"slow when nobody sees it");
                watched = YES;
            }
            snapshot(web, [NSString stringWithFormat:@"mac-runtime-%@.png", [calibre componentsSeparatedByString:@" "].lastObject]);
            if (![calibre isEqual:@"Breguet 569"]) [clock stopAnimation];
        }
        ScreenSaverView *full = [[isolated alloc] initWithFrame:NSMakeRect(0,0,900,600) isPreview:NO];
        [window.contentView addSubview:full];
        [full startAnimation];
        inspect(full);
        [full performSelector:NSSelectorFromString(@"saverStopped:") withObject:nil];
        pump(1);
        check(![full valueForKey:@"dial"] && ![full valueForKey:@"frameImage"], @"WebKit given back when the screen saver ends");
        [full performSelector:NSSelectorFromString(@"saverStarted:") withObject:nil];
        inspect(full);
        // As macOS does: a second view a moment after the start. It must run at full pace and the first must stop.
        watched = NO;
        class_replaceMethod(isolated, NSSelectorFromString(@"wantedPace"), class_getMethodImplementation(view, NSSelectorFromString(@"wantedPace")), "d@:");
        ScreenSaverView *late = [[isolated alloc] initWithFrame:NSMakeRect(0,0,900,600) isPreview:NO];
        [window.contentView addSubview:late];
        [late startAnimation];
        inspect(late);
        [late setValue:@0 forKey:@"startedAt"];
        [full setValue:@(-1) forKey:@"startedAt"];
        pump(1);
        int pictures = [[late valueForKey:@"pictures"] intValue];
        pump(3);
        pictures = [[late valueForKey:@"pictures"] intValue] - pictures;
        NSLog(@"late view: %.1f pictures a second", pictures / 3.);
        check(pictures / 3. > 20, @"the view made after the start is at full pace");
        check(![full valueForKey:@"dial"], @"the view before it has stopped");
        BOOL (*untouched)(id, SEL, double, double) = (void *)[view methodForSelector:NSSelectorFromString(@"untouched:since:")];
        SEL since = NSSelectorFromString(@"untouched:since:");
        check(untouched(view, since, 61, 60) && untouched(view, since, 58, 60), @"start never announced: still on with no input since");
        check(!untouched(view, since, 30, 60) && !untouched(view, since, 0, 60), @"start never announced: off after an input");
        [late stopAnimation];
        [late removeFromSuperview];
        [full stopAnimation];
        [full removeFromSuperview];
        [web.navigationDelegate webViewWebContentProcessDidTerminate:web];
        check(!web.superview && ![clock valueForKey:@"dial"], @"defensive clock on WebKit termination callback");
        [clock stopAnimation];
        [window orderOut:nil];
    }
}
