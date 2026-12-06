package tech.grapeful.berrybrowser;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.inputmethod.EditorInfo;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;

public class MainActivity extends Activity {
    private WebView webView;
    private EditText urlBar;
    private static final String HOME_URL = "file:///android_asset/home.html";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#090d16"));

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setBackgroundColor(Color.parseColor("#2e1065"));
        bar.setPadding(12, 12, 12, 12);

        Button backBtn = makeBtn("←");
        Button homeBtn = makeBtn("🏠");
        Button osBtn = makeBtn("🫐");

        urlBar = new EditText(this);
        urlBar.setHint("Search or enter URL...");
        urlBar.setTextColor(Color.WHITE);
        urlBar.setHintTextColor(Color.parseColor("#cbd5e1"));
        urlBar.setBackgroundColor(Color.parseColor("#1e293b"));
        urlBar.setPadding(20, 14, 20, 14);
        urlBar.setSingleLine(true);
        urlBar.setImeOptions(EditorInfo.IME_ACTION_GO);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        lp.setMargins(8, 0, 8, 0);
        urlBar.setLayoutParams(lp);

        bar.addView(backBtn);
        bar.addView(homeBtn);
        bar.addView(urlBar);
        bar.addView(osBtn);

        webView = new WebView(this);
        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowUniversalAccessFromFileURLs(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if (url.startsWith("file:///android_asset/home.html")) urlBar.setText("");
                else if (url.startsWith("file:///android_asset/berryos.html")) urlBar.setText("berryos://desktop");
                else urlBar.setText(url);
            }
        });

        backBtn.setOnClickListener(v -> { if (webView.canGoBack()) webView.goBack(); });
        homeBtn.setOnClickListener(v -> webView.loadUrl(HOME_URL));
        osBtn.setOnClickListener(v -> webView.loadUrl("file:///android_asset/berryos.html"));

        urlBar.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_GO || (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER)) {
                String q = urlBar.getText().toString().trim();
                if (!q.isEmpty()) {
                    if (q.contains(".") && !q.contains(" ")) {
                        webView.loadUrl(q.startsWith("http") ? q : "https://" + q);
                    } else {
                        webView.loadUrl("https://duckduckgo.com" + android.net.Uri.encode(q));
                    }
                }
                return true;
            }
            return false;
        });

        root.addView(bar);
        root.addView(webView, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
        setContentView(root);
        webView.loadUrl(HOME_URL);
    }

    private Button makeBtn(String label) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextColor(Color.WHITE);
        b.setBackgroundColor(Color.parseColor("#4c1d95"));
        b.setPadding(16, 8, 16, 8);
        return b;
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
