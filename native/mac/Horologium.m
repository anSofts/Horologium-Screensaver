#import <ScreenSaver/ScreenSaver.h>
#import <WebKit/WebKit.h>
#import <QuartzCore/QuartzCore.h>
#import <IOSurface/IOSurfaceObjC.h>
#import <os/log.h>
#import <pwd.h>
#import <sys/stat.h>

@interface HorologiumView : ScreenSaverView <WKNavigationDelegate>
@property(nonatomic,strong) WKWebView *dial;
@property(nonatomic,strong) NSWindow *panel;
@property(nonatomic,strong) NSMutableDictionary<NSString *,NSControl *> *fields;
@property(nonatomic,strong) NSDictionary *schema;
@property(nonatomic) BOOL secondary;
@property(nonatomic) BOOL ready;
@property(nonatomic,strong) id frameImage; // an IOSurface
@property(nonatomic) NSRect frameRect;
@property(nonatomic) NSTimeInterval sampledAt;
// Pictures asked of WebKit and not yet received.
@property(nonatomic) NSInteger pending;
// macOS keeps views alive, and animating, after the screen saver has ended: see wantedPace.
@property(nonatomic) BOOL ended;
@property(nonatomic) NSTimeInterval startedAt;
@property(nonatomic) double lastWanted;
@property(nonatomic) NSTimeInterval askedAt;
@property(nonatomic) NSTimeInterval watchedSince;
@property(nonatomic) NSTimeInterval lookedAt;
@property(nonatomic,strong) NSDate *fileDate;
// The region that moves fast, newer than frameImage.
@property(nonatomic,strong) id partImage;
@property(nonatomic) NSRect partRect;
@property(nonatomic) BOOL whole;
// The pictures go to layers of their own, as surfaces that the graphics processor reads. Drawn in the view, or given to the
// layers as images, each would have its colours converted by the processor on the main thread: in the host of the screen
// saver that alone held the animated modes at 35 pictures a second.
@property(nonatomic,strong) CALayer *wholeLayer;
@property(nonatomic,strong) CALayer *partLayer;
// Brightness and dimming, which the page leaves to the layers.
@property(nonatomic) float light;
@property(nonatomic) NSTimeInterval wholeAt;
@property(nonatomic) NSInteger pictures;
@property(nonatomic) NSInteger counted;
@property(nonatomic) NSTimeInterval countedFrom;
// The digital time as chosen, while Cinematic shows it as on.
@property(nonatomic) NSInteger chosenDigital;
@end

// Shared by the views of the process: macOS makes the view that it shows just after it has announced the start.
static BOOL saverRunning = NO;
static NSHashTable<HorologiumView *> *views;

@implementation HorologiumView
// The file of this code as it was when it was loaded.
static struct stat loaded;
+ (void)initialize {
    if (self == HorologiumView.class && stat([NSBundle bundleForClass:self].executablePath.fileSystemRepresentation, &loaded)) loaded.st_ino = 0;
}

// Another version has been installed over this one. A file that is missing may be on its way: that is not yet a new version.
+ (BOOL)outdated {
    struct stat now;
    if (!loaded.st_ino || stat([NSBundle bundleForClass:HorologiumView.class].executablePath.fileSystemRepresentation, &now)) return NO;
    return now.st_ino != loaded.st_ino || now.st_mtime != loaded.st_mtime || now.st_size != loaded.st_size;
}

// macOS keeps the process of the screen savers for days, with the code of the version that it met first, while the page is
// read anew each time. It makes another at the next start. `off`: the screen saver has certainly ended.
+ (void)leaveIfOutdated:(BOOL)off {
    if (!off || !HorologiumView.outdated) return;
    if (![NSBundle.mainBundle.bundleIdentifier isEqual:@"com.apple.ScreenSaver.Engine.legacyScreenSaver"]) return;
    os_log(OS_LOG_DEFAULT, "Horologium has been updated: the process of the earlier version ends");
    exit(0);
}

// Any input ends a screen saver: with some in the last seconds, none is on, not even that of another module.
- (BOOL)certainlyOff {
    return !saverRunning && !self.settingsInFront &&
        CGEventSourceSecondsSinceLastEventType(kCGEventSourceStateCombinedSessionState, kCGAnyInputEventType) < 5;
}

