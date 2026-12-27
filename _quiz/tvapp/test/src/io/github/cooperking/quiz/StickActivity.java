package io.github.cooperking.quiz;

import android.app.ActivityManager;
import android.app.Instrumentation;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Point;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import android.view.Choreographer;
import android.view.FrameMetrics;
import android.view.Gravity;
import android.view.InputDevice;
import android.view.KeyCharacterMap;
import android.view.KeyEvent;
import android.view.PixelCopy;
import android.view.SurfaceView;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.DateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Griffquiz test: the same app, worked by a test that runs elsewhere. It waits on a plain page and asks GitHub every 90 seconds
 * whether a test wants it: the newest commit on the branch griffquiz-stick says "stick ADDRESS TIME". For a time less than four
 * minutes ago it says hello to ADDRESS/stick and does what it is told there, one thing after another, until the test ends or
 * says nothing for a minute. Then it waits again. Back on the remote closes it at any moment.
 * What it can be told: open a page of the test's or of griffquiz.com, press a key, run a function in the page, give a picture of
 * the screen, count the frames, and give what the page has said. The page is new for every test, and what it kept is deleted after.
 */
public class StickActivity extends MainActivity {
    static final String ASK = "https://api.github.com/repos/cooperking/cooperking.github.io/commits/griffquiz-stick";
    static final String LIST = "https://github.com/cooperking/cooperking.github.io/commits/griffquiz-stick.atom";
    static final Pattern TITLE = Pattern.compile("<entry>.*?<title>\\s*([^<]*?)\\s*</title>", Pattern.DOTALL);
    static final Pattern CALL = Pattern.compile("^stick (https://[a-z0-9-]+\\.trycloudflare\\.com) ([0-9]{9,11})\\s*$");
    static final long EVERY = 90000, YOUNG = 240, SILENCE = 60000, LONGEST = 45 * 60000;
    static final int OURS = 7777;   // the mark on a key that a test presses

    LinearLayout cover;
    TextView line, small;
    Thread worker;
    volatile boolean here, testing, sound;
    volatile String at = "", first = "", mine, wanted, loadedUrl;   // the test's address, what runs as each page begins, the name the test has given this app, the page that is to open, the one that has
    volatile CountDownLatch loading;
    int closed;
    String lastTest = "";
    long served, checked, shut;
    final List<String> said = new ArrayList<String>();

