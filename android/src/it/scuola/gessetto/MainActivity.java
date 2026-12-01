package it.scuola.gessetto;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

/**
 * Gessetto per Android: una finestra che mostra la lavagna (assets/index.html).
 * La pagina e' servita dall'interno dell'app all'indirizzo riservato https://appassets.androidplatform.net/,
 * cosi' i dati salvati (IndexedDB, localStorage) restano sempre allo stesso posto, dentro l'app.
 * L'app non cambia impostazioni di sistema e non interferisce con le altre applicazioni:
 * lo schermo intero vale solo mentre Gessetto e' in primo piano.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/index.html";
    private static final int REQ_OPEN = 1, REQ_SAVE = 2;

    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private byte[] pendingData;
    private volatile boolean fullscreen = true;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);

        web = new WebView(this);
        web.setBackgroundColor(0xff26323a);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);          /* lo zoom lo gestisce la lavagna */
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setTextZoom(100);               /* la dimensione dei caratteri di sistema non deforma i pulsanti */
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSaveFormData(false);

        web.addJavascriptInterface(new Bridge(), "GessettoAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        applyFullscreen();
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    /* ---------- pagina servita dall'interno dell'app ---------- */
    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (!HOST.equals(u.getHost())) return null;   /* internet: solo per il collegamento col telefono */
            String p = u.getPath();
            if (p == null || p.equals("/") || p.equals("") || p.matches("/guarda/?")) p = "/index.html";
            if (p.contains("..")) return notFound();
            try {
                InputStream in = getAssets().open(p.substring(1));
                WebResourceResponse r = new WebResourceResponse(mime(p), mime(p).startsWith("text") ? "utf-8" : null, in);
                Map<String, String> h = new HashMap<String, String>();
                h.put("Cache-Control", "no-cache");
                r.setResponseHeaders(h);
                return r;
            } catch (Exception e) {
                return notFound();
            }
        }

        @Override
        @SuppressWarnings("deprecation")
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            Uri u = Uri.parse(url);
            if (HOST.equals(u.getHost())) return false;
            String sc = u.getScheme();
            if ("http".equals(sc) || "https".equals(sc)) {   /* i siti esterni si aprono nel browser normale */
                try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
                catch (ActivityNotFoundException e) { }
            }
            return true;
        }
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new java.io.ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String p) {
        p = p.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/json";
        return "application/octet-stream";
    }

    /* ---------- scelta di file (immagini, PDF, lavagne da importare) ---------- */
    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            ArrayList<String> types = new ArrayList<String>();
            boolean any = false;
            for (String a : params.getAcceptTypes()) {
                for (String t : a.split(",")) {
                    t = t.trim();
                    if (t.isEmpty()) continue;
                    if (t.contains("/") && !t.contains("json")) types.add(t); else any = true;   /* ".json" non ha un tipo affidabile su Android */
                }
            }
            i.setType("*/*");
            if (!any && !types.isEmpty()) i.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
            if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try { startActivityForResult(i, REQ_OPEN); }
            catch (ActivityNotFoundException e) { fileCb = null; cb.onReceiveValue(null); return false; }
            return true;
        }
    }

    /* ---------- ponte con la pagina ---------- */
    private class Bridge {
        @JavascriptInterface
        public void saveFile(final String name, final String mime, String base64) {
            final byte[] data;
            try { data = Base64.decode(base64, Base64.DEFAULT); } catch (Exception e) { return; }
            runOnUiThread(new Runnable() { public void run() {
                pendingData = data;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
                i.putExtra(Intent.EXTRA_TITLE, name);
                try { startActivityForResult(i, REQ_SAVE); }
                catch (ActivityNotFoundException e) { pendingData = null; toast("Questo dispositivo non permette di salvare file."); }
            }});
        }

        @JavascriptInterface
        public boolean isFullscreen() { return fullscreen; }

        @JavascriptInterface
        public void setFullscreen(boolean on) {
            fullscreen = on;
            runOnUiThread(new Runnable() { public void run() { applyFullscreen(); } });
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_OPEN) {
            if (fileCb == null) return;
            Uri[] out = null;
            if (res == RESULT_OK && data != null) {
                ClipData c = data.getClipData();
                if (c != null && c.getItemCount() > 0) {
                    out = new Uri[c.getItemCount()];
                    for (int k = 0; k < out.length; k++) out[k] = c.getItemAt(k).getUri();
                } else if (data.getData() != null) out = new Uri[] { data.getData() };
            }
            fileCb.onReceiveValue(out);
            fileCb = null;
        } else if (req == REQ_SAVE) {
            byte[] d = pendingData;
            pendingData = null;
            if (res != RESULT_OK || data == null || data.getData() == null || d == null) { toast("Salvataggio annullato."); return; }
            try {
                OutputStream os = getContentResolver().openOutputStream(data.getData());
                os.write(d);
                os.close();
                toast("Salvato.");
            } catch (Exception e) {
                toast("Salvataggio non riuscito.");
            }
        }
    }

    /* ---------- schermo intero solo per questa finestra ---------- */
    @SuppressWarnings("deprecation")
    private void applyFullscreen() {
        View v = getWindow().getDecorView();
        if (fullscreen) {
            v.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        } else {
            v.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyFullscreen();
    }

    private void toast(String t) { Toast.makeText(this, t, Toast.LENGTH_SHORT).show(); }

    /* ---------- salvataggio quando si esce o si cambia app ---------- */
    private void saveNow() {
        if (web != null) web.evaluateJavascript("try{window.dispatchEvent(new Event('pagehide'))}catch(e){}", null);
    }

    @Override
    protected void onPause() {
        saveNow();
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        applyFullscreen();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    /* il tasto Indietro non chiude la lavagna: la mette da parte, come il tasto Home */
    @Override
    public void onBackPressed() {
        saveNow();
        moveTaskToBack(true);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("GessettoAndroid");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
