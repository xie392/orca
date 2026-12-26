import AppKit
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let win = NSWindow(contentRect: NSRect(x: 20, y: 20, width: 780, height: 700), styleMask: [.borderless], backing: .buffered, defer: false)
for (p, f) in zip(panes, frames(0, 0, 390, 350)) { win.contentView!.addSubview(p.make(f)) }
win.orderFrontRegardless()
app.run()
