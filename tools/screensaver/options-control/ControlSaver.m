// The smallest screen saver with an Options sheet, written as Apple documents it. It tells apart
// a fault of System Settings from a fault of Horologium. Build and install with build.sh.
#import <ScreenSaver/ScreenSaver.h>
#import <os/log.h>

@interface ControlOptionsView : ScreenSaverView
@property(nonatomic,strong) NSWindow *panel;
@end

@implementation ControlOptionsView
- (void)drawRect:(NSRect)rect { [NSColor.systemGreenColor setFill]; NSRectFill(rect); }
- (BOOL)hasConfigureSheet { return YES; }
- (NSWindow *)configureSheet {
    if (!self.panel) {
        self.panel = [[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,500,492) styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
        self.panel.releasedWhenClosed = NO;
        NSButton *close = [NSButton buttonWithTitle:@"Annulla" target:self action:@selector(close:)];
        close.frame = NSMakeRect(268,12,110,32);
        [self.panel.contentView addSubview:close];
    }
    NSWindow *panel = self.panel;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 3*NSEC_PER_SEC/2), dispatch_get_main_queue(), ^{
        os_log(OS_LOG_DEFAULT, "ControlOptions presented=%{public}d", (panel.occlusionState & NSWindowOcclusionStateVisible) != 0);
    });
    return panel;
}
- (void)close:(id)sender {
    [self.panel.sheetParent endSheet:self.panel];
    [self.panel orderOut:nil];
}
@end