- (instancetype)initWithFrame:(NSRect)frame isPreview:(BOOL)preview {
    if ((self = [super initWithFrame:frame isPreview:preview])) {
        self.animationTimeInterval = 1.0 / 6; // also drive the clock if WebKit considers the view hidden
        self.wantsLayer = YES;
        self.wholeLayer = [CALayer layer];
        self.partLayer = [CALayer layer];
        if (!views) views = [NSHashTable weakObjectsHashTable];
        [views addObject:self];
        NSDistributedNotificationCenter *center = NSDistributedNotificationCenter.defaultCenter;
        [center addObserver:self selector:@selector(saverStarted:) name:@"com.apple.screensaver.didstart" object:nil];
        [center addObserver:self selector:@selector(saverStopped:) name:@"com.apple.screensaver.didstop" object:nil];
    }
    return self;
}

- (void)dealloc {
    [NSDistributedNotificationCenter.defaultCenter removeObserver:self];
}

- (void)saverStarted:(NSNotification *)note {
    os_log(OS_LOG_DEFAULT, "Horologium screen saver started preview=%{public}d animating=%{public}d", self.isPreview, self.isAnimating);
    saverRunning = YES;
    // A view that waits since the last time wakes up, unless a later one has taken its place.
    if (!self.ended || self.isPreview || self.isReplaced) return;
    self.ended = NO;
    if (self.isAnimating) [self reloadDial];
}
- (void)saverStopped:(NSNotification *)note {
    saverRunning = NO;
    if (self.isPreview) return;
    // The host may never call stopAnimation: give WebKit back at once.
    self.ended = YES;
    [self releaseDial];
    os_log(OS_LOG_DEFAULT, "Horologium released after the screen saver animating=%{public}d", self.isAnimating);
}

// On a single screen only the latest view is shown; the ones before it stay alive, and would draw for nobody.
- (BOOL)isReplaced {
    if (self.isPreview || NSScreen.screens.count != 1) return NO;
    for (HorologiumView *other in views)
        if (other != self && !other.isPreview && other.isAnimating && other.startedAt > self.startedAt) return YES;
    return NO;
}

- (BOOL)settingsInFront {
    return [NSWorkspace.sharedWorkspace.frontmostApplication.bundleIdentifier isEqual:@"com.apple.systempreferences"];
}

// A process made for this very start is born after macOS has announced it, and never hears of it. But any input ends a screen
// saver: with none since the view appeared, it is still on. The first seconds are left to the key or click that started it.
+ (BOOL)untouched:(double)still since:(double)shown {
    return still > shown - 3;
}

// Pictures a second that make sense now. The host shows its window through another process: here it counts as out of sight
// even while the screen saver is on, so that sign alone proves nothing. macOS also keeps a view alive, and animating, all the
// time that the screen saver is off: with somebody at work it is certainly that one, as any input ends a screen saver.
- (double)wantedPace {
    if (saverRunning || self.isPreview) return self.pace;
    NSWindow *window = self.window;
    if (window && (window.occlusionState & NSWindowOcclusionStateVisible)) return self.pace;
    NSTimeInterval shown = NSDate.timeIntervalSinceReferenceDate - self.startedAt;
    double still = CGEventSourceSecondsSinceLastEventType(kCGEventSourceStateCombinedSessionState, kCGAnyInputEventType);
    if (shown < 20 || self.settingsInFront || [HorologiumView untouched:still since:shown]) return self.pace;
    return still > 10 ? MIN(6, self.pace) : 1;
}

- (NSUserDefaults *)preferences {
    return [ScreenSaverDefaults defaultsForModuleWithName:[NSBundle bundleForClass:HorologiumView.class].bundleIdentifier];
}

// The options of the host sometimes never appear, a fault of macOS. The apps of this package write the same options to a file
// that the module can read from its sandbox but not write. Each side signs its choice with the time: the last one wins.
+ (NSString *)sharedFile {
    const struct passwd *user = getpwuid(getuid());
    NSString *home = user && user->pw_dir ? @(user->pw_dir) : NSHomeDirectory();
    return [home stringByAppendingPathComponent:@"Library/Application Support/Horologium Screensaver/settings.json"];
}

// Inside an app of this package, not in the host of the screen saver.
- (BOOL)ownApp {
    return [NSBundle.mainBundle.bundleIdentifier hasPrefix:@"it.ansofts.horologium."];
}

- (NSDictionary *)read:(NSData *)data {
    id value = data.length && data.length <= 16384 ? [NSJSONSerialization JSONObjectWithData:data options:0 error:nil] : nil;
    return [value isKindOfClass:NSDictionary.class] ? value : @{};
}

- (NSData *)sharedData {
    return [NSData dataWithContentsOfFile:HorologiumView.sharedFile];
}

