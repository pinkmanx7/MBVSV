package com.mbvsv.sangam;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.apache.cordova.CordovaActivity;
import org.apache.cordova.CordovaWebViewEngine;
import org.apache.cordova.engine.SystemWebViewClient;
import org.apache.cordova.engine.SystemWebViewEngine;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends CordovaActivity {

    /**
     * Minimal early hook. The phone behaviour itself lives in
     * `android-mobile.js` (shipped next to the UI, so it is linted and testable
     * like the rest of the front end); this only guarantees that the print
     * button works even if that asset fails to load.
     */
    private static final String INJECT_JS =
        ";(function(){" +
        "  if(!window.AndroidBridge){return;}" +
        "  window.__SANGAM_ANDROID__=true;" +
        "  window.print=function(){AndroidBridge.printPage();};" +
        "})();";

    private WebView webView;
    private long lastBackPressAt = 0L;
    private Uri lastSavedUri;
    private String lastSavedName;
    private String lastSavedPath;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Bundle extras = getIntent().getExtras();
        if (extras != null && extras.getBoolean("cdvStartInBackground", false)) {
            moveTaskToBack(true);
        }

        loadUrl(launchUrl);
        configureWebView();
    }

    private void configureWebView() {
        try {
            CordovaWebViewEngine engine = appView.getEngine();
            if (!(engine instanceof SystemWebViewEngine)) return;
            final SystemWebViewEngine systemEngine = (SystemWebViewEngine) engine;
            webView = (WebView) systemEngine.getView();

            webView.getSettings().setJavaScriptEnabled(true);
            webView.getSettings().setDomStorageEnabled(true);
            webView.getSettings().setDatabaseEnabled(true);
            webView.getSettings().setAllowFileAccess(true);
            webView.getSettings().setLoadsImagesAutomatically(true);
            webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
            webView.getSettings().setSupportZoom(false);
            webView.getSettings().setBuiltInZoomControls(false);
            webView.getSettings().setDisplayZoomControls(false);
            // A local-only app never scrolls the whole page sideways by accident.
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                webView.getSettings().setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            }

            webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

            webView.setWebViewClient(new SystemWebViewClient(systemEngine) {
                @Override
                public void onPageFinished(WebView view, String url) {
                    super.onPageFinished(view, url);
                    view.evaluateJavascript(INJECT_JS, null);
                }

                @Override
                public boolean shouldOverrideUrlLoading(WebView view, String url) {
                    // Anything that is not the embedded server belongs to the
                    // phone: WhatsApp wishes, dialer, maps, mail.
                    if (url == null) return false;
                    String lower = url.toLowerCase();
                    boolean isLocal = lower.contains("127.0.0.1") || lower.contains("localhost") || lower.startsWith("file:");
                    if (isLocal) return super.shouldOverrideUrlLoading(view, url);
                    if (lower.startsWith("http://") || lower.startsWith("https://")
                            || lower.startsWith("tel:") || lower.startsWith("sms:")
                            || lower.startsWith("mailto:") || lower.startsWith("geo:")
                            || lower.startsWith("market:") || lower.startsWith("whatsapp:")) {
                        openExternal(url);
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, url);
                }
            });
        } catch (Throwable t) {
            t.printStackTrace();
        }
    }

    /**
     * The back key reaches the WebView before the activity's onBackPressed(),
     * and Cordova's engine answers "can this WebView go back?" by consuming the
     * press without navigating. In an app-shell UI (splash -> single page) that
     * makes the back button do nothing at all, so the key is intercepted here
     * first and handed to the app shell.
     */
    @Override
    public boolean dispatchKeyEvent(android.view.KeyEvent event) {
        if (event.getKeyCode() == android.view.KeyEvent.KEYCODE_BACK) {
            if (event.getAction() == android.view.KeyEvent.ACTION_UP
                    && event.getRepeatCount() == 0) {
                onBackPressed();
            }
            return true;
        }
        return super.dispatchKeyEvent(event);
    }

    /**
     * Hardware back: close the drawer, then return to the dashboard, then
     * "press back again to exit". The page itself decides what "back" means;
     * when it cannot use the press we keep the standard Android behaviour.
     */
    @Override
    public void onBackPressed() {
        if (webView != null) {
            try {
                webView.evaluateJavascript(
                        "(function(){try{return !!(window.__sangamBack&&window.__sangamBack());}catch(e){return false;}})()",
                        value -> {
                            // One debug line per press: useful when a support
                            // call is "the back button does nothing".
                            android.util.Log.d("SangamBack", "page consumed back: " + value);
                            if ("true".equals(value)) return;
                            handleExitBack();
                        });
                return;
            } catch (Throwable ignored) {
                // fall through to the default behaviour
            }
        }
        super.onBackPressed();
    }

    private void handleExitBack() {
        long now = System.currentTimeMillis();
        if (now - lastBackPressAt < 2000L) {
            finish();
            return;
        }
        lastBackPressAt = now;
        runOnUiThread(() -> {
            if (webView == null) return;
            webView.evaluateJavascript(
                    "window.__sangamSnackbar&&window.__sangamSnackbar('Press back again to exit');", null);
        });
    }

    private void openExternal(String url) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, "No app can open this link", Toast.LENGTH_LONG).show();
        }
    }

    private void printCurrentPage() {
        runOnUiThread(() -> {
            if (webView == null) return;
            try {
                PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                String jobName = getString(R.string.app_name) + " — Sangam Report";
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(jobName);
                PrintAttributes attrs = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .build();
                printManager.print(jobName, adapter, attrs);
            } catch (Exception e) {
                Toast.makeText(MainActivity.this, "Printing is not available: " + e.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }

    /**
     * Reports that are built in a separate window ("print" buttons) are handed
     * to the print service through an off-screen WebView, so the app never
     * navigates away from the current screen.
     */
    private void printHtml(final String html) {
        if (html == null || html.trim().isEmpty()) return;
        runOnUiThread(() -> {
            try {
                final WebView printer = new WebView(MainActivity.this);
                printer.getSettings().setJavaScriptEnabled(false);
                printer.setLayoutParams(new ViewGroup.LayoutParams(1, 1));
                printer.setWebViewClient(new WebViewClient() {
                    @Override
                    public void onPageFinished(WebView view, String url) {
                        try {
                            PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                            String jobName = getString(R.string.app_name) + " — Sangam Report";
                            PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(jobName);
                            PrintAttributes attrs = new PrintAttributes.Builder()
                                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                    .build();
                            printManager.print(jobName, adapter, attrs);
                        } catch (Exception e) {
                            Toast.makeText(MainActivity.this,
                                    "Printing is not available: " + e.getMessage(), Toast.LENGTH_LONG).show();
                        }
                    }
                });
                printer.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
            } catch (Exception e) {
                Toast.makeText(MainActivity.this, "Could not prepare the report: " + e.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }

    private String mimeFor(String name) {
        String n = name == null ? "" : name.toLowerCase();
        // The Downloads provider appends an extension when the MIME type does
        // not match the name, which turned "Members.xlsx" into "Members.xlsx.xls".
        if (n.endsWith(".xlsx")) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        if (n.endsWith(".xls")) return "application/vnd.ms-excel";
        if (n.endsWith(".pdf")) return "application/pdf";
        if (n.endsWith(".csv")) return "text/csv";
        if (n.endsWith(".html") || n.endsWith(".htm")) return "text/html";
        if (n.endsWith(".json")) return "application/json";
        if (n.endsWith(".txt")) return "text/plain";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
        if (n.endsWith(".db") || n.endsWith(".sqlite")) return "application/octet-stream";
        return "application/octet-stream";
    }

    private void saveBase64File(String filename, String base64) {
        if (filename == null || filename.trim().isEmpty()) filename = "sangam-export";
        if (base64 == null) return;
        try {
            byte[] data = Base64.decode(base64, Base64.DEFAULT);
            String mime = mimeFor(filename);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
                values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Sangam");
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri != null) {
                    OutputStream out = getContentResolver().openOutputStream(uri);
                    if (out != null) {
                        out.write(data);
                        out.close();
                    }
                    lastSavedUri = uri;
                    lastSavedName = filename;
                    lastSavedPath = "Downloads/Sangam/" + filename;
                    Toast.makeText(this, "Saved to Downloads/Sangam/" + filename, Toast.LENGTH_LONG).show();
                    return;
                }
            }

            File dir = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "Sangam");
            if (!dir.exists()) dir.mkdirs();
            File file = new File(dir, filename);
            FileOutputStream out = new FileOutputStream(file);
            out.write(data);
            out.close();
            lastSavedUri = null;
            lastSavedName = filename;
            lastSavedPath = file.getAbsolutePath();
            Toast.makeText(this, "Saved to " + file.getAbsolutePath(), Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "Could not save file: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    /** Phone share sheet for text (member lists, wishes, reminders). */
    private void shareText(String title, String text) {
        try {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.putExtra(Intent.EXTRA_SUBJECT, title == null ? "" : title);
            intent.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
            startActivity(Intent.createChooser(intent, "Share via"));
        } catch (Exception e) {
            Toast.makeText(this, "Nothing available to share with", Toast.LENGTH_LONG).show();
        }
    }

    /**
     * Share the last exported file. On Android 10+ the export lives in the
     * public Downloads folder and can be handed to WhatsApp/Drive directly;
     * older devices fall back to sharing the file name as text.
     */
    private void shareLastFile(String title) {
        if (lastSavedUri == null) {
            String fallback = lastSavedPath != null
                    ? "Sangam export saved at " + lastSavedPath
                    : "Sangam export saved in Downloads/Sangam";
            shareText(title != null && !title.isEmpty() ? title : "Sangam export", fallback);
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType(mimeFor(lastSavedName));
            intent.putExtra(Intent.EXTRA_STREAM, lastSavedUri);
            intent.putExtra(Intent.EXTRA_SUBJECT, title != null && !title.isEmpty() ? title : lastSavedName);
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(intent, "Share via"));
        } catch (Exception e) {
            Toast.makeText(this, "Could not share the file", Toast.LENGTH_LONG).show();
        }
    }

    private class AndroidBridge {
        @JavascriptInterface
        public void printPage() {
            MainActivity.this.printCurrentPage();
        }

        @JavascriptInterface
        public void printHtml(String html) {
            MainActivity.this.printHtml(html);
        }

        @JavascriptInterface
        public void saveBase64(String filename, String base64) {
            runOnUiThread(() -> MainActivity.this.saveBase64File(filename, base64));
        }

        @JavascriptInterface
        public void openExternal(String url) {
            MainActivity.this.openExternal(url);
        }

        @JavascriptInterface
        public void shareText(String title, String text) {
            runOnUiThread(() -> MainActivity.this.shareText(title, text));
        }

        @JavascriptInterface
        public void shareLastFile(String title) {
            runOnUiThread(() -> MainActivity.this.shareLastFile(title));
        }

        @JavascriptInterface
        public void haptic() {
            runOnUiThread(() -> {
                if (webView != null) {
                    webView.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
                }
            });
        }

        @JavascriptInterface
        public String getPlatform() {
            return "android";
        }
    }
}
