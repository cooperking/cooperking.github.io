package io.github.cooperking.grifflix;

import android.app.ActivityManager;
import android.content.Context;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.SurfaceView;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.PlaybackParameters;
import androidx.media3.common.Player;
import androidx.media3.common.Timeline;
import androidx.media3.common.VideoSize;
import androidx.media3.datasource.DefaultDataSource;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.exoplayer.DefaultLoadControl;
import androidx.media3.exoplayer.DefaultRenderersFactory;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;

import org.json.JSONObject;

/**
 * Films played by the TV itself (ExoPlayer, as Amazon's and Jellyfin's own apps play them), not by the page's browser view: on the
 * first Fire TV Stick (2014) the browser view showed no picture at all, only the sound, whatever the film (John, 9 Dec 2026: "The app
 * shouldn't play through browser"). The page keeps its own controls and subtitles, drawn over the film: the picture is a SurfaceView
 * behind the page, which is see-through while a film is open. The page works this through GRIFFLIXTV.nv… (MainActivity.Bridge) and
 * hears back through window.__nv({e: what happened, n: which film, t: where it is, d: how long, b: fetched as far as, w, h}).
 * Everything here runs on the app's main thread.
 */
final class Film implements Player.Listener {
    final MainActivity a;
    final FrameLayout root;
    final SurfaceView sv;
    final Handler h = new Handler(Looper.getMainLooper());
    ExoPlayer x;
    String url;          // the film's address, kept while the app is off the screen and the player let go
    long keptMs;         // where it was then
    int n;               // the page's number for this film, sent back with all it hears, so it can tell an earlier film's word from this one's
    boolean seeking, started;
    int vw, vh;
    float par = 1f, vol = 1f, rate = 1f;

