import WebKit
@_silgen_name("proc_pid_rusage") func pidRusage(_ pid: Int32, _ flavor: Int32, _ buf: UnsafeMutableRawPointer) -> Int32
/// [physical footprint, lifetime peak] in bytes, from rusage_info_v4.
func footprint(_ pid: Int32) -> [UInt64] {
  let b = UnsafeMutableRawPointer.allocate(byteCount: 512, alignment: 8); defer { b.deallocate() }
  guard pidRusage(pid, 4, b) == 0 else { return [] }
  return [b.load(fromByteOffset: 72, as: UInt64.self), b.load(fromByteOffset: 240, as: UInt64.self)]
}
/// argv: <engines, comma separated> <text> <dir>
let args = ProcessInfo.processInfo.arguments
let start = Date().timeIntervalSince1970 * 1000 + 20000
final class Pane: NSObject, WKScriptMessageHandlerWithReply {
  let name: String, slot: Int; var web: WKWebView!
  init(_ n: String, _ s: Int) { name = n; slot = s; super.init() }
  func make(_ f: CGRect) -> WKWebView {
    let c = WKWebViewConfiguration(); c.processPool = WKProcessPool(); c.websiteDataStore = .nonPersistent()
    c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "host")
    let r = Bundle.main.resourceURL!
    func text(_ n: String) -> String { try! String(contentsOf: r.appendingPathComponent(n), encoding: .utf8) }
    c.userContentController.addUserScript(WKUserScript(source: "window.__TEXT=\"\(args[2])\";window.__AT=\(start + Double(slot) * 30000);\n" + text("hooks.js"), injectionTime: .atDocumentStart, forMainFrameOnly: true))
    c.userContentController.addUserScript(WKUserScript(source: text("driver.js"), injectionTime: .atDocumentEnd, forMainFrameOnly: true))
    web = WKWebView(frame: f, configuration: c); web.loadHTMLString(text(name + ".html"), baseURL: nil); return web
  }
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
    let b = m.body as! [String: Any]
    if b["t"] as! String == "foot" {
      let p = (web.value(forKey: "_webProcessIdentifier") as! NSNumber).int32Value
      let g = (web.value(forKey: "_gpuProcessIdentifier") as? NSNumber)?.int32Value ?? 0
      replyHandler(["pid": p, "web": footprint(p).map { Double($0) }, "gpu": footprint(g).map { Double($0) }], nil)
    } else {
      try! Data((b["data"] as! String).utf8).write(to: URL(fileURLWithPath: args[3]).appendingPathComponent(name + ".json"), options: .atomic); replyHandler("ok", nil)
    }
  }
}
let panes = args[1].split(separator: ",").enumerated().map { Pane(String($1), $0) }
func frames(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> [CGRect] { (0..<4).map { CGRect(x: x + CGFloat($0 % 2) * w, y: y + CGFloat($0 / 2) * h, width: w, height: h) } }
