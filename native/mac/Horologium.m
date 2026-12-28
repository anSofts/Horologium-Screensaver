#import <ScreenSaver/ScreenSaver.h>
#import <WebKit/WebKit.h>
#import <os/log.h>

@interface HorologiumView : ScreenSaverView <WKNavigationDelegate>
@property(nonatomic,strong) WKWebView *dial;
@property(nonatomic,strong) NSWindow *panel;
@property(nonatomic,strong) NSMutableDictionary<NSString *,NSControl *> *fields;
@property(nonatomic,strong) NSDictionary *schema;
@property(nonatomic) BOOL secondary;
@property(nonatomic) BOOL ready;
@property(nonatomic,strong) NSImage *frameImage;
@property(nonatomic) NSRect frameRect;
@property(nonatomic) NSTimeInterval sampledAt;
// Pictures asked of WebKit and not yet received.
@property(nonatomic) NSInteger pending;
// macOS keeps views alive, and animating, after the screen saver has ended: see isWatched.
@property(nonatomic) BOOL ended;
@property(nonatomic) NSTimeInterval startedAt;
@property(nonatomic) NSTimeInterval askedAt;
@property(nonatomic) NSTimeInterval watchedSince;
@property(nonatomic) NSInteger counted;
@property(nonatomic) NSTimeInterval countedFrom;
@end

// Shared by the views of the process: macOS makes the view that it shows just after it has announced the start.
static BOOL saverRunning = NO;
static NSHashTable<HorologiumView *> *views;

@implementation HorologiumView
- (instancetype)initWithFrame:(NSRect)frame isPreview:(BOOL)preview {
    if ((self = [super initWithFrame:frame isPreview:preview])) {
        self.animationTimeInterval = 1.0 / 6; // also drive the clock if WebKit considers the view hidden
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

// Whether somebody may be looking at this view. The host shows its window through another process: here it counts as out of
// sight even while the screen saver is on, so only proof of the contrary slows the clock down. The proof is somebody at work:
// any input ends a screen saver, and a view that goes on through mouse and keyboard is one that macOS has forgotten.
- (BOOL)isWatched {
    if (saverRunning || self.isPreview) return YES;
    NSWindow *window = self.window;
    if (window && (window.occlusionState & NSWindowOcclusionStateVisible)) return YES;
    if (NSDate.timeIntervalSinceReferenceDate - self.startedAt < 20) return YES;
    if ([NSWorkspace.sharedWorkspace.frontmostApplication.bundleIdentifier isEqual:@"com.apple.systempreferences"]) return YES;
    return CGEventSourceSecondsSinceLastEventType(kCGEventSourceStateCombinedSessionState, kCGAnyInputEventType) > 10;
}

- (NSUserDefaults *)preferences {
    return [ScreenSaverDefaults defaultsForModuleWithName:[NSBundle bundleForClass:HorologiumView.class].bundleIdentifier];
}

- (NSDictionary *)config {
    NSData *data = [[self preferences] dataForKey:@"settings"];
    id value = data ? [NSJSONSerialization JSONObjectWithData:data options:0 error:nil] : nil;
    return [value isKindOfClass:NSDictionary.class] ? value : @{};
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
    self.frameImage = nil;
    self.ready = NO;
    self.pending = 0;
    self.needsDisplay = YES;
}

// Pictures a second. A balance in sight turns by more than 4000 degrees a second at its fastest: it gets the pace chosen
// in the options. The dials of the other calibres move in small steps, for which 6 are enough.
- (double)pace {
    NSDictionary *config = self.config;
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
    if (self.ended) return;
    if (self.isReplaced) {
        os_log(OS_LOG_DEFAULT, "Horologium view replaced by a later one");
        self.ended = YES;
        [self releaseDial];
        return;
    }
    NSTimeInterval moment = NSDate.timeIntervalSinceReferenceDate;
    if (self.isWatched) {
        if (!self.watchedSince) {
            self.watchedSince = moment;
            os_log(OS_LOG_DEFAULT, "Horologium watched running=%{public}d occlusion=%{public}lu preview=%{public}d pace=%{public}.0f", saverRunning, (unsigned long)self.window.occlusionState, self.isPreview, self.pace);
        }
    } else {
        if (self.watchedSince) os_log(OS_LOG_DEFAULT, "Horologium not watched: one picture a second");
        self.watchedSince = 0;
        if (moment - self.askedAt < 1) return;
    }
    if (self.watchedSince && moment - MAX(self.sampledAt, self.watchedSince) > .65) {
        self.ready = NO;
        self.needsDisplay = YES;
    }
    // A copy takes about as long as a frame at 60 Hz: a second one starts before the first has arrived.
    if (!self.dial || self.pending > (self.pace > 30 ? 1 : 0) || self.dial.loading) return;
    self.pending++;
    self.askedAt = moment;
    __weak HorologiumView *owner = self;
    __weak WKWebView *web = self.dial;
    NSTimeInterval now = NSDate.timeIntervalSinceReferenceDate;
    [self.dial evaluateJavaScript:@"window.horoTick?.()" completionHandler:^(id mode, NSError *error) {
        if (!web || web != owner.dial) return;
        if (![mode isKindOfClass:NSDictionary.class]) { owner.pending--; return; }
        WKSnapshotConfiguration *options = [WKSnapshotConfiguration new];
        // Preserve the backing scale. Copy only the painted region, excluding black margins.
        NSRect area = NSIntersectionRect(web.bounds, NSIntegralRect(NSMakeRect(
            [mode[@"x"] doubleValue], [mode[@"y"] doubleValue],
            [mode[@"w"] doubleValue], [mode[@"h"] doubleValue])));
        if (NSIsEmptyRect(area)) { owner.pending--; return; }
        options.rect = area;
        NSSize original = web.bounds.size;
        [web takeSnapshotWithConfiguration:options completionHandler:^(NSImage *image, NSError *failure) {
            if (!web || web != owner.dial) return;
            owner.pending--;
            if (!image || failure || !NSEqualSizes(original, web.bounds.size) || NSDate.timeIntervalSinceReferenceDate-now > .65 || now < owner.sampledAt) return;
            if (!owner.ready) NSLog(@"Horologium AppKit frame %@ preview=%d",mode[@"renderer"],owner.isPreview);
            owner.frameImage = image;
            owner.frameRect = NSMakeRect(area.origin.x, owner.isFlipped ? area.origin.y : original.height - NSMaxY(area),
                                         area.size.width, area.size.height);
            owner.sampledAt = now;
            [owner countPicture];
            owner.ready = YES;
            owner.needsDisplay = YES;
        }];
    }];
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
    if (self.ready && self.frameImage) {
        [self.frameImage drawInRect:self.frameRect fromRect:NSZeroRect operation:NSCompositingOperationCopy fraction:1 respectFlipped:YES hints:nil];
        return;
    }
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
        else if ([control isKindOfClass:NSButton.class])
            config[key] = control.integerValue == NSControlStateValueOn ? @YES : @NO;
        else config[key] = @(control.integerValue);
    }
    NSData *data = [NSJSONSerialization dataWithJSONObject:config options:0 error:nil];
    if (!data) { NSBeep(); return; }
    NSUserDefaults *preferences = self.preferences;
    [preferences setObject:data forKey:@"settings"];
    [preferences synchronize];
    [self dismiss:NSModalResponseOK];
    if (self.isAnimating) {
        self.animationTimeInterval = 1.0 / self.pace;
        [self reloadDial];
    }
}
@end
