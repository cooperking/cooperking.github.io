package io.github.cooperking.quiz;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Quizzes on a Fire TV: the players' page full screen, worked by the remote. The page knows it's on a TV from the browser's name
 * (QUIZTV) and moves between buttons with the arrows itself; OK reaches it as a key. Back asks the page first
 * (window.grifflixTV.back()): it closes whatever is open, then leaves the quiz for the code box, then closes the app.
 * Menu: put in another code, reload, look for a new version. The screen stays on during a quiz (QUIZTV.playing).
 * Clips are played by the app itself (Film: ExoPlayer, behind the page) when the page asks (QUIZTV.nvOpen).
 * Updates: quizzes/tv.json names the newest build; a newer one is offered, downloaded and handed to the TV's installer.
 */
public class MainActivity extends Activity {
    static final String HOME = "https://griffquiz.com/";
    static final String TAG = "QUIZTV";
    static final String UPDATE_INFO = "https://cooperking.github.io/quizzes/tv.json";
    static final String UPDATE_APK = "https://cooperking.github.io/quizzes/tv.apk";
    static final int GROUND = Color.BLACK;

    WebView web;
    FrameLayout root;
    View full;   // a video the page put full screen
    WebChromeClient.CustomViewCallback fullDone;
    Film film;   // the film player, made when the first film's opened
    SharedPreferences prefs;
    final Handler later = new Handler(Looper.getMainLooper());
    String pendingApk;
    volatile boolean updating;
    boolean handedOver, offering;
    AlertDialog offered;   // the question whether to install a new version
    long lastCheck;
    final Runnable autoCheck = new Runnable() { public void run() { checkForUpdate(false); } };

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        prefs = getSharedPreferences("quiz", MODE_PRIVATE);
        root = new FrameLayout(this);
        root.setBackgroundColor(GROUND);
        setContentView(root);
        makeWeb();
        web.requestFocus();
        begin(saved);
        new File(getCacheDir(), ApkProvider.NAME).delete();   // an update already installed (this is it)
    }

    /** The quiz's own pages, at either address. They stay in the app. */
    static boolean ours(Uri u) {
        if (!"https".equals(u.getScheme()) || u.getHost() == null) return false;
        return u.getHost().equals("griffquiz.com") || (u.getHost().equals("cooperking.github.io") && u.getPath() != null && u.getPath().startsWith("/quizzes"));
    }

    // ---- What the test app (test/) does in its own way
    /** The first page. */
    void begin(Bundle saved) { if (saved != null) web.restoreState(saved); else web.loadUrl(HOME); }
    /** Whether a page stays in the app. */
    boolean stays(Uri u) { return ours(u); }
    /** The page has begun to load, or has loaded. */
    void started(String url) { }
    void loaded(String url) { }
    /** Something the page or the app said. */
    void told(String level, String text) { }
    /** Back, with nothing on the page left to close. */
    void close() { finish(); }
    /** Whether the screen stays on. */
    void awake(boolean on) {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    /** How loud clips are at most, from 0 to 1. */
    double loud() { return 1; }
    /** The app's name, where people find it, and where its newest version is named. */
    String name() { return "Griffquiz"; }
    String place() { return "griffquiz.com/tv"; }
    String updateInfo() { return UPDATE_INFO; }

    void makeWeb() {
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WebView.setWebContentsDebuggingEnabled(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);   // the sign-in and the page's settings
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setTextZoom(100);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " QUIZTV/2");
        web.setBackgroundColor(GROUND);
        web.addJavascriptInterface(new Bridge(), "QUIZTV");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                if (!req.isForMainFrame()) return false;
                Uri u = req.getUrl();
                if (stays(u)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
                catch (ActivityNotFoundException e) { Toast.makeText(MainActivity.this, "Nothing on this TV opens that link", Toast.LENGTH_SHORT).show(); }
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap icon) { if (view == web) MainActivity.this.started(url); }

            @Override
            public void onPageFinished(WebView view, String url) { if (view == web) MainActivity.this.loaded(url); }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {   // the page's process stopped: a new view, not a closed app
                if (view != web) return true;
                told("app", "the page's process stopped" + (d != null && Build.VERSION.SDK_INT >= 26 ? d.didCrash() ? ": it crashed" : ": the TV took its memory" : ""));
                if (film != null) film.stop();
                String url = view.getUrl();
                root.removeView(view);
                view.destroy();
                makeWeb();
                web.loadUrl(url != null && url.startsWith("https://") ? url : HOME);
                web.requestFocus();
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                told("load", err.getErrorCode() + " " + err.getDescription() + " " + req.getUrl());
                if (!req.isForMainFrame()) return;
                String back = req.getUrl().toString().replace("'", "%27");
                view.loadDataWithBaseURL(null,
                    "<html><body style=\"margin:0;height:100vh;display:flex;align-items:center;justify-content:center;"
                    + "background:#cf3219;color:#fff;font:24px sans-serif;text-align:center\"><div>Can't reach the quiz just now."
                    + "<br><br><button autofocus style=\"font:18px sans-serif;padding:12px 28px;border-radius:30px;border:0\" "
                    + "onclick=\"location.href='" + back + "'\">Try again</button></div></body></html>",
                    "text/html", "utf-8", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View v, CustomViewCallback done) {
                if (full != null) { done.onCustomViewHidden(); return; }
                full = v; fullDone = done;
                root.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
            }

            @Override
            public void onHideCustomView() { leaveFull(); }

            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                told(m.messageLevel().name().toLowerCase(java.util.Locale.ROOT), m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR || m.messageLevel() == ConsoleMessage.MessageLevel.WARNING)
                    Log.w(TAG, "page: " + m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }

            @Override
            public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }
        });
    }

    void leaveFull() {
        if (full == null) return;
        root.removeView(full);
        full = null;
        web.setVisibility(View.VISIBLE);
        if (fullDone != null) fullDone.onCustomViewHidden();
        fullDone = null;
        web.requestFocus();
    }

    Film film() { if (film == null) { film = new Film(this, root); film.volume(loud()); } return film; }

    /** Called by the page. */
    class Bridge {
        // ---- a clip, played by the app (Film)
        @JavascriptInterface
        public void nvOpen(final String url, final double at, final boolean play, final int n) {
            if (url == null || !url.startsWith("https://")) return;
            runOnUiThread(new Runnable() { public void run() { film().open(url, at, play, n); } });
        }

        @JavascriptInterface
        public void nvPlay() { runOnUiThread(new Runnable() { public void run() { film().play(); } }); }

        @JavascriptInterface
        public void nvPause() { runOnUiThread(new Runnable() { public void run() { if (film != null) film.pause(); } }); }

        @JavascriptInterface
        public void nvSeek(final double secs) { runOnUiThread(new Runnable() { public void run() { if (film != null) film.seek(secs); } }); }

        @JavascriptInterface
        public void nvVolume(final double v) { runOnUiThread(new Runnable() { public void run() { film().volume(v * loud()); } }); }

        @JavascriptInterface
        public void nvRate(final double r) { runOnUiThread(new Runnable() { public void run() { film().rate(r); } }); }

        @JavascriptInterface
        public void nvStop() { runOnUiThread(new Runnable() { public void run() { if (film != null) film.stop(); } }); }

        @JavascriptInterface
        public void playing(final boolean on) {   // the screen stays on while a film plays
            runOnUiThread(new Runnable() {
                public void run() { awake(on); }
            });
        }

        @JavascriptInterface
        public int build() { return myBuild(); }

        @JavascriptInterface
        public void keyboard() {   // a box on the page chosen with OK: the TV's keyboard up for it
            runOnUiThread(new Runnable() {
                public void run() {
                    web.requestFocus();
                    android.view.inputmethod.InputMethodManager im = (android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                    if (im != null) { im.showSoftInput(web, android.view.inputmethod.InputMethodManager.SHOW_FORCED); }
                }
            });
        }
    }

    void page(String k) { web.evaluateJavascript("window.grifflixTV && grifflixTV.key('" + k + "')", null); }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        boolean first = e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0;
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_BACK:
                if (e.getAction() == KeyEvent.ACTION_UP) {
                    if (full != null) { leaveFull(); return true; }
                    web.evaluateJavascript("window.grifflixTV ? grifflixTV.back() : 'page'", new ValueCallback<String>() {
                        public void onReceiveValue(String r) {
                            if ("\"done\"".equals(r)) return;
                            String u = web.getUrl();
                            if (u != null && u.matches(".*#[A-Za-z]{5}$")) leave(); else close();
                        }
                    });
                }
                return true;
            case KeyEvent.KEYCODE_MENU:
                if (first) menu();
                return true;
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_PLAY:
            case KeyEvent.KEYCODE_MEDIA_PAUSE:
                if (first) page("play");
                return true;
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
            case KeyEvent.KEYCODE_MEDIA_NEXT:
                if (first) page("ff");
                return true;
            case KeyEvent.KEYCODE_MEDIA_REWIND:
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS:
                if (first) page("rew");
                return true;
            default:
                return super.dispatchKeyEvent(e);
        }
    }

    /** Out of the quiz, back to the box for a code. */
    void leave() {
        if (film != null) film.stop();
        web.evaluateJavascript("history.replaceState(null,'',location.pathname);location.reload()", null);
    }

    void menu() {
        final boolean tex = prefs.getBoolean("texture", false);
        String[] items = { "Put in another code", "Reload", "Check for a new version", tex ? "Clips: the usual way" : "Clips show no picture: try the other way" };
        new AlertDialog.Builder(this)
            .setTitle(name() + " · build " + myBuild())
            .setItems(items, new DialogInterface.OnClickListener() {
                public void onClick(DialogInterface d, int which) {
                    if (which == 0) leave();
                    else if (which == 1) web.reload();
                    else if (which == 2) checkForUpdate(true);
                    else {
                        prefs.edit().putBoolean("texture", !tex).apply();
                        if (film != null) { film.drop(); film = null; }
                        web.reload();
                    }
                }
            })
            .show();
    }

    // ---- updates (tv.json says which build is newest) ----
    int myBuild() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return Integer.MAX_VALUE; }
    }

    static String readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] b = new byte[8192];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
        in.close();
        return out.toString("UTF-8");
    }

    void checkForUpdate(final boolean asked) {
        lastCheck = System.currentTimeMillis();
        if (updating || offering || (!asked && System.currentTimeMillis() < prefs.getLong("laterUntil", 0))) return;
        new Thread(new Runnable() {
            public void run() {
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(updateInfo() + "?t=" + System.currentTimeMillis()).openConnection();
                    c.setConnectTimeout(10000); c.setReadTimeout(10000); c.setUseCaches(false);
                    if (c.getResponseCode() != 200) return;
                    JSONObject j = new JSONObject(readAll(c.getInputStream()));
                    final int latest = j.optInt("build", 0);
                    final String apk = j.optString("apk", UPDATE_APK);
                    if (latest > myBuild()) runOnUiThread(new Runnable() { public void run() { offerUpdate(latest, apk); } });
                    else if (asked) runOnUiThread(new Runnable() { public void run() {
                        Toast.makeText(MainActivity.this, "This is the newest version (build " + myBuild() + ")", Toast.LENGTH_LONG).show(); } });
                } catch (final Exception e) {
                    Log.w(TAG, "update check: " + e);
                    if (asked) runOnUiThread(new Runnable() { public void run() {
                        Toast.makeText(MainActivity.this, "Couldn't check for a new version: " + e.getMessage(), Toast.LENGTH_LONG).show(); } });
                }
            }
        }).start();
    }

    void offerUpdate(final int latest, final String apk) {
        if (isFinishing() || updating || offering) return;
        offering = true;
        offered = new AlertDialog.Builder(this)
            .setOnDismissListener(new DialogInterface.OnDismissListener() { public void onDismiss(DialogInterface d) { offering = false; } })
            .setTitle("A new version of " + name())
            .setMessage("Build " + latest + " is ready (this is build " + myBuild() + "). Install it now?")
            .setPositiveButton("Install", new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int w) { startUpdate(apk); } })
            .setNegativeButton("Later", new DialogInterface.OnClickListener() {
                public void onClick(DialogInterface d, int w) { prefs.edit().putLong("laterUntil", System.currentTimeMillis() + 24L * 3600 * 1000).apply(); }
            })
            .show();
    }

    boolean mayInstall() { return Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls(); }

    void startUpdate(String apk) {
        if (!mayInstall()) {
            pendingApk = apk;
            prefs.edit().putString("pendingApk", apk).putLong("pendingUntil", System.currentTimeMillis() + 30L * 60 * 1000).apply();
            try {
                startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                Toast.makeText(this, "Turn " + name() + " on, then open " + name() + " again", Toast.LENGTH_LONG).show();
            } catch (ActivityNotFoundException e) {
                new AlertDialog.Builder(this)
                    .setTitle("Let the app install its update")
                    .setMessage("In Settings, go to My Fire TV → Developer options → Install unknown apps, and turn on " + name() + ". Then open " + name() + " again.")
                    .setPositiveButton("OK", null)
                    .show();
            }
            return;
        }
        download(apk);
    }

    void download(final String apk) {
        updating = true;
        Toast.makeText(this, "Getting the new version…", Toast.LENGTH_SHORT).show();
        new Thread(new Runnable() {
            public void run() {
                File part = new File(getCacheDir(), "update.part"), done = new File(getCacheDir(), ApkProvider.NAME);
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(apk + "?t=" + System.currentTimeMillis()).openConnection();
                    c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
                    if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
                    InputStream in = c.getInputStream();
                    OutputStream out = new FileOutputStream(part);
                    byte[] b = new byte[65536];
                    for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                    out.close(); in.close();
                    if (!part.renameTo(done)) throw new IOException("couldn't keep the download");
                    done.setReadable(true, false);
                    runOnUiThread(new Runnable() { public void run() { install(); } });
                } catch (final Exception e) {
                    Log.w(TAG, "update download: " + e);
                    runOnUiThread(new Runnable() { public void run() {
                        updating = false;
                        Toast.makeText(MainActivity.this, "Couldn't get the new version. It's at " + place(), Toast.LENGTH_LONG).show();
                    } });
                }
            }
        }).start();
    }

    void install() {
        Intent i = new Intent(Intent.ACTION_VIEW);
        i.setDataAndType(Uri.parse("content://" + getPackageName() + ".apk/" + ApkProvider.NAME), "application/vnd.android.package-archive");
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(i); handedOver = true; }
        catch (ActivityNotFoundException e) {
            updating = false;
            Toast.makeText(this, "This TV won't install it from here. It's at " + place(), Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        if (System.currentTimeMillis() - lastCheck > 20L * 60 * 1000) { lastCheck = System.currentTimeMillis(); later.postDelayed(autoCheck, 3000); }
        if (handedOver) { handedOver = false; updating = false; }
        if (pendingApk == null && System.currentTimeMillis() < prefs.getLong("pendingUntil", 0)) pendingApk = prefs.getString("pendingApk", null);
        if (pendingApk != null && mayInstall() && !updating) {
            String a = pendingApk; pendingApk = null;
            prefs.edit().remove("pendingApk").remove("pendingUntil").apply();
            download(a);
        }
    }

    @Override
    protected void onStop() {   // off the screen (Home, or another app): clips and music stop
        web.evaluateJavascript("[].forEach.call(document.querySelectorAll('audio,video'),function(a){try{a.pause();}catch(e){}})", null);
        if (film != null) film.suspend();
        web.onPause();
        super.onStop();
    }

    @Override
    protected void onDestroy() { if (film != null) film.release(); root.removeAllViews(); web.destroy(); super.onDestroy(); }
}
