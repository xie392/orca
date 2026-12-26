import UIKit
@objc(HostScene) final class HostScene: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  func scene(_ s: UIScene, willConnectTo _: UISceneSession, options _: UIScene.ConnectionOptions) {
    let w = UIWindow(windowScene: s as! UIWindowScene), vc = UIViewController(); w.rootViewController = vc; w.makeKeyAndVisible(); window = w
    UIApplication.shared.isIdleTimerDisabled = true
    for (p, f) in zip(panes, frames(0, 60, w.bounds.width / 2, 330)) { vc.view.addSubview(p.make(f)) }
  }
}
@objc(HostApp) final class HostApp: UIResponder, UIApplicationDelegate {}
UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, "HostApp")
