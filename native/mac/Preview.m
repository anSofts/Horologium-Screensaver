#import <ScreenSaver/ScreenSaver.h>

@interface ScreenSaverView (HoroKeys)
- (BOOL)handleChronographKey:(NSEvent *)event;
@end

@interface HoroWindow : NSWindow
@end
@implementation HoroWindow
- (BOOL)canBecomeKeyWindow { return YES; }
@end

@interface PreviewController : NSObject <NSApplicationDelegate>
@property(nonatomic,strong) NSWindow *window;
@property(nonatomic,strong) ScreenSaverView *clock;
@end

@implementation PreviewController
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    self.window = [[HoroWindow alloc] initWithContentRect:NSScreen.mainScreen.frame styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
    NSApp.presentationOptions = NSApplicationPresentationAutoHideMenuBar | NSApplicationPresentationAutoHideDock;
    self.window.backgroundColor = NSColor.blackColor;
    self.clock = [[NSClassFromString(@"HorologiumView") alloc] initWithFrame:self.window.contentView.bounds isPreview:NO];
    self.window.contentView = self.clock;
    [self.window makeKeyAndOrderFront:nil];
    [self.clock startAnimation];
    [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown|NSEventMaskLeftMouseDown|NSEventMaskRightMouseDown handler:^NSEvent *(NSEvent *event) {
        if (self.window.attachedSheet) return event;
        if ([self.clock handleChronographKey:event]) return nil;
        if (event.type == NSEventTypeKeyDown && [event.charactersIgnoringModifiers isEqual:@","]) {
            [self.window beginSheet:self.clock.configureSheet completionHandler:nil];
        } else {
            [self.clock stopAnimation];
            [NSApp terminate:nil];
        }
        return nil;
    }];
    [NSApp activateIgnoringOtherApps:YES];
}
@end

int main(void) {
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        PreviewController *controller = [PreviewController new];
        app.delegate = controller;
        [app setActivationPolicy:NSApplicationActivationPolicyRegular];
        [app run];
    }
}
