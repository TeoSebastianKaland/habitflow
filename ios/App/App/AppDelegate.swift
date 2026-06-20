import UIKit
import Capacitor

/// Capacitor's `CAPBridgeViewController` hard-disables the WKWebView's
/// rubber-band overscroll (`scrollView.bounces = false` in `prepareWebView`,
/// which is private and can't be overridden). We re-enable it here so every
/// page gets the native iOS spring — scroll a little past the end and it
/// retraces back. `loadView()` (which builds the web view) runs before
/// `viewDidLoad`, so `webView` is available by the time this fires.
class MainViewController: CAPBridgeViewController {
    // Warm paper (#F3F1EA) — matches the web `--background` token. Capacitor
    // paints the web view + scroll view with `UIColor.systemBackground`, which
    // is BLACK while the device is in dark appearance; the rubber-band gutter
    // (and the area behind the notch) then flashes black on overscroll. Pin all
    // three native surfaces to paper so the gutter reads as background. This is
    // static (the approved design is light); it won't follow an in-app theme
    // toggle, but keeps the native chrome on-brand for the default experience.
    private let paper = UIColor(red: 243 / 255, green: 241 / 255, blue: 234 / 255, alpha: 1)

    override func viewDidLoad() {
        super.viewDidLoad()
        webView?.scrollView.bounces = true
        webView?.scrollView.alwaysBounceVertical = true
        view.backgroundColor = paper
        webView?.backgroundColor = paper
        webView?.scrollView.backgroundColor = paper
    }
}

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // Called when the app was launched with a url. Feel free to add additional processing here,
        // but if you want the App API to support tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        // Called when the app was launched with an activity, including Universal Links.
        // Feel free to add additional processing here, but if you want the App API to support
        // tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

}
