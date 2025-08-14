import Cocoa
import SafariServices

class ViewController: NSViewController {
    
    @IBOutlet var appNameLabel: NSTextField!
    
    override func viewDidLoad() {
        super.viewDidLoad()
        self.appNameLabel.stringValue = "spotlink"
    }
    
    @IBAction func openSafariExtensionPreferences(_ sender: AnyObject?) {
        // Try launching Safari first to make sure it is running
        let safariBundleId = "com.apple.Safari"
        let extensionId = "com.spotlink.app.extension"

        func openPreferences() {
            DispatchQueue.main.async {
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionId) { error in
                    if let error = error {
                        DispatchQueue.main.async {
                            let alert = NSAlert()
                            alert.messageText = "Could not open Safari extension preferences"
                            alert.informativeText = "\(error.localizedDescription)"
                            alert.alertStyle = .warning
                            alert.addButton(withTitle: "OK")
                            alert.runModal()
                        }
                    }
                }
            }
        }

        // First ask Safari whether it knows about the extension. This helps diagnose why
        // the extension might not appear in the Extensions list.
        if #available(macOS 10.14, *) {
            SFSafariExtensionManager.getStateOfExtension(withIdentifier: extensionId) { (state, error) in
                DispatchQueue.main.async {
                    if let error = error {
                        // Could not query state; still attempt to launch Safari and open prefs
                        NSLog("[spotlink] SFSafariExtensionManager error: \(error.localizedDescription)")
                        // continue to launch Safari and try opening prefs
                    } else if let state = state {
                        if state.isEnabled {
                            NSLog("[spotlink] Extension is installed and enabled")
                        } else {
                            NSLog("[spotlink] Extension is installed but not enabled")
                        }
                    } else {
                        NSLog("[spotlink] Extension state is nil - Safari does not see the extension bundle")
                    }
                    // Regardless of state, ensure Safari is running then open preferences so user can enable/install
                    if let safariURL = NSWorkspace.shared.urlForApplication(withBundleIdentifier: safariBundleId) {
                        if #available(macOS 10.15, *) {
                            let config = NSWorkspace.OpenConfiguration()
                            NSWorkspace.shared.openApplication(at: safariURL, configuration: config) { (app, error) in
                                if let _ = app {
                                    openPreferences()
                                } else {
                                    DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                                        openPreferences()
                                    }
                                }
                            }
                        } else {
                            NSWorkspace.shared.launchApplication(withBundleIdentifier: safariBundleId, options: [], additionalEventParamDescriptor: nil, launchIdentifier: nil)
                            DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                                openPreferences()
                            }
                        }
                    } else {
                        let alert = NSAlert()
                        alert.messageText = "Safari not found"
                        alert.informativeText = "Could not locate the Safari application on this Mac."
                        alert.alertStyle = .warning
                        alert.addButton(withTitle: "OK")
                        alert.runModal()
                    }
                }
            }
            return
        }

        if let safariURL = NSWorkspace.shared.urlForApplication(withBundleIdentifier: safariBundleId) {
            if #available(macOS 10.15, *) {
                let config = NSWorkspace.OpenConfiguration()
                NSWorkspace.shared.openApplication(at: safariURL, configuration: config) { (app, error) in
                    // Wait until Safari is actually running, then open preferences
                    if let _ = app {
                        openPreferences()
                    } else {
                        // Fallback: small delay then try
                        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                            openPreferences()
                        }
                    }
                }
            } else {
                // Fallback for macOS 10.14 and earlier
                NSWorkspace.shared.launchApplication(withBundleIdentifier: safariBundleId, options: [], additionalEventParamDescriptor: nil, launchIdentifier: nil)
                // Attempt to open preferences after a short delay to allow Safari to start
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                    openPreferences()
                }
            }
        } else {
            // Safari not found on this machine
            let alert = NSAlert()
            alert.messageText = "Safari not found"
            alert.informativeText = "Could not locate the Safari application on this Mac."
            alert.alertStyle = .warning
            alert.addButton(withTitle: "OK")
            alert.runModal()
        }
    }
}