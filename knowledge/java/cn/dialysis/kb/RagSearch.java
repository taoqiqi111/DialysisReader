package cn.dialysis.kb;

import android.app.Activity;
import android.app.AlertDialog;
import android.text.InputType;
import android.webkit.JavascriptInterface;
import android.widget.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.*;
import org.json.*;
import java.nio.charset.StandardCharsets;

/** User initiated reference lookup. Credentials and response never enter the WebView. */
public final class RagSearch {
    private final Activity host;
    private static final String[] TOPICS = {"血红蛋白与肾性贫血", "铁蛋白与转铁蛋白饱和度",
        "血钙、血磷与甲状旁腺激素", "血钾", "白蛋白", "透析充分性"};
    public RagSearch(Activity activity) { host = activity; }

    private EditText field(LinearLayout box, String hint) {
        EditText edit = new EditText(host);
        edit.setHint(hint);
        edit.setSingleLine();
        box.addView(edit);
        return edit;
    }

    @JavascriptInterface public void open(int topic) {
        if (topic < 0 || topic >= TOPICS.length) return;
        host.runOnUiThread(() -> {
            if (host.isFinishing() || host.isDestroyed()) return;
            LinearLayout box = new LinearLayout(host);
            box.setOrientation(LinearLayout.VERTICAL);
            int pad = (int)(20 * host.getResources().getDisplayMetrics().density);
            box.setPadding(pad, pad, pad, pad);
            TextView notice = new TextView(host);
            notice.setText("仅发送主题「" + TOPICS[topic] + "」、数据集 ID 和凭据。请核对服务地址。密钥不保存。");
            box.addView(notice);
            EditText url = field(box, "http:// 或 https:// 你的 RAGFlow 服务");
            EditText id = field(box, "数据集 ID");
            EditText token = field(box, "RAGFlow API Key");
            token.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            token.setSaveEnabled(false);
            ScrollView scroll = new ScrollView(host);
            scroll.addView(box);
            new AlertDialog.Builder(host).setTitle("检索外部参考资料").setView(scroll)
                .setNegativeButton("取消", null).setPositiveButton("确认检索", (d, w) -> {
                    String base = url.getText().toString().trim();
                    String dataset = id.getText().toString().trim();
                    String key = token.getText().toString().trim();
                    token.setText("");
                    Toast.makeText(host,"正在检索参考资料", Toast.LENGTH_SHORT).show();
                    new Thread(() -> {
                        try { show(topic, retrieve(base, dataset, key, TOPICS[topic])); }
                        catch (Exception e) { show(topic, "检索失败，请核对 HTTPS 地址、凭据、数据集和网络。离线提示仍可使用。"); }
                    }).start();
                }).show();
        });
    }

    private void show(int topic, String result) {
        host.runOnUiThread(() -> {
            if (!host.isFinishing() && !host.isDestroyed())
                new AlertDialog.Builder(host).setTitle(TOPICS[topic] + " · 外部资料，未经审核")
                    .setMessage(result).setPositiveButton("关闭", null).show();
        });
    }

    static String retrieve(String base, String dataset, String key, String topic) throws Exception {
        URL target = new URL(base.replaceAll("/+$", "") + "/api/v1/retrieval");
        String protocol = target.getProtocol();
        if ((!"https".equalsIgnoreCase(protocol) && !"http".equalsIgnoreCase(protocol)) || target.getUserInfo()!=null ||
            target.getQuery()!=null || target.getRef()!=null || key.isEmpty() || dataset.isEmpty())
            throw new IOException();
        HttpURLConnection conn = (HttpURLConnection)target.openConnection();
        try {
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(15000);
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setRequestProperty("Authorization", "Bearer " + key);
            conn.setRequestProperty("Content-Type", "application/json");
            JSONObject body = new JSONObject().put("question",topic)
                .put("dataset_ids",new JSONArray().put(dataset)).put("page_size",5);
            try (OutputStream out = conn.getOutputStream()) {
                out.write(body.toString().getBytes(StandardCharsets.UTF_8));
            }
            if (conn.getResponseCode()!=200) throw new IOException();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            try (InputStream in = conn.getInputStream()) {
                byte[] bytes = new byte[4096];
                for (int n; (n=in.read(bytes))!=-1;) {
                    if (buf.size()+n>1024*1024) throw new IOException();
                    buf.write(bytes,0,n);
                }
            }
            return format(buf.toString("UTF-8"));
        } finally { conn.disconnect(); }
    }

    static String format(String json) throws Exception {
        JSONObject reply = new JSONObject(json);
        if (reply.getInt("code")!=0) throw new IOException();
        JSONArray chunks = reply.getJSONObject("data").getJSONArray("chunks");
        StringBuilder result = new StringBuilder();
        for (int i=0; i<Math.min(5,chunks.length()); i++) {
            JSONObject chunk = chunks.getJSONObject(i);
            result.append(chunk.optString("document_keyword",chunk.optString("document_id","未知文档")))
                .append(" · ").append(chunk.optString("id","")).append("\n")
                .append(chunk.getString("content")).append("\n\n");
        }
        return result.length()==0 ? "未找到相关段落" : result.toString();
    }
}
