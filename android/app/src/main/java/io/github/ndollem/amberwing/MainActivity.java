package io.github.ndollem.amberwing;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import android.window.SplashScreenView;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;

/** Bungkus Android: satu layar penuh berisi game yang sama dengan situsnya. Semua aturan main ada di src/, bukan di sini. */
public class MainActivity extends Activity {
    /** Nama yang disediakan Google untuk berkas di dalam aplikasi, tidak pernah dibuka di internet. JANGAN DIGANTI: progres pemain tersimpan atas nama ini. */
    private static final String ASAL = "appassets.androidplatform.net", MULAI = "https://" + ASAL + "/index.html";
    private WebView web;
    private long tekanTerakhir = -10000, dibuka;
    /** layar pembuka milik Android 12 ke atas, selama masih menutupi game */
    private View pembuka;
    private boolean terlihat;

    @Override
    protected void onCreate(Bundle simpanan) {
        super.onCreate(simpanan);
        dibuka = SystemClock.uptimeMillis();
        // tanpa ini lambangnya hilang dulu ke warna malam yang kosong, baru layar pembuka game muncul
        if (Build.VERSION.SDK_INT >= 31) getSplashScreen().setOnExitAnimationListener(this::tahanPembuka);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // gambarnya sampai ke area kamera depan
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::kembali);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        pasang();
    }

    /** Android siap membuka layarnya, tetapi halaman gamenya mungkin belum tergambar: lambangnya ditahan sampai saat itu, paling lama 4 detik. */
    @TargetApi(31)
    private void tahanPembuka(SplashScreenView v) {
        pembuka = v;
        if (terlihat) lepasPembuka(); else v.postDelayed(this::lepasPembuka, 4000);
    }

    private void lepasPembuka() {
        View v = pembuka;
        if (v == null) return;
        pembuka = null;
        Log.i("AmberWing", "layar pembuka Android dilepas sesudah " + (SystemClock.uptimeMillis() - dibuka) + " ms, halaman tergambar: " + terlihat);
        v.animate().alpha(0).setDuration(200).withEndAction(() -> { if (Build.VERSION.SDK_INT >= 31) ((SplashScreenView) v).remove(); }).start();
    }

    private void pasang() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.malam));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        // menahan jari di layar adalah tombol game, bukan memilih teks
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        // geseran jari dari tepi layar dipakai untuk menyetir
        if (Build.VERSION.SDK_INT >= 29) web.addOnLayoutChangeListener((v, l, t, r, b, a, c, d, e) -> v.setSystemGestureExclusionRects(List.of(new Rect(0, 0, r - l, b - t))));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // ukuran huruf HP tidak boleh menggeser tombol game
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Klien());
        setContentView(web);
        web.loadUrl(MULAI);
    }

    /** Berkas game diambil dari dalam APK. Alamat lain (cutscene) lewat internet seperti biasa. */
    private final class Klien extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            if (!ASAL.equals(r.getUrl().getHost())) return null;
            String f = r.getUrl().getPath();
            try { return new WebResourceResponse(jenis(f), "utf-8", getAssets().open("game" + f)); }
            catch (IOException | RuntimeException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0])); }
        }

        /** Game ini tidak pernah pindah ke halaman lain. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !ASAL.equals(r.getUrl().getHost()); }

        /** gambar pertama halamannya sudah ada di layar */
        @Override
        public void onPageCommitVisible(WebView v, String alamat) { terlihat = true; lepasPembuka(); }

        @Override
        public void onPageFinished(WebView v, String alamat) {
            // :has() dipakai tata letak game. Tanpa itu tombolnya berantakan, jadi lebih baik bilang terus terang
            v.evaluateJavascript("CSS.supports('selector(:has(*))')", j -> { if (!"true".equals(j)) Toast.makeText(MainActivity.this, R.string.webview_lama, Toast.LENGTH_LONG).show(); });
        }

        /** Android menutup mesin webnya, biasanya karena memori habis di latar. Mulai lagi dari layar judul; progresnya sudah tersimpan. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            v.destroy();
            pasang();
            return true;
        }
    }

    private static String jenis(String f) {
        String e = f.substring(f.lastIndexOf('.') + 1);
        switch (e) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "svg": return "image/svg+xml";
            case "mp3": return "audio/mpeg";
            default: return "application/octet-stream";
        }
    }

    /** Tombol atau geseran Kembali: satu langkah mundur di dalam game (src/kembali.ts). Di layar judul perlu dua kali, supaya tidak keluar tanpa sengaja. */
    private void kembali() {
        long kini = SystemClock.uptimeMillis(); // saat ditekan, bukan saat game menjawab: di HP yang sedang sibuk jawabannya bisa terlambat
        web.evaluateJavascript("!!(window.amberKembali && window.amberKembali())", j -> {
            if ("true".equals(j)) return;
            if (kini - tekanTerakhir < 2500) { moveTaskToBack(true); return; }
            tekanTerakhir = kini;
            Toast.makeText(this, R.string.keluar, Toast.LENGTH_SHORT).show();
        });
    }

    /** Android 12 ke bawah. Di atasnya lewat pendaftaran di onCreate. */
    @Override
    @SuppressWarnings("deprecation")
    @SuppressLint("GestureBackNavigation")
    public void onBackPressed() { kembali(); }

    /** Game melihat halamannya tersembunyi, lalu menjeda misi dan mematikan suaranya sendiri. */
    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Bilah Android muncul lagi sesudah notifikasi atau pindah aplikasi, jadi disembunyikan tiap kali game kembali ke depan. */
    @Override
    @SuppressWarnings("deprecation")
    public void onWindowFocusChanged(boolean fokus) {
        super.onWindowFocusChanged(fokus);
        if (!fokus) return;
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
}
