package com.bilgic.app;

import android.app.Activity;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Oyun assets/ içindeki web dosyalarıdır; internet yalnız çevrimiçi maçlar için kullanılır. */
public class MainActivity extends Activity {
    private WebView web;
    private FrameLayout kutu;
    private volatile boolean gece;
    private volatile int ust;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        gece = geceMi(getResources().getConfiguration());
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.zemin));
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        // Sistem yazı boyutu düzeni taşırmasın diye üst sınır
        web.getSettings().setTextZoom(Math.min(130, web.getSettings().getTextZoom()));
        web.addJavascriptInterface(new Kabuk(), "Kabuk");
        // Sayfa saat çubuğunun arkasına uzanır; üst boşluk sayfaya, alt çubuk ve klavye boşluğu kutuya verilir.
        kutu = new FrameLayout(this);
        kutu.addView(web);
        kutu.setOnApplyWindowInsetsListener((v, i) -> {
            v.setPadding(0, 0, 0, i.getSystemWindowInsetBottom());
            ust = Math.round(i.getSystemWindowInsetTop() / getResources().getDisplayMetrics().density);
            web.evaluateJavascript("ustPay()", null);
            return i.consumeSystemWindowInsets();
        });
        setContentView(kutu);
        cubukYaz(gece, gece);
        // Android 16 hedefinde onBackPressed çağrılmaz
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::geri);
        web.loadUrl("file:///android_asset/index.html");
    }

    private void cubukYaz(boolean koyu, boolean acikSimge) {
        int alt = koyu ? 0xFF261A57 : 0xFFFFFFFF;
        getWindow().setNavigationBarColor(alt);
        kutu.setBackgroundColor(alt); // Android 15+ alt çubuğu boyamaz, arkasındaki kutu görünür
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | (koyu ? 0 : View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR) | (acikSimge ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR));
        web.setBackgroundColor(koyu ? 0xFF120A30 : 0xFFF1EDFF);
    }

    private static boolean geceMi(Configuration c) {
        return (c.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /** Sayfanın telefon temasını okuması ve sistem çubuklarını kendi temasına uydurması için. */
    private class Kabuk {
        @JavascriptInterface public boolean gece() { return gece; }
        @JavascriptInterface public int ust() { return ust; }
        @JavascriptInterface public int surum() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; }
            catch (PackageManager.NameNotFoundException e) { return Integer.MAX_VALUE; }
        }
        @JavascriptInterface public boolean guncellenir() { return Guncelleyici.VAR; }
        @JavascriptInterface public void guncelle() {
            new Thread(() -> {
                try { Guncelleyici.indirVeKur(getApplicationContext()); }
                catch (Exception e) { runOnUiThread(() -> Guncelleyici.tarayicidaAc(MainActivity.this)); }
                runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript("guncelHazir()", null); });
            }).start();
        }
        @JavascriptInterface public void cubuk(boolean koyu, boolean acikSimge) { runOnUiThread(() -> cubukYaz(koyu, acikSimge)); }
    }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        gece = geceMi(c);
        web.evaluateJavascript("temaUygula()", null);
    }

    @Override public void onBackPressed() { geri(); }

    private void geri() {
        web.evaluateJavascript("geri()", sonuc -> { if (!"true".equals(sonuc)) finish(); });
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