- (NSDictionary *)config {
    NSDictionary *own = [self read:[[self preferences] dataForKey:@"settings"]], *shared = [self read:self.sharedData];
    double (^time)(NSDictionary *) = ^double(NSDictionary *d) { return [d[@"saved"] isKindOfClass:NSNumber.class] ? [d[@"saved"] doubleValue] : 0; };
    if (!shared.count) return own;
    return !own.count || time(shared) >= time(own) ? shared : own;
}

// Options changed in the app while the clock is running.
- (void)followFile {
    NSTimeInterval now = NSDate.timeIntervalSinceReferenceDate;
    if (now - self.lookedAt < 2) return;
    self.lookedAt = now;
    NSDate *date = [NSFileManager.defaultManager attributesOfItemAtPath:HorologiumView.sharedFile error:nil].fileModificationDate;
    if (self.fileDate && date && ![date isEqualToDate:self.fileDate]) {
        self.animationTimeInterval = 1.0 / self.pace;
        [self reloadDial];
    }
    self.fileDate = date ?: NSDate.distantPast;
}

- (WKWebView *)createWebView:(NSRect)rect {
    NSURL *url = [[NSBundle bundleForClass:HorologiumView.class] URLForResource:@"index" withExtension:@"html"];
    NSString *html = url ? [NSString stringWithContentsOfURL:url encoding:NSUTF8StringEncoding error:nil] : nil;
    if (!html) return nil;
    NSDictionary *args = @{@"settings": @NO, @"secondary": @(self.secondary), @"config": self.config};
    NSData *json = [NSJSONSerialization dataWithJSONObject:args options:0 error:nil];
    NSString *script = [NSString stringWithFormat:@"window.horo=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('%@'),c=>c.charCodeAt(0))));", [json base64EncodedStringWithOptions:0]];
    WKWebViewConfiguration *options = [WKWebViewConfiguration new];
    options.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    [options.userContentController addUserScript:[[WKUserScript alloc] initWithSource:script injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
    WKWebView *view = [[WKWebView alloc] initWithFrame:rect configuration:options];
    view.navigationDelegate = self;
    view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    view.underPageBackgroundColor = NSColor.blackColor;
    [view loadHTMLString:html baseURL:nil];
    return view;
}

- (void)webView:(WKWebView *)view decidePolicyForNavigationAction:(WKNavigationAction *)action decisionHandler:(void (^)(WKNavigationActionPolicy))handler {
    BOOL internal = action.targetFrame.mainFrame && [action.request.URL.absoluteString isEqualToString:@"about:blank"];
    handler(internal ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}

- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    if (view == self.dial) [self releaseDial];
}

- (void)releaseDial {
    [self.dial stopLoading];
    [self.dial removeFromSuperview];
    self.dial = nil;
    self.frameImage = self.partImage = nil;
    self.whole = NO;
    self.wholeAt = 0;
    self.ready = NO;
    self.pending = 0;
    [self showPictures];
    self.needsDisplay = YES;
}

// Every mode but Classic shows wheels, or the whole calibre, in motion.
- (BOOL)animated {
    NSString *mode = self.config[@"mode"];
    return mode && ![mode isEqual:@"classic"];
}

// Pictures a second. The animated modes get 60. In Classic a balance in sight turns by more than 4000 degrees a second at
// its fastest: it gets the pace chosen in the options. The other dials move in small steps, for which 6 are enough.
- (double)pace {
    NSDictionary *config = self.config;
    if (self.animated) return [config[@"quality"] isEqual:@"eco"] ? 15 : 60;
    if (![config[@"calibre"] isEqual:@"Breguet 569"] && ![config[@"rotation"] boolValue]) return 6;
    double chosen = [config[@"fps"] doubleValue] ?: 30;
    return [config[@"quality"] isEqual:@"eco"] ? 15 : MIN(60, MAX(15, chosen));
}

- (void)startAnimation {
    self.ended = NO;
    self.startedAt = NSDate.timeIntervalSinceReferenceDate;
    self.animationTimeInterval = 1.0 / self.pace;
    if (!self.isAnimating) [super startAnimation];
    [self reloadDial];
    if (!self.isPreview && self.window) [self.window makeFirstResponder:self];
}

- (BOOL)acceptsFirstResponder { return YES; }
- (BOOL)handleChronographKey:(NSEvent *)event {
    if (event.type != NSEventTypeKeyDown || event.isARepeat ||
        (event.modifierFlags & (NSEventModifierFlagCommand|NSEventModifierFlagControl|NSEventModifierFlagOption))) return NO;
    if (![self.config[@"calibre"] isEqual:@"Valjoux 7750"] || !self.dial || !self.ready) return NO;
    NSString *button = event.keyCode == 49 ? @"startStop" : event.keyCode == 51 ? @"reset" : nil;
    if (!button) return NO;
    NSString *script = [NSString stringWithFormat:@"window.horoPress?.('%@')", button];
    [self.dial evaluateJavaScript:script completionHandler:^(id result, NSError *error) {
        os_log(OS_LOG_DEFAULT, "Horologium chronograph key=%{public}@ accepted=%{public}d", button, [result boolValue]);
    }];
    return YES;
}
- (void)keyDown:(NSEvent *)event {
    if (![self handleChronographKey:event]) [super keyDown:event];
}

- (void)reloadDial {
    [self releaseDial];
    NSScreen *screen = self.window.screen;
    self.secondary = !self.isPreview && screen && ![screen isEqual:NSScreen.screens.firstObject];
    if (self.secondary && [self.config[@"monitors"] isEqual:@"primary"]) return;
    self.dial = [self createWebView:self.bounds];
    self.dial.alphaValue = 0;
    if (self.dial) [self addSubview:self.dial];
}

- (void)stopAnimation {
    [self releaseDial];
    [super stopAnimation];
}

- (void)animateOneFrame {
    if (self.isReplaced) {
        if (!self.ended) os_log(OS_LOG_DEFAULT, "Horologium view replaced by a later one");
        self.ended = YES;
        if (self.dial) [self releaseDial];
        return;
    }
    if (self.ended) {
        NSTimeInterval now = NSDate.timeIntervalSinceReferenceDate;
        if (now - self.lookedAt > 2) {
            self.lookedAt = now;
            [HorologiumView leaveIfOutdated:self.certainlyOff];
        }
        // System Settings shows this same view as its preview.
        if (!self.settingsInFront) return;
        self.ended = NO;
        self.startedAt = NSDate.timeIntervalSinceReferenceDate;
        [self reloadDial];
    }
    [self followFile];
    NSTimeInterval moment = NSDate.timeIntervalSinceReferenceDate;
    double wanted = self.wantedPace;
    if (wanted != self.lastWanted) {
        os_log(OS_LOG_DEFAULT, "Horologium pace=%{public}.0f running=%{public}d preview=%{public}d", wanted, saverRunning, self.isPreview);
        self.lastWanted = wanted;
        self.watchedSince = moment;
    }
    if (wanted < self.pace && moment - self.askedAt < 1 / wanted - .01) return;
    if (wanted == 1) [HorologiumView leaveIfOutdated:self.certainlyOff]; // a view that never heard of the end
    if (wanted > 1 && moment - MAX(self.sampledAt, self.watchedSince) > .65) {
        self.ready = NO;
        [self showPictures];
        self.needsDisplay = YES;
    }
    if (!self.dial || self.dial.loading || self.whole || self.pending > (self.animated ? 2 : 1)) return;
    // The whole picture six times a second, alone, as it changes the page; in between only the part that moves fast.
    // An animated mode changes everywhere: every picture is of the whole, and none waits for the one before.
    BOOL whole = !self.ready || (!self.animated && moment - self.wholeAt > .16);
    if (whole && self.pending) return;
    if (whole) {
        self.whole = YES;
        self.wholeAt = moment;
    }
    self.pending++;
    self.askedAt = moment;
    __weak HorologiumView *owner = self;
    __weak WKWebView *web = self.dial;
    [self.dial evaluateJavaScript:whole ? @"window.horoTick?.(false)" : @"window.horoTick?.(true)" completionHandler:^(id mode, NSError *error) {
        if (!web || web != owner.dial) return;
        void (^over)(void) = ^{
            owner.pending--;
            if (whole) owner.whole = NO;
        };
        if (![mode isKindOfClass:NSDictionary.class]) { over(); return; }
        WKSnapshotConfiguration *options = [WKSnapshotConfiguration new];
        // Preserve the backing scale. Copy only the painted region, excluding black margins.
        NSRect area = NSIntersectionRect(web.bounds, NSIntegralRect(NSMakeRect(
            [mode[@"x"] doubleValue], [mode[@"y"] doubleValue],
            [mode[@"w"] doubleValue], [mode[@"h"] doubleValue])));
        if (NSIsEmptyRect(area)) { over(); return; }
        options.rect = area;
        BOOL part = [mode[@"part"] boolValue];
        NSSize original = web.bounds.size;
        [web takeSnapshotWithConfiguration:options completionHandler:^(NSImage *image, NSError *failure) {
            if (!web || web != owner.dial) return;
            over();
            if (!image || failure) return;
            dispatch_async(HorologiumView.copying, ^{
                id surface = [HorologiumView surfaceOf:image];
                dispatch_async(dispatch_get_main_queue(), ^{
                    if (!surface || !web || web != owner.dial || !NSEqualSizes(original, web.bounds.size) ||
                        NSDate.timeIntervalSinceReferenceDate-moment > .65 || moment < owner.sampledAt) return;
                    if (!owner.ready) NSLog(@"Horologium AppKit frame %@ preview=%d",mode[@"renderer"],owner.isPreview);
                    NSRect place = NSMakeRect(area.origin.x, owner.isFlipped ? area.origin.y : original.height - NSMaxY(area),
                                              area.size.width, area.size.height);
                    owner.sampledAt = moment;
                    owner.light = [mode[@"light"] ?: @1 floatValue];
                    owner.pictures++;
                    [owner countPicture];
                    if (part) {
                        if (!owner.frameImage) return;
                        owner.partImage = surface;
                        owner.partRect = place;
                        [owner showPictures];
                    } else {
                        owner.frameImage = surface;
                        owner.frameRect = place;
                        owner.partImage = nil;
                        if (!owner.ready) owner.needsDisplay = YES; // the plain clock goes
                        owner.ready = YES;
                        [owner showPictures];
                    }
                });
            });
        }];
    }];
}

// What the layers show follows the pictures held; with none of them, the plain clock of drawRect is in sight.
- (void)showPictures {
    [CATransaction begin];
    CATransaction.disableActions = YES;
    for (CALayer *layer in @[self.wholeLayer, self.partLayer])
        if (layer.superlayer != self.layer) [self.layer addSublayer:layer];
    BOOL shown = self.ready && self.frameImage;
    self.wholeLayer.hidden = !shown;
    self.wholeLayer.opacity = self.partLayer.opacity = self.light;
    self.partLayer.hidden = !shown || !self.partImage;
    if (!shown) self.wholeLayer.contents = nil;
    else [self put:self.frameImage in:self.wholeLayer at:self.frameRect];
    if (self.partLayer.hidden) self.partLayer.contents = nil;
    else [self put:self.partImage in:self.partLayer at:self.partRect];
    [CATransaction commit];
}

- (void)put:(id)picture in:(CALayer *)layer at:(NSRect)place {
    if (picture != layer.contents) layer.contents = picture;
    layer.frame = place;
}

// The pixels as they are, with the name of their colours: what shows them converts them. A surface that nobody uses any
// more is taken again, as making one costs more than filling it.
+ (id)surfaceOf:(NSImage *)image {
    static NSMutableArray<IOSurface *> *pool;
    if (!pool) pool = [NSMutableArray array];
    CGImageRef picture = [image CGImageForProposedRect:nil context:nil hints:nil];
    if (!picture) return nil;
    size_t w = CGImageGetWidth(picture), h = CGImageGetHeight(picture);
    CGColorSpaceRef space = CGImageGetColorSpace(picture);
    IOSurface *surface = nil;
    // The last four may be on their way to the screen, without anybody using them yet.
    for (NSUInteger i = 0; i + 4 < pool.count && !surface; i++)
        if (!pool[i].inUse && (size_t)pool[i].width == w && (size_t)pool[i].height == h) surface = pool[i];
    if (surface) [pool removeObject:surface];
    else surface = [[IOSurface alloc] initWithProperties:@{IOSurfacePropertyKeyWidth: @(w), IOSurfacePropertyKeyHeight: @(h),
        IOSurfacePropertyKeyBytesPerElement: @4, IOSurfacePropertyKeyPixelFormat: @((uint32_t)'BGRA')}];
    if (!surface) return nil;
    [surface lockWithOptions:0 seed:nil];
    CGContextRef pen = CGBitmapContextCreate(surface.baseAddress, w, h, 8, surface.bytesPerRow, space,
        (CGBitmapInfo)kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little);
    if (pen) {
        CGContextSetBlendMode(pen, kCGBlendModeCopy);
        CGContextSetInterpolationQuality(pen, kCGInterpolationNone);
        CGContextDrawImage(pen, CGRectMake(0, 0, w, h), picture);
        CGContextRelease(pen);
    }
    [surface unlockWithOptions:0 seed:nil];
    if (!pen) return nil;
    CFPropertyListRef colours = CGColorSpaceCopyPropertyList(space);
    if (colours) IOSurfaceSetValue((__bridge IOSurfaceRef)surface, kIOSurfaceColorSpace, colours);
    if (colours) CFRelease(colours);
    [pool addObject:surface];
    while (pool.count > 8) [pool removeObjectAtIndex:0];
    return surface;
}

+ (dispatch_queue_t)copying {
    static dispatch_queue_t queue;
    static dispatch_once_t once;
    dispatch_once(&once, ^{
        queue = dispatch_queue_create("it.ansofts.horologium.copying", dispatch_queue_attr_make_with_qos_class(DISPATCH_QUEUE_SERIAL, QOS_CLASS_USER_INTERACTIVE, 0));
    });
    return queue;
}

// The pace that is really reached, for `log show`, every ten seconds.
- (void)countPicture {
    NSTimeInterval now = NSDate.timeIntervalSinceReferenceDate;
    self.counted++;
    if (now - self.countedFrom < 10) return;
    if (self.countedFrom) os_log(OS_LOG_DEFAULT, "Horologium pictures=%{public}.1f a second preview=%{public}d running=%{public}d", self.counted / (now - self.countedFrom), self.isPreview, saverRunning);
    self.counted = 0;
    self.countedFrom = now;
}

- (void)drawRect:(NSRect)rect {
    [NSColor.blackColor setFill];
    NSRectFill(rect);
    if (self.secondary && [self.config[@"monitors"] isEqual:@"primary"]) return;
    if (self.ready && self.frameImage) return; // the layers cover it
    // A cold or terminated WebKit process must not leave the screen blank.
    NSDateComponents *now = [NSCalendar.autoupdatingCurrentCalendar components:NSCalendarUnitHour|NSCalendarUnitMinute|NSCalendarUnitSecond fromDate:NSDate.date];
    NSRect bounds = self.bounds;
    [NSGraphicsContext saveGraphicsState];
    NSAffineTransform *transform = [NSAffineTransform transform];
    [transform translateXBy:NSMidX(bounds) yBy:NSMidY(bounds)];
    [transform scaleBy:MIN(NSWidth(bounds), NSHeight(bounds)) * 0.00375];
    [transform concat];
    [NSColor.whiteColor setStroke];
    for (NSInteger i = 0; i < 12; i++) {
        CGFloat t = i * M_PI / 6;
        NSBezierPath *tick = [NSBezierPath bezierPath];
        tick.lineWidth = i % 3 ? 3 : 5;
        [tick moveToPoint:NSMakePoint(85*sin(t),85*cos(t))];
        [tick lineToPoint:NSMakePoint(100*sin(t),100*cos(t))];
        [tick stroke];
    }
    CGFloat minutes = now.minute + now.second/60.;
    CGFloat turns[] = {(now.hour + minutes/60.)/12., minutes/60., now.second/60.};
    CGFloat lengths[] = {52, 80, 90};
    CGFloat widths[] = {10, 5, 2};
    for (NSInteger i = 0; i < 3; i++) {
        if (i == 2) [NSColor.systemOrangeColor setStroke];
        NSBezierPath *hand = [NSBezierPath bezierPath];
        hand.lineWidth = widths[i];
        [hand moveToPoint:NSZeroPoint];
        [hand lineToPoint:NSMakePoint(lengths[i]*sin(2*M_PI*turns[i]), lengths[i]*cos(2*M_PI*turns[i]))];
        [hand stroke];
    }
    [NSGraphicsContext restoreGraphicsState];
}

// Leave input and dismissal with the ScreenSaver host.
- (NSView *)hitTest:(NSPoint)point { return nil; }
- (BOOL)hasConfigureSheet { os_log(OS_LOG_DEFAULT, "Horologium settings hasConfigureSheet main=%{public}d", NSThread.isMainThread); return YES; }
- (void)refresh:(id)sender {
    BOOL multiple = [self.schema[@"choices"][@"calibre"] count] > 1;
    self.fields[@"rotation"].enabled = multiple;
    self.fields[@"period"].enabled = multiple && self.fields[@"rotation"].integerValue;
    NSPopUpButton *mode = (id)self.fields[@"mode"];
    BOOL cinematic = [mode.selectedItem.representedObject isEqual:@"cinematic"];
    self.fields[@"speed"].enabled = self.fields[@"interval"].enabled = cinematic;
    // The animated modes run at 60 by themselves.
    self.fields[@"fps"].enabled = [mode.selectedItem.representedObject isEqual:@"classic"];
    // Cinematic always writes the time: the box shows it, and what was chosen for the other modes is kept.
    NSControl *digital = self.fields[@"digital"];
    if (cinematic == digital.enabled) {
        if (cinematic) self.chosenDigital = digital.integerValue;
        digital.integerValue = cinematic ? NSControlStateValueOn : self.chosenDigital;
        digital.enabled = !cinematic;
    }
}

- (void)populate:(NSDictionary *)values {
    for (NSString *key in self.fields) {
        NSControl *field = self.fields[key];
        id fallback = self.schema[@"defaults"][key];
        id value = values[key] ?: fallback;
        if ([field isKindOfClass:NSPopUpButton.class]) {
            NSPopUpButton *popup = (id)field;
            NSInteger i = [popup indexOfItemWithRepresentedObject:value];
            [popup selectItemAtIndex:i < 0 ? [popup indexOfItemWithRepresentedObject:fallback] : i];
        } else {
            field.integerValue = [value isKindOfClass:NSNumber.class] ? [value integerValue] : [fallback integerValue];
        }
    }
    ((NSControl *)self.fields[@"digital"]).enabled = YES; // the value just set is the chosen one
    [self refresh:nil];
}

- (NSWindow *)configureSheet {
    NSBundle *module = [NSBundle bundleForClass:HorologiumView.class];
    os_log(OS_LOG_DEFAULT, "Horologium settings configureSheet entered build=%{public}@ main=%{public}d visible=%{public}d attached=%{public}d bundle=%{public}@", module.infoDictionary[@"CFBundleVersion"], NSThread.isMainThread, self.panel.visible, self.panel.sheetParent != nil, module.bundleURL.path);
    @try {
    if (self.panel && self.panel.sheetParent) return self.panel;
    NSURL *url = [[NSBundle bundleForClass:HorologiumView.class] URLForResource:@"options" withExtension:@"json"];
    NSData *data = url ? [NSData dataWithContentsOfURL:url] : nil;
    if (!data) { os_log_error(OS_LOG_DEFAULT, "Horologium settings options.json missing"); return nil; }
    self.schema = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
    self.fields = [NSMutableDictionary dictionary];
    NSDictionary *config = self.config;
    NSString *language = config[@"language"] ?: @"auto";
    BOOL it = [language isEqual:@"it"] || ([language isEqual:@"auto"] && [NSLocale.preferredLanguages.firstObject hasPrefix:@"it"]);
    NSString *(^tr)(NSString *) = ^NSString *(NSString *pair) {
        NSArray *items = [pair componentsSeparatedByString:@"|"];
        return it ? items.firstObject : items.lastObject;
    };
    NSRect rect = NSMakeRect(0,0,500,492);
    self.panel = [[NSWindow alloc] initWithContentRect:rect styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
    self.panel.releasedWhenClosed = NO;
    self.panel.title = @"Horologium";
    NSTabView *tabs = [[NSTabView alloc] initWithFrame:NSMakeRect(12,56,476,420)];
    [self.panel.contentView addSubview:tabs];
    NSView *page = nil;
    CGFloat y = 0;
    for (NSString *key in self.schema[@"keys"]) {
        if (!page || [key isEqual:@"mode"]) {
            NSTabViewItem *tab = [[NSTabViewItem alloc] initWithIdentifier:key];
            tab.label = page ? tr(@"Avanzate|Advanced") : tr(@"Orologio|Clock");
            page = [[NSView alloc] initWithFrame:tabs.contentRect];
            tab.view = page;
            [tabs addTabViewItem:tab];
            y = NSHeight(tabs.contentRect)-36;
        }
        NSString *label = tr(self.schema[@"labels"][key]);
        NSTextField *caption = [NSTextField labelWithString:label];
        caption.frame = NSMakeRect(12,y,274,22);
        [page addSubview:caption];
        NSControl *control;
        NSArray *choices = self.schema[@"choices"][key];
        if (choices) {
            NSPopUpButton *popup = [[NSPopUpButton alloc] initWithFrame:NSZeroRect pullsDown:NO];
            for (id option in choices) {
                NSString *name = self.schema[@"names"][[option description]];
                [popup addItemWithTitle:name ? tr(name) : [option description]];
                popup.lastItem.representedObject = option;
            }
            control = popup;
        } else if ([key isEqual:@"size"] || [key isEqual:@"brightness"]) {
            NSSlider *slider = [NSSlider sliderWithValue:75 minValue:[key isEqual:@"size"] ? 40 : 35 maxValue:[key isEqual:@"size"] ? 88 : 100 target:nil action:nil];
            control = slider;
        } else {
            control = [NSButton checkboxWithTitle:@"" target:nil action:nil];
        }
        control.frame = NSMakeRect(288,y,154,26);
        control.identifier = key;
        control.accessibilityLabel = label;
        control.target = self;
        control.action = @selector(refresh:);
        [page addSubview:control];
        self.fields[key] = control;
        y -= 33;
    }
    [self populate:config];
    NSButton *reset = [NSButton buttonWithTitle:tr(@"Ripristina|Defaults") target:self action:@selector(reset:)];
    NSButton *cancel = [NSButton buttonWithTitle:tr(@"Annulla|Cancel") target:self action:@selector(cancel:)];
    NSButton *save = [NSButton buttonWithTitle:tr(@"Salva|Save") target:self action:@selector(save:)];
    reset.frame = NSMakeRect(12,12,120,32);
    cancel.frame = NSMakeRect(268,12,110,32);
    save.frame = NSMakeRect(378,12,110,32);
    cancel.keyEquivalent = @"\033";
    save.keyEquivalent = @"\r";
    for (NSButton *b in @[reset,cancel,save]) [self.panel.contentView addSubview:b];
    os_log(OS_LOG_DEFAULT, "Horologium settings window returned=%{public}p main=%{public}d", self.panel, NSThread.isMainThread);
    [self recordPresentation:self.panel];
    return self.panel;
    } @catch (NSException *exception) {
        os_log_error(OS_LOG_DEFAULT, "Horologium settings exception %{public}@ reason %{public}@", exception.name, exception.reason);
        return nil;
    }
}

// Records whether the sheet really reached the screen: one that System Settings never presented
// stays attached and fully occluded. tools/screensaver/options-log.sh reads these lines.
- (void)recordPresentation:(NSWindow *)panel {
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 3*NSEC_PER_SEC/2), dispatch_get_main_queue(), ^{
        if (panel != self.panel) return;
        os_log(OS_LOG_DEFAULT, "Horologium settings presented=%{public}d",
               (panel.occlusionState & NSWindowOcclusionStateVisible) != 0);
    });
}

- (void)reset:(id)sender { [self populate:@{}]; }
- (void)cancel:(id)sender { [self dismiss:NSModalResponseCancel]; }
- (void)dismiss:(NSModalResponse)result {
    NSWindow *panel = self.panel;
    os_log(OS_LOG_DEFAULT, "Horologium settings dismiss result=%{public}ld attached=%{public}d", (long)result, panel.sheetParent != nil);
    if (panel.sheetParent) [panel.sheetParent endSheet:panel returnCode:result];
    else if (NSApp.modalWindow == panel) [NSApp stopModalWithCode:result];
    [panel orderOut:nil];
    self.panel = nil;
    self.fields = nil;
}

- (void)save:(id)sender {
    NSMutableDictionary *config = [self.config mutableCopy];
    for (NSString *key in self.fields) {
        NSControl *control = self.fields[key];
        if ([control isKindOfClass:NSPopUpButton.class])
            config[key] = ((NSPopUpButton *)control).selectedItem.representedObject;
        else if (control == self.fields[@"digital"] && !control.enabled)
            config[key] = self.chosenDigital ? @YES : @NO;
        else if ([control isKindOfClass:NSButton.class])
            config[key] = control.integerValue == NSControlStateValueOn ? @YES : @NO;
        else config[key] = @(control.integerValue);
    }
    config[@"saved"] = @(NSDate.date.timeIntervalSince1970);
    NSData *data = [NSJSONSerialization dataWithJSONObject:config options:0 error:nil];
    if (!data) { NSBeep(); return; }
    if (self.ownApp) {
        NSString *file = HorologiumView.sharedFile;
        [NSFileManager.defaultManager createDirectoryAtPath:file.stringByDeletingLastPathComponent withIntermediateDirectories:YES attributes:nil error:nil];
        NSError *error = nil;
        if (![data writeToFile:file options:NSDataWritingAtomic error:&error]) {
            [[NSAlert alertWithError:error] runModal];
            return;
        }
        self.fileDate = [NSFileManager.defaultManager attributesOfItemAtPath:file error:nil].fileModificationDate;
    } else {
        NSUserDefaults *preferences = self.preferences;
        [preferences setObject:data forKey:@"settings"];
        [preferences synchronize];
    }
    [self dismiss:NSModalResponseOK];
    if (self.isAnimating) {
        self.animationTimeInterval = 1.0 / self.pace;
        [self reloadDial];
    }
}
@end