    // ---- The page it waits on
    @Override
    void begin(Bundle saved) {
        cover = new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setGravity(Gravity.CENTER);
        cover.setBackgroundColor(Color.rgb(8, 6, 10));
        cover.setFocusable(true);
        cover.addView(words(name(), 34, Color.rgb(170, 165, 175)));
        line = words("Waiting for a test", 26, Color.rgb(140, 135, 145));
        cover.addView(line);
        small = words("", 18, Color.rgb(110, 105, 115));
        cover.addView(small);
        cover.addView(words("Back closes it", 18, Color.rgb(110, 105, 115)));
        root.addView(cover, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        checked = System.currentTimeMillis();
        awake(true);
        waiting(null);
        forget();
        later.post(drift);
    }

    TextView words(String t, int size, int colour) {
        TextView v = new TextView(this);
        v.setText(t); v.setTextSize(size); v.setTextColor(colour); v.setGravity(Gravity.CENTER); v.setPadding(20, 10, 20, 10);
        return v;
    }

    /** The words are a little elsewhere every minute. */
    final Runnable drift = new Runnable() {
        public void run() {
            float x = (float) ((Math.random() - .5) * root.getWidth() / 5), y = (float) ((Math.random() - .5) * root.getHeight() / 5);
            for (int i = 0; i < cover.getChildCount(); i++) { cover.getChildAt(i).setTranslationX(x); cover.getChildAt(i).setTranslationY(y); }
            later.postDelayed(this, 60000);
        }
    };

    void waiting(final String trouble) {
        runOnUiThread(new Runnable() {
            public void run() {
                line.setText(trouble == null ? "Waiting for a test" : trouble);
                small.setText("Build " + myBuild() + (lastTest.isEmpty() ? "" : " · last test " + lastTest));
            }
        });
    }

    // ---- What differs from the app itself
    @Override boolean stays(Uri u) { return ours(u) || !at.isEmpty() && u.toString().startsWith(at + "/"); }
    @Override void started(String url) { if (!first.isEmpty() && url != null && url.startsWith("https://")) web.evaluateJavascript(first, null); }
    @Override void loaded(String url) {
        CountDownLatch l = loading; if (l == null || url == null || url.equals("about:blank") != "about:blank".equals(wanted)) return;
        loadedUrl = url; l.countDown();
    }
    @Override void told(String level, String text) {
        synchronized (said) { if (said.size() < 400) said.add(level + ": " + (text.length() > 500 ? text.substring(0, 500) : text)); }
    }
    @Override void close() { if (testing) { closed++; told("app", "Back would have closed the app"); } else finish(); }
    @Override void awake(boolean on) { super.awake(true); }
    @Override double loud() { return sound ? 1 : 0; }
    @Override String name() { return "Griffquiz test"; }
    @Override String place() { return "cooperking.github.io/quizzes/test.apk"; }
    @Override String updateInfo() { return "https://cooperking.github.io/quizzes/test.json"; }
    @Override void checkForUpdate(boolean asked) { if (!testing) super.checkForUpdate(asked); }

    /** A key from a test goes on as it does in the app. From the remote, Back closes the app and Menu looks for a new version; in a test the others do nothing. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getScanCode() == OURS) return super.dispatchKeyEvent(e);
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) { if (e.getAction() == KeyEvent.ACTION_UP) finish(); return true; }
        if (e.getKeyCode() == KeyEvent.KEYCODE_MENU && !testing && e.getAction() == KeyEvent.ACTION_UP) checkForUpdate(true);
        return true;
    }

    @Override
    protected void onStart() {
        super.onStart();
        here = true;
        worker = new Thread(new Runnable() { public void run() { work(); } }, "stick");
        worker.start();
    }

    @Override
    protected void onStop() {
        final String id = mine, a = at; mine = null;
        here = false; if (worker != null) worker.interrupt();
        if (id != null) new Thread(new Runnable() { public void run() { try { post(a + "/stick/bye", new JSONObject().put("id", id)); } catch (Exception e) { } } }).start();
        super.onStop();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { }

    @Override
    protected void onDestroy() { here = false; later.removeCallbacksAndMessages(null); wipe(); super.onDestroy(); }

    /** Whether the app is on the screen, and this is the thread that works for it. */
    boolean on() { return here && Thread.currentThread() == worker; }

    // ---- Waiting. Nothing but GitHub is asked, and nothing but the address in its answer is spoken to
    void work() {
        while (on()) {
            long wait = EVERY; String trouble = null;
            try {
                // The list of the branch's commits has no limit of so many questions an hour. It is asked while the first door is shut
                boolean list = System.currentTimeMillis() < shut;
                HttpURLConnection c = (HttpURLConnection) new URL(list ? LIST : ASK).openConnection();
                c.setConnectTimeout(15000); c.setReadTimeout(15000); c.setUseCaches(false);
                c.setRequestProperty("User-Agent", "griffquiz-test"); if (!list) c.setRequestProperty("Accept", "application/vnd.github+json");
                int s = c.getResponseCode(); long now = c.getHeaderFieldDate("Date", System.currentTimeMillis()) / 1000;
                if (s == 200) {
                    String m = readAll(c.getInputStream());
                    if (list) { Matcher t = TITLE.matcher(m); m = t.find() ? t.group(1) : ""; } else m = new JSONObject(m).getJSONObject("commit").getString("message");
                    Matcher x = CALL.matcher(m.split("\n")[0].trim());
                    if (x.matches()) { long t = Long.parseLong(x.group(2)); if (t != served && now - t < YOUNG && t - now < 60) { served = t; test(x.group(1)); wait = 5000; } }
                } else if (s == 403 || s == 429) {
                    long until = Math.max((num(c, "X-RateLimit-Reset") - now) * 1000, num(c, "Retry-After") * 1000), pause = Math.max(EVERY, Math.min(3600000, until + 5000));
                    if (list) { wait = pause; trouble = "GitHub asks for a pause until " + clock(System.currentTimeMillis() + wait); } else { shut = System.currentTimeMillis() + pause; wait = 1000; }
                } else if (s != 404 && s != 422) trouble = "GitHub answers " + s + ". Trying again";
                c.disconnect();
            } catch (IOException e) { trouble = "No connection. Trying again"; Log.w(TAG, "stick: " + e); }
            catch (Exception e) { trouble = "Something went wrong. Trying again"; Log.w(TAG, "stick: " + e); }
            if (!on()) return;
            waiting(trouble);
            if (System.currentTimeMillis() - checked > 6 * 3600000L) { checked = System.currentTimeMillis(); runOnUiThread(new Runnable() { public void run() { checkForUpdate(false); } }); }
            try { Thread.sleep(wait); } catch (InterruptedException e) { return; }
        }
    }

    static long num(HttpURLConnection c, String k) { try { return Long.parseLong(c.getHeaderField(k).trim()); } catch (Exception e) { return 0; } }

    String clock(long ms) { return DateFormat.getTimeInstance(DateFormat.SHORT, Locale.UK).format(new Date(ms)); }

    // ---- A test: what it is told comes as the answer to how the last thing went
    void test(String address) {
        String id; long begun = System.currentTimeMillis(), heard = begun; JSONObject went = null;
        try {
            // A new address can be unknown for a while, so the hello is said for a minute, and again when GitHub is asked the next time
            JSONObject h = null;
            while (h == null) try { h = post(address + "/stick/hello", hello()); }
            catch (IOException e) { if (!on() || System.currentTimeMillis() - begun > 60000) { served = 0; throw e; } Thread.sleep(4000); }
            id = mine = h.getString("id");
            first = h.optString("first", ""); sound = h.optBoolean("sound", false); at = address; closed = 0;
            synchronized (said) { said.clear(); }
            ui(new Job() { public Object run() { testing = true; if (offered != null) offered.dismiss(); fresh(); cover.setVisibility(View.GONE); web.requestFocus(); return null; } });
            while (on() && System.currentTimeMillis() - begun < LONGEST) {
                JSONObject b = new JSONObject().put("id", id); if (went != null) b.put("went", went);
                JSONObject o;
                try { o = post(address + "/stick/next", b); heard = System.currentTimeMillis(); }
                catch (IOException e) { if (System.currentTimeMillis() - heard > SILENCE) throw e; Thread.sleep(1500); continue; }
                went = null; String what = o.optString("do", ""); if (what.isEmpty()) continue; if (what.equals("end")) break;
                went = new JSONObject().put("n", o.optInt("n"));
                try { Object v = act(what, o); went.put("v", v == null ? JSONObject.NULL : v); }
                catch (InterruptedException e) { throw e; }
                catch (Throwable e) { went.put("error", e.getMessage() == null ? e.toString() : e.getMessage()); }
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        catch (Exception e) { Log.w(TAG, "stick: the test ended: " + e); }
        finally {
            mine = null; lastTest = clock(System.currentTimeMillis());
            runOnUiThread(new Runnable() { public void run() { testing = false; at = first = ""; sound = false; if (isFinishing()) return; fresh(); wipe(); cover.setVisibility(View.VISIBLE); cover.bringToFront(); cover.requestFocus(); } });
        }
    }

    /** What it is, and nothing about where it is. */
    JSONObject hello() throws Exception {
        final Point p = new Point(); getWindowManager().getDefaultDisplay().getRealSize(p);
        ActivityManager.MemoryInfo m = memory(); String v = "";
        if (Build.VERSION.SDK_INT >= 26) { PackageInfo w = WebView.getCurrentWebViewPackage(); if (w != null) v = w.packageName + " " + w.versionName; }
        else for (String k : new String[] { "com.amazon.webview.chromium", "com.google.android.webview", "com.android.webview" }) try { v = k + " " + getPackageManager().getPackageInfo(k, 0).versionName; break; } catch (Exception e) { }
        return new JSONObject().put("app", "test").put("build", myBuild()).put("maker", Build.MANUFACTURER).put("model", Build.MODEL).put("os", Build.VERSION.RELEASE).put("api", Build.VERSION.SDK_INT)
            .put("display", Build.DISPLAY).put("webview", v).put("width", p.x).put("height", p.y).put("density", getResources().getDisplayMetrics().density)
            .put("memory", m.totalMem >> 20).put("free", m.availMem >> 20);
    }

    ActivityManager.MemoryInfo memory() { ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo(); ((ActivityManager) getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m); return m; }

    JSONObject post(String url, JSONObject o) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(40000); c.setUseCaches(false); c.setInstanceFollowRedirects(false); c.setDoOutput(true); c.setRequestMethod("POST");
        c.setRequestProperty("Content-Type", "application/json");
        byte[] b = o.toString().getBytes("UTF-8"); c.setFixedLengthStreamingMode(b.length);
        OutputStream out = c.getOutputStream(); out.write(b); out.close();
        int s = c.getResponseCode();
        if (s == 410) { try { return new JSONObject().put("do", "end"); } catch (Exception e) { throw new IOException(e); } }
        if (s != 200) { InputStream e = c.getErrorStream(); if (e != null) e.close(); throw new IOException("HTTP " + s); }
        try { return new JSONObject(readAll(c.getInputStream())); } catch (org.json.JSONException e) { throw new IOException(e); }
    }

    // ---- What it can be told
    Object act(String what, JSONObject o) throws Exception {
        long t = Math.max(1, Math.min(120, o.optLong("t", 30)));
        if (what.equals("open")) return open(o.getString("url"), t);
        if (what.equals("key")) return key(o.getString("k"), o.optLong("hold", 0));
        if (what.equals("js")) return js(o.getString("f"), o.optJSONArray("a"), t);
        if (what.equals("shot")) return shot(o.optInt("w", 1280), o.optInt("q", 80), t);
        if (what.equals("frames")) return frames(Math.max(1, Math.min(60, o.optInt("s", 5))));
        if (what.equals("log")) return log();
        throw new IOException("this build can't do that: " + what);
    }

    Object open(final String url, long t) throws Exception {
        if (!(url.startsWith(at + "/") || url.startsWith("https://griffquiz.com/"))) throw new IOException("not a page of the test's");
        for (final String u : new String[] { "about:blank", url }) {
            final CountDownLatch l = new CountDownLatch(1); long began = SystemClock.elapsedRealtime(); loadedUrl = null; wanted = u; loading = l;
            ui(new Job() { public Object run() { web.loadUrl(u); return null; } });
            if (!l.await(t, TimeUnit.SECONDS)) throw new IOException("the page didn't open in " + t + " seconds");
            loading = null; if (!u.equals(url)) continue;
            ui(new Job() { public Object run() { web.clearHistory(); return null; } });
            return new JSONObject().put("url", loadedUrl).put("ms", SystemClock.elapsedRealtime() - began);
        }
        return null;
    }

    static int code(String k) throws IOException {
        if (k.length() == 1) { char c = Character.toLowerCase(k.charAt(0)); if (c >= 'a' && c <= 'z') return KeyEvent.KEYCODE_A + c - 'a'; if (c >= '0' && c <= '9') return KeyEvent.KEYCODE_0 + c - '0'; if (c == ' ') return KeyEvent.KEYCODE_SPACE; }
        String[] n = { "up", "down", "left", "right", "ok", "back", "menu", "play", "forward", "rewind", "enter", "delete" };
        int[] c = { KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_RIGHT, KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_BACK, KeyEvent.KEYCODE_MENU,
            KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE, KeyEvent.KEYCODE_MEDIA_FAST_FORWARD, KeyEvent.KEYCODE_MEDIA_REWIND, KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_DEL };
        for (int i = 0; i < n.length; i++) if (n[i].equals(k)) return c[i];
        throw new IOException("no such key: " + k);
    }

    /** Presses a key as the remote does: to the window that has the screen, down and up, and again and again while it is held. */
    Object key(String k, long hold) throws Exception {
        final int code = code(k); final long down = SystemClock.uptimeMillis(); String how = press(down, KeyEvent.ACTION_DOWN, code, 0);
        for (int n = 1; hold > 0 && SystemClock.uptimeMillis() - down < Math.min(hold, 20000); n++) { Thread.sleep(n == 1 ? 400 : 50); press(down, KeyEvent.ACTION_DOWN, code, n); }
        press(down, KeyEvent.ACTION_UP, code, 0); return how;
    }

    boolean inside;   // the TV didn't take a key from the app, so they go straight to the page
    String press(long down, int action, int code, int again) throws Exception {
        final KeyEvent e = new KeyEvent(down, SystemClock.uptimeMillis(), action, code, again, 0, KeyCharacterMap.VIRTUAL_KEYBOARD, OURS, KeyEvent.FLAG_FROM_SYSTEM, InputDevice.SOURCE_KEYBOARD);
        if (!inside) try { new Instrumentation().sendKeySync(e); return "as the remote"; } catch (SecurityException x) { inside = true; told("app", "keys go straight to the page: " + x.getMessage()); }
        ui(new Job() { public Object run() { getWindow().getDecorView().dispatchKeyEvent(e); return null; } });
        return "straight to the page";
    }

    Object js(String f, JSONArray a, long t) throws Exception {
        final String s = "(function(){try{var v=(" + f + ").apply(null," + (a == null ? "[]" : a.toString()) + ");return JSON.stringify({v:v===undefined?null:v})}catch(e){return JSON.stringify({e:String(e&&e.message||e)})}})()";
        final String[] r = new String[1]; final CountDownLatch l = new CountDownLatch(1);
        runOnUiThread(new Runnable() { public void run() { web.evaluateJavascript(s, new ValueCallback<String>() { public void onReceiveValue(String v) { r[0] = v; l.countDown(); } }); } });
        if (!l.await(t, TimeUnit.SECONDS)) throw new IOException("the page gave no answer in " + t + " seconds");
        Object o = r[0] == null || r[0].equals("null") ? null : new JSONTokener(r[0]).nextValue(); if (!(o instanceof String)) throw new IOException("the page has no answer to that");
        JSONObject v = new JSONObject((String) o); if (v.has("e")) throw new IOException("in the page: " + v.getString("e")); return v.get("v");
    }

    /** The screen as a JPEG. A clip is behind the window, so it is copied by itself and put there. */
    Object shot(int width, int quality, long t) throws Exception {
        final View d = getWindow().getDecorView(); final int w = d.getWidth(), h = d.getHeight(); String how = "copied";
        Bitmap all = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); final Canvas c = new Canvas(all); c.drawColor(Color.BLACK);
        final SurfaceView sv = film != null && film.sv != null && film.sv.isShown() && film.sv.getHolder().getSurface().isValid() ? film.sv : null;
        if (sv != null && Build.VERSION.SDK_INT >= 24) {
            final Bitmap b = Bitmap.createBitmap(Math.max(1, sv.getWidth()), Math.max(1, sv.getHeight()), Bitmap.Config.ARGB_8888); int[] p = new int[2]; sv.getLocationInWindow(p);
            if (copy(null, sv, b, t)) c.drawBitmap(b, p[0], p[1], null); else how = "copied, without the clip";
            b.recycle();
        }
        boolean done = false;
        if (Build.VERSION.SDK_INT >= 26) { Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); done = copy(getWindow(), null, b, t); if (done) c.drawBitmap(b, 0, 0, null); b.recycle(); }
        if (!done) { how = "drawn by the app: clips and moving pictures may be black"; ui(new Job() { public Object run() { d.draw(c); return null; } }); }
        if (width < w) { Bitmap s = Bitmap.createScaledBitmap(all, width, Math.round(h * (float) width / w), true); all.recycle(); all = s; }
        ByteArrayOutputStream out = new ByteArrayOutputStream(); all.compress(Bitmap.CompressFormat.JPEG, quality, out);
        JSONObject o = new JSONObject().put("how", how).put("width", all.getWidth()).put("height", all.getHeight()).put("jpeg", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)); all.recycle(); return o;
    }

    boolean copy(Window win, SurfaceView sv, Bitmap b, long t) throws InterruptedException {
        final int[] r = { -1 }; final CountDownLatch l = new CountDownLatch(1);
        PixelCopy.OnPixelCopyFinishedListener f = new PixelCopy.OnPixelCopyFinishedListener() { public void onPixelCopyFinished(int s) { r[0] = s; l.countDown(); } };
        try { if (win != null) PixelCopy.request(win, b, f, later); else PixelCopy.request(sv, b, f, later); } catch (IllegalArgumentException e) { return false; }
        return l.await(t, TimeUnit.SECONDS) && r[0] == PixelCopy.SUCCESS;
    }

    /** How many frames the window drew in the next so many seconds, the longest time between two, and how many took longer than a sixtieth of a second allows. */
    Object frames(final int secs) throws Exception {
        final long[] f = new long[4];   // drawn, the last one's time, the longest gap, slow ones
        final long began = System.nanoTime(); f[1] = began; String how;
        if (Build.VERSION.SDK_INT >= 24) {
            how = "drawn"; final HandlerThread th = new HandlerThread("frames"); th.start();
            final Window.OnFrameMetricsAvailableListener m = new Window.OnFrameMetricsAvailableListener() {
                public void onFrameMetricsAvailable(Window w, FrameMetrics x, int lost) {
                    long at = Build.VERSION.SDK_INT >= 26 ? x.getMetric(FrameMetrics.VSYNC_TIMESTAMP) : System.nanoTime();
                    synchronized (f) { f[0] += 1 + lost; f[2] = Math.max(f[2], at - f[1]); f[1] = Math.max(f[1], at); if (x.getMetric(FrameMetrics.TOTAL_DURATION) > 17000000L) f[3]++; }
                }
            };
            ui(new Job() { public Object run() { getWindow().addOnFrameMetricsAvailableListener(m, new Handler(th.getLooper())); return null; } });
            Thread.sleep(secs * 1000L);
            ui(new Job() { public Object run() { getWindow().removeOnFrameMetricsAvailableListener(m); return null; } }); th.quitSafely();
        } else {
            how = "free to be drawn"; final boolean[] on = { true };
            final Choreographer.FrameCallback m = new Choreographer.FrameCallback() { public void doFrame(long at) { synchronized (f) { f[0]++; f[2] = Math.max(f[2], at - f[1]); f[1] = Math.max(f[1], at); } if (on[0]) Choreographer.getInstance().postFrameCallback(this); } };
            ui(new Job() { public Object run() { Choreographer.getInstance().postFrameCallback(m); return null; } });
            Thread.sleep(secs * 1000L); on[0] = false;
        }
        synchronized (f) { f[2] = Math.max(f[2], System.nanoTime() - f[1]); return new JSONObject().put("how", how).put("secs", secs).put("frames", f[0]).put("gap", f[2] / 1000000).put("slow", f[3]).put("free", memory().availMem >> 20); }
    }

    Object log() throws Exception { JSONArray l = new JSONArray(); synchronized (said) { for (String s : said) l.put(s); said.clear(); } return new JSONObject().put("said", l).put("closed", closed); }

    // ---- A page that knows nothing of the last one
    void fresh() {
        if (full != null) leaveFull();
        if (film != null) { film.release(); film.drop(); film = null; }
        root.removeView(web); web.destroy(); forget(); makeWeb(); root.removeView(web);
        root.addView(web, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }
    void forget() { WebStorage.getInstance().deleteAllData(); CookieManager.getInstance().removeAllCookies(null); prefs.edit().remove("texture").apply(); }
    void wipe() { try { web.clearCache(true); web.clearHistory(); web.clearFormData(); forget(); } catch (Exception e) { } }

    // ---- Something done on the app's main thread, waited for
    interface Job { Object run() throws Exception; }
    Object ui(final Job j) throws Exception {
        final Object[] r = new Object[2]; final CountDownLatch l = new CountDownLatch(1);
        runOnUiThread(new Runnable() { public void run() { try { r[0] = j.run(); } catch (Throwable e) { r[1] = e; } l.countDown(); } });
        if (!l.await(20, TimeUnit.SECONDS)) throw new IOException("the app is too busy to answer"); if (r[1] != null) throw new Exception(String.valueOf(((Throwable) r[1]).getMessage())); return r[0];
    }
}
