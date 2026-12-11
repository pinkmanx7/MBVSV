package com.mbvsv.sangam;

import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import org.apache.cordova.CordovaActivity;
import org.apache.cordova.CordovaWebViewEngine;
import org.apache.cordova.engine.SystemWebViewClient;
import org.apache.cordova.engine.SystemWebViewEngine;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends CordovaActivity {

    private static final String INJECT_JS =
        ";(function(){" +
        "  if(!window.AndroidBridge){return;}" +
        "  window.__SANGAM_ANDROID__=true;" +
        "  window.print=function(){AndroidBridge.printPage();};" +
        "  if(!window.__sangamDownloadPatched){" +
        "    window.__sangamDownloadPatched=true;" +
        "    var orig=HTMLAnchorElement.prototype.click;" +
        "    HTMLAnchorElement.prototype.click=function(){" +
        "      try{" +
        "        if(this.download&&this.href&&this.href.indexOf('blob:')===0){" +
        "          var name=this.download;" +
        "          fetch(this.href).then(function(r){return r.blob();}).then(function(b){" +
        "            var fr=new FileReader();" +
        "            fr.onloadend=function(){var s=String(fr.result);var i=s.indexOf(',');AndroidBridge.saveBase64(name,i>=0?s.substring(i+1):s);};" +
        "            fr.readAsDataURL(b);" +
        "          }).catch(function(){});" +
        "          return;" +
        "        }" +
        "      }catch(e){}" +
        "      return orig.call(this);" +
        "    };" +
        "  }" +
        "  if(!window.__sangamMobileNav){" +
        "    window.__sangamMobileNav=true;" +
        "    var btn=document.createElement('button');btn.id='sangam-mobile-menu';btn.type='button';btn.setAttribute('aria-label','Open menu');btn.innerHTML='<span></span><span></span><span></span>';document.body.appendChild(btn);" +
        "    var ov=document.createElement('div');ov.id='sangam-mobile-overlay';document.body.appendChild(ov);" +
        "    function toggle(){document.body.classList.toggle('sangam-nav-open');}" +
        "    btn.addEventListener('click',toggle);ov.addEventListener('click',toggle);" +
        "    function syncMenu(){btn.style.display=document.querySelector('.app-sidebar')?'flex':'none';}" +
        "    try{new MutationObserver(syncMenu).observe(document.body,{childList:true,subtree:true});}catch(e){}" +
        "    setInterval(syncMenu,700);syncMenu();" +
        "    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.sidebar-menu-item')){document.body.classList.remove('sangam-nav-open');}},true);" +
        "  }" +
        "})();";

    private WebView webView;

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
            });
        } catch (Throwable t) {
            t.printStackTrace();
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

    private String mimeFor(String name) {
        String n = name == null ? "" : name.toLowerCase();
        if (n.endsWith(".xls") || n.endsWith(".xlsx")) return "application/vnd.ms-excel";
        if (n.endsWith(".pdf")) return "application/pdf";
        if (n.endsWith(".csv")) return "text/csv";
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
            Toast.makeText(this, "Saved to " + file.getAbsolutePath(), Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "Could not save file: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private class AndroidBridge {
        @JavascriptInterface
        public void printPage() {
            MainActivity.this.printCurrentPage();
        }

        @JavascriptInterface
        public void saveBase64(String filename, String base64) {
            runOnUiThread(() -> MainActivity.this.saveBase64File(filename, base64));
        }

        @JavascriptInterface
        public String getPlatform() {
            return "android";
        }
    }
}
