#import <ScreenSaver/ScreenSaver.h>

// The options of the screen saver in a window of their own, for when macOS does not show its sheet.
int main(void) {
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        app.activationPolicy = NSApplicationActivationPolicyRegular;
        NSMenu *bar = [NSMenu new], *menu = [NSMenu new];
        [menu addItemWithTitle:[NSLocale.preferredLanguages.firstObject hasPrefix:@"it"] ? @"Esci" : @"Quit" action:@selector(terminate:) keyEquivalent:@"q"];
        [bar addItem:[NSMenuItem new]];
        bar.itemArray.firstObject.submenu = menu;
        app.mainMenu = bar;
        [app finishLaunching];
        ScreenSaverView *view = [[NSClassFromString(@"HorologiumView") alloc] initWithFrame:NSMakeRect(0, 0, 320, 200) isPreview:YES];
        NSWindow *panel = view.configureSheet;
        if (!panel) return 1;
        panel.title = [NSLocale.preferredLanguages.firstObject hasPrefix:@"it"] ? @"Impostazioni di Horologium" : @"Horologium settings";
        [panel center];
        [app activateIgnoringOtherApps:YES];
        [app runModalForWindow:panel];
    }
    return 0;
}