    Film(MainActivity a, FrameLayout root) {
        this.a = a;
        this.root = root;
        sv = new SurfaceView(a);
        sv.setVisibility(View.GONE);
        root.addView(sv, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT, Gravity.CENTER));
        root.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
            public void onLayoutChange(View v, int l, int t, int r, int b, int ol, int ot, int or, int ob) {
                if (r - l != or - ol || b - t != ob - ot) fit();
            }
        });
    }

    ExoPlayer make() {
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory()
            .setUserAgent("Grifflix Fire TV")
            .setConnectTimeoutMs(15000)
            .setReadTimeoutMs(45000)   // (a stream the Mac mini makes as it plays: its first piece can take a while)
            .setAllowCrossProtocolRedirects(false);
        // (how much it fetches ahead: no more than the TV's memory comfortably holds; the first stick has 1 GB in all)
        int mb = 128;
        try { mb = ((ActivityManager) a.getSystemService(Context.ACTIVITY_SERVICE)).getLargeMemoryClass(); } catch (Throwable e) {}
        int bytes = Math.max(16, Math.min(64, mb / 4)) * 1024 * 1024;
        DefaultLoadControl lc = new DefaultLoadControl.Builder()
            .setBufferDurationsMs(20000, 40000, 2000, 4000)
            .setTargetBufferBytes(bytes)
            .setPrioritizeTimeOverSizeThresholds(false)
            .build();
        ExoPlayer p = new ExoPlayer.Builder(a, new DefaultRenderersFactory(a).setEnableDecoderFallback(true))
            .setMediaSourceFactory(new DefaultMediaSourceFactory(new DefaultDataSource.Factory(a, http)))
            .setLoadControl(lc)
            .build();
        p.setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MOVIE).build(), true);
        p.setVideoSurfaceView(sv);
        p.addListener(this);
        return p;
    }

    /** A film from its address (the whole file, or the Mac mini's stream of it), from where it's to start, playing or not. */
    void open(String u, double startSecs, boolean play, int num) {
        release();
        url = u; n = num; keptMs = 0; seeking = false; started = false; vw = vh = 0; par = 1f;
        show(true);
        fit();
        x = make();
        MediaItem.Builder mi = new MediaItem.Builder().setUri(u);
        if (u.contains(".m3u8")) mi.setMimeType(MimeTypes.APPLICATION_M3U8);
        x.setMediaItem(mi.build(), Math.max(0, (long) (startSecs * 1000)));
        x.setVolume(vol);
        if (rate != 1f) x.setPlaybackParameters(new PlaybackParameters(rate));
        x.prepare();
        x.setPlayWhenReady(play);
        h.removeCallbacks(tick);
        h.postDelayed(tick, 500);
    }

    void play() {
        if (x == null) { if (url != null) { int k = n; open(url, keptMs / 1000.0, true, k); } return; }   // (back to the app after Home)
        if (x.getPlaybackState() == Player.STATE_ENDED) x.seekTo(0);
        if (x.getPlaybackState() == Player.STATE_IDLE) x.prepare();   // (after a hitch: tried again)
        x.setPlayWhenReady(true);
    }

    void pause() { if (x != null) x.setPlayWhenReady(false); }

    void seek(double secs) {
        long ms = Math.max(0, (long) (secs * 1000));
        if (x == null) { keptMs = ms; send("seeked", null); return; }
        seeking = true;
        x.seekTo(ms);
    }

    void volume(double v) { vol = (float) Math.max(0, Math.min(1, v)); if (x != null) x.setVolume(vol); }

    void rate(double r) {
        rate = (float) Math.max(.25, Math.min(4, r));
        if (x != null) x.setPlaybackParameters(new PlaybackParameters(rate));
    }

    /** The film closed: the player let go, the page opaque again. */
    void stop() { release(); url = null; show(false); }

    /** The app off the screen (Home, or another app): the player let go, so the TV's decoder is free for whatever's next; its place kept. */
    void suspend() {
        if (x == null) return;
        keptMs = x.getCurrentPosition();
        if (x.getPlayWhenReady()) send("pause", null);
        release();
    }

    void release() {
        h.removeCallbacks(tick);
        if (x != null) {
            x.removeListener(this);
            try { x.release(); } catch (Throwable e) { Log.w(MainActivity.TAG, "film release", e); }
            x = null;
        }
    }

    void show(boolean on) {
        sv.setVisibility(on ? View.VISIBLE : View.GONE);
        if (a.web != null) a.web.setBackgroundColor(on ? Color.TRANSPARENT : MainActivity.GROUND);
    }

    /** The picture's box: the film's own shape, as large as the screen allows, black around it. */
    void fit() {
        int W = root.getWidth(), H = root.getHeight();
        FrameLayout.LayoutParams lp;
        if (vw <= 0 || vh <= 0 || W <= 0 || H <= 0) lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT, Gravity.CENTER);
        else {
            float ar = vw * (par > 0 ? par : 1f) / vh;
            int w = W, hh = Math.round(W / ar);
            if (hh > H) { hh = H; w = Math.round(H * ar); }
            lp = new FrameLayout.LayoutParams(w, hh, Gravity.CENTER);
        }
        sv.setLayoutParams(lp);
    }

    final Runnable tick = new Runnable() {
        public void run() {
            h.removeCallbacks(this);
            if (x == null) return;
            if (seeking && x.getPlaybackState() == Player.STATE_READY) { seeking = false; send("seeked", null); }
            send("time", null);
            h.postDelayed(this, x.isPlaying() ? 500 : 1500);
        }
    };

    void send(String e, String msg) {
        if (a.web == null) return;
        try {
            JSONObject o = new JSONObject();
            o.put("e", e);
            o.put("n", n);
            if (x != null) {
                o.put("t", x.getCurrentPosition() / 1000.0);
                long d = x.getDuration();
                if (d != C.TIME_UNSET && d > 0) o.put("d", d / 1000.0);
                o.put("b", x.getBufferedPosition() / 1000.0);
                o.put("pl", x.isPlaying());
            } else o.put("t", keptMs / 1000.0);
            o.put("w", vw);
            o.put("h", vh);
            if (msg != null) o.put("m", msg);
            a.web.evaluateJavascript("window.__nv&&__nv(" + o + ")", null);
        } catch (Exception ex) { Log.w(MainActivity.TAG, "film send", ex); }
    }

    // ---- what the player says
    @Override
    public void onPlaybackStateChanged(int st) {
        if (x == null) return;
        if (st == Player.STATE_READY) {
            if (!started) { started = true; send("meta", null); }
            if (seeking) { seeking = false; send("seeked", null); }
        } else if (st == Player.STATE_BUFFERING) {
            if (started && x.getPlayWhenReady()) send("waiting", null);
        } else if (st == Player.STATE_ENDED) send("ended", null);
    }

    @Override
    public void onIsPlayingChanged(boolean on) {
        if (on) send("playing", null);
        h.removeCallbacks(tick);
        h.postDelayed(tick, 250);
    }

    @Override
    public void onPlayWhenReadyChanged(boolean go, int why) {   // (paused by something other than the page: another app's sound, say)
        if (!go && why != Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST && why != Player.PLAY_WHEN_READY_CHANGE_REASON_END_OF_MEDIA_ITEM) send("pause", null);
    }

    @Override
    public void onTimelineChanged(Timeline t, int why) { if (started) send("time", null); }   // (its length known, or known better)

    @Override
    public void onPlayerError(PlaybackException e) {
        Log.w(MainActivity.TAG, "film: " + e.getErrorCodeName(), e);
        String m = e.getErrorCodeName().replace("ERROR_CODE_", "").toLowerCase(java.util.Locale.ROOT).replace('_', ' ');
        Throwable c = e.getCause();
        if (c != null && c.getMessage() != null) m += ": " + c.getMessage();
        send("error", m.length() > 200 ? m.substring(0, 200) : m);
    }

    @Override
    public void onVideoSizeChanged(VideoSize s) {
        if (s.width <= 0 || s.height <= 0) return;
        vw = s.width; vh = s.height; par = s.pixelWidthHeightRatio;
        fit();
        send("size", null);
    }
}
