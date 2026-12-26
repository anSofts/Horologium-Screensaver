#import <ScreenSaver/ScreenSaver.h>
#import <WebKit/WebKit.h>

// The controller retains handlers. Keep the link back to the sheet owner weak.
@interface HoroBridge : NSObject <WKScriptMessageHandler>
@property(nonatomic,weak) id<WKScriptMessageHandler> owner;
@end
@implementation HoroBridge
- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    [self.owner userContentController:controller didReceiveScriptMessage:message];
}
@end

@interface HorologiumView : ScreenSaverView <WKNavigationDelegate, WKScriptMessageHandler>
@property(nonatomic,strong) WKWebView *dial;
@property(nonatomic,strong) NSWindow *panel;
@property(nonatomic,strong) WKWebView *form;
@property(nonatomic) BOOL secondary;
@property(nonatomic) BOOL ready;
@property(nonatomic,strong) NSImage *frameImage;
@property(nonatomic) NSTimeInterval sampledAt;
@property(nonatomic) BOOL checking;
@end

@implementation HorologiumView
- (instancetype)initWithFrame:(NSRect)frame isPreview:(BOOL)preview {
    if ((self = [super initWithFrame:frame isPreview:preview])) {
        self.animationTimeInterval = 1.0 / 6; // also drive the clock if WebKit considers the view hidden
    }
    return self;
}

- (NSUserDefaults *)preferences {
    return [ScreenSaverDefaults defaultsForModuleWithName:[NSBundle bundleForClass:HorologiumView.class].bundleIdentifier];
}

- (NSDictionary *)config {
    NSData *data = [[self preferences] dataForKey:@"settings"];
    id value = data ? [NSJSONSerialization JSONObjectWithData:data options:0 error:nil] : nil;
    return [value isKindOfClass:NSDictionary.class] ? value : @{};
}

- (WKWebView *)createWebView:(NSRect)rect settings:(BOOL)settings {
    NSURL *url = [[NSBundle bundleForClass:HorologiumView.class] URLForResource:@"index" withExtension:@"html"];
    NSString *html = url ? [NSString stringWithContentsOfURL:url encoding:NSUTF8StringEncoding error:nil] : nil;
    if (!html) return nil;
    NSDictionary *args = @{@"settings": @(settings), @"secondary": @(!settings && self.secondary), @"config": self.config};
    NSData *json = [NSJSONSerialization dataWithJSONObject:args options:0 error:nil];
    NSString *script = [NSString stringWithFormat:@"window.horo=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('%@'),c=>c.charCodeAt(0))));", [json base64EncodedStringWithOptions:0]];
    WKWebViewConfiguration *options = [WKWebViewConfiguration new];
    options.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    [options.userContentController addUserScript:[[WKUserScript alloc] initWithSource:script injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
    if (settings) {
        HoroBridge *bridge = [HoroBridge new];
        bridge.owner = self;
        [options.userContentController addScriptMessageHandler:bridge name:@"horologium"];
    }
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
    self.ready = self.checking = NO;
    self.needsDisplay = YES;
}

- (void)startAnimation {
    if (!self.isAnimating) [super startAnimation];
    [self reloadDial];
}

- (void)reloadDial {
    [self releaseDial];
    NSScreen *screen = self.window.screen;
    self.secondary = !self.isPreview && screen && ![screen isEqual:NSScreen.screens.firstObject];
    if (self.secondary && [self.config[@"monitors"] isEqual:@"primary"]) return;
    self.dial = [self createWebView:self.bounds settings:NO];
    self.dial.alphaValue = 0;
    if (self.dial) [self addSubview:self.dial];
}

- (void)stopAnimation {
    [self releaseDial];
    [super stopAnimation];
}

- (void)animateOneFrame {
    if (NSDate.timeIntervalSinceReferenceDate - self.sampledAt > .65) {
        self.ready = NO;
        self.needsDisplay = YES;
    }
    if (!self.dial || self.checking || self.dial.loading) return;
    self.checking = YES;
    __weak HorologiumView *owner = self;
    __weak WKWebView *web = self.dial;
    NSTimeInterval now = NSDate.timeIntervalSinceReferenceDate;
    [self.dial evaluateJavaScript:@"window.horoTick?.()" completionHandler:^(id mode, NSError *error) {
        if (!web || web != owner.dial) return;
        if (![mode isKindOfClass:NSString.class]) { owner.checking = NO; return; }
        WKSnapshotConfiguration *options = [WKSnapshotConfiguration new];
        options.snapshotWidth = @(MIN(800, NSWidth(web.bounds)));
        [web takeSnapshotWithConfiguration:options completionHandler:^(NSImage *image, NSError *failure) {
            if (!web || web != owner.dial) return;
            owner.checking = NO;
            if (!image || failure || NSDate.timeIntervalSinceReferenceDate-now > .65) return;
            if (!owner.ready) NSLog(@"Horologium AppKit frame %@ preview=%d",mode,owner.isPreview);
            owner.frameImage = image;
            owner.sampledAt = now;
            owner.ready = YES;
            owner.needsDisplay = YES;
        }];
    }];
}

- (void)drawRect:(NSRect)rect {
    [NSColor.blackColor setFill];
    NSRectFill(rect);
    if (self.secondary && [self.config[@"monitors"] isEqual:@"primary"]) return;
    if (self.ready && self.frameImage) {
        [self.frameImage drawInRect:self.bounds];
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
- (BOOL)hasConfigureSheet { return YES; }
- (NSWindow *)configureSheet {
    if (self.panel) return self.panel;
    NSRect screen = NSScreen.mainScreen.visibleFrame;
    NSRect box = NSMakeRect(0, 0, MIN(620, NSWidth(screen)*.92), MIN(710, NSHeight(screen)*.8));
    self.panel = [[NSPanel alloc] initWithContentRect:box styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
    self.panel.title = @"Horologium Screensaver";
    self.form = [self createWebView:NSMakeRect(0, 44, NSWidth(box), NSHeight(box)-44) settings:YES];
    if (self.form) [self.panel.contentView addSubview:self.form];
    BOOL it = [NSLocale.preferredLanguages.firstObject hasPrefix:@"it"];
    NSButton *cancel = [NSButton buttonWithTitle:it ? @"Annulla" : @"Cancel" target:self action:@selector(cancel:)];
    cancel.frame = NSMakeRect(12, 6, 112, 32);
    cancel.keyEquivalent = @"\033";
    [self.panel.contentView addSubview:cancel];
    return self.panel;
}

- (void)cancel:(id)sender { [self dismiss:NSModalResponseCancel]; }
- (void)dismiss:(NSModalResponse)result {
    [self.panel.sheetParent endSheet:self.panel returnCode:result];
    [self.panel orderOut:nil];
    [self.form stopLoading];
    self.form = nil;
    self.panel = nil;
}

- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if (message.webView != self.form || !message.frameInfo.mainFrame || ![message.body isKindOfClass:NSString.class]) return;
    NSData *data = [message.body dataUsingEncoding:NSUTF8StringEncoding];
    if (data.length > 16384 || ![[NSJSONSerialization JSONObjectWithData:data options:0 error:nil] isKindOfClass:NSDictionary.class]) return;
    [self.preferences setObject:data forKey:@"settings"];
    [self dismiss:NSModalResponseOK];
    if (self.isAnimating) [self reloadDial];
}
@end
