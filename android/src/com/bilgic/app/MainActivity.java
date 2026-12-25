package com.bilgic.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;

/** Oyun assets/ içindeki web dosyalarıdır; internet izni yoktur. */
public class MainActivity extends Activity {
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1C0F5C);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        // Sistem yazı boyutu düzeni taşırmasın diye üst sınır
        web.getSettings().setTextZoom(Math.min(130, web.getSettings().getTextZoom()));
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("geri()", sonuc -> { if (!"true".equals(sonuc)) finish(); });
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
