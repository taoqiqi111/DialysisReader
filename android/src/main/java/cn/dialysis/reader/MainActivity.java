package cn.dialysis.reader;

import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.*;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.*;
import com.google.mlkit.vision.text.chinese.ChineseTextRecognizerOptions;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    private ValueCallback<Uri[]> kitCallback;
    private WebView web;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private TextRecognizer ocr;
    private File photo;
    private RapidReader rapid;
    private final ExecutorService review=Executors.newSingleThreadExecutor();
    private static String quoted(String s){return JSONObject.quote(s);}
    private void answer(int id,String text){
        js("candidate("+id+","+quoted(text)+")");
    }
    private String output;
    private Uri cameraUri() {
        return FileProvider.getUriForFile(this,"cn.dialysis.reader.photos",photo);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        boolean isNight = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        int bgColor = Color.parseColor(isNight ? "#0B1216" : "#ECF2F5");
        getWindow().setStatusBarColor(bgColor);
        getWindow().setNavigationBarColor(bgColor);
        if (!isNight && Build.VERSION.SDK_INT >= 23) {
            View decor = getWindow().getDecorView();
            decor.setSystemUiVisibility(decor.getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
        photo=new File(getCacheDir(),"capture/current.jpg");
        photo.getParentFile().mkdirs();
        if(state==null)photo.delete();
        ocr=TextRecognition.getClient(new ChineseTextRecognizerOptions.Builder().build());
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(bgColor);
        web=new WebView(this);
        web.setBackgroundColor(bgColor);
        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars()
                                | WindowInsets.Type.displayCutout()
                                | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            } else {
                v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                return insets.consumeSystemWindowInsets();
            }
        });
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setDatabaseEnabled(true);
        web.getSettings().setBlockNetworkLoads(true);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccess(false);
        web.addJavascriptInterface(new cn.dialysis.kb.RagSearch(this),"RagSearch");
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params){
                if(kitCallback!=null) return false;
                kitCallback=cb;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType(java.util.Arrays.asList(params.getAcceptTypes()).contains("application/pdf") ? "application/pdf" : "application/json"), 71);
                } catch(ActivityNotFoundException e) { kitCallback=null; return false; }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return true;}
        });
        web.addJavascriptInterface(new Bridge(),"Device");
        web.loadUrl("file:///android_asset/reader.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("!!(window.PdfLibrary && PdfLibrary.back())", result -> {
            if(!"true".equals(result)) MainActivity.super.onBackPressed();
        });
    }
    private void js(String code){
        runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript(code,null);});
    }
    private void message(String s){
        runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());
    }
    private final MedicineIndex medicines = new MedicineIndex();
    public class Bridge {
        @JavascriptInterface public void openLabel(String name){
            if(name==null || !name.matches("[A-Za-z0-9 -]{1,100}"))return;
            Uri url=Uri.parse("https://dailymed.nlm.nih.gov/dailymed/search.cfm")
                .buildUpon().appendQueryParameter("query",name).build();
            runOnUiThread(()->{
                try{startActivity(new Intent(Intent.ACTION_VIEW,url));}
                catch(ActivityNotFoundException ex){message("未找到可打开说明书的浏览器");}
            });
        }
        @JavascriptInterface public String medicineNames(String term){
            return medicines.names(getAssets(), term);
        }
        @JavascriptInterface public void choose(boolean camera){
            runOnUiThread(()->{
                try{
                    if(!camera){
                        startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),1);
                        return;
                    }
                    photo.delete();
                    Uri uri=cameraUri();
                    Intent capture=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    capture.putExtra(MediaStore.EXTRA_OUTPUT,uri);
                    capture.setClipData(ClipData.newRawUri("capture",uri));
                    capture.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                    startActivityForResult(capture,2);
                }catch(Exception e){message("无法打开，请尝试从相册选取");}
            });
        }
        @JavascriptInterface public void save(String data){
            runOnUiThread(()->{
                output=data;
                try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE,"review.json"),3);}
                catch(Exception e){output=null;message("无法打开保存界面");}
            });
        }
        @JavascriptInterface public void rapidRead(String data,int id){
            worker.execute(()->{
                try{
                    if(rapid==null)rapid=new RapidReader(getApplicationContext());
                    byte[] bytes=Base64.decode(data,Base64.DEFAULT);
                    Bitmap image=BitmapFactory.decodeByteArray(bytes,0,bytes.length);
                    try{answer(id,rapid.recognize(image));}finally{image.recycle();}
                }catch(Exception|LinkageError ex){js("candidate("+id+",null)");}
            });
        }
        @JavascriptInterface public void cloud(String endpoint,String model,String key,String field,String data,int id){
            review.execute(()->{
                try{answer(id,CloudReview.run(getApplicationContext(),endpoint,model,key,field,data));}
                catch(Exception ex){js("candidate("+id+",null)");}
            });
        }
        @JavascriptInterface public void readSheet(String endpoint,String model,String key,String type,String images,int id){
            review.execute(()->{
                try{
                    String answer=CloudReview.sheet(getApplicationContext(),endpoint,model,key,type,images);
                    js("sheetReply("+id+","+quoted(answer)+")");
                }catch(Exception ex){js("sheetReply("+id+",null)");}
            });
        }
        @JavascriptInterface public void scan(String data,int token){
            worker.execute(()->{
                try{
                    byte[] bytes=Base64.decode(data,Base64.DEFAULT);
                    Bitmap b=BitmapFactory.decodeByteArray(bytes,0,bytes.length);
                    ocr.process(InputImage.fromBitmap(b,0)).addOnSuccessListener(result->{
                        JSONArray items=new JSONArray();
                        for(Text.TextBlock block:result.getTextBlocks())
                            for(Text.Line line:block.getLines())
                                for(Text.Element word:line.getElements()){
                                    Rect box=word.getBoundingBox();
                                    if(box!=null)items.put(new JSONArray().put(word.getText()).put(box.left)
                                        .put(box.centerY()).put(box.height()));
                                }
                        js("receive("+token+","+items.toString()+")");
                    }).addOnFailureListener(e->js("receive("+token+",null)"))
                      .addOnCompleteListener(t->b.recycle());
                }catch(Exception ex){js("receive("+token+",null)");}
            });
        }
    }
    @Override protected void onActivityResult(int request,int status,Intent data){
        super.onActivityResult(request,status,data);
        if(request==71){
            if(kitCallback!=null)kitCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(status,data));
            kitCallback=null;
            return;
        }
        if(status!=RESULT_OK){
            if(request==2)photo.delete();
            output=null;return;
        }
        if(request==3){
            if(output==null||data==null){message("请重新导出");return;}
            try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
                out.write(output.getBytes(StandardCharsets.UTF_8));message("已导出");
            }catch(Exception e){message("导出失败");}
            output=null;return;
        }
        worker.execute(()->{
            try{
                Uri uri=request==2?cameraUri():data.getData();
                Bitmap b=ImageDecoder.decodeBitmap(ImageDecoder.createSource(getContentResolver(),uri),
                    (decoder,info,source)->{
                        decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                        int w=info.getSize().getWidth(),h=info.getSize().getHeight();
                        double scale=Math.min(1d,2800d/Math.max(w,h));
                        decoder.setTargetSize(Math.max(1,(int)(w*scale)),Math.max(1,(int)(h*scale)));
                    });
                ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.JPEG,95,bytes);b.recycle();
                js("showPhoto('"+Base64.encodeToString(bytes.toByteArray(),Base64.NO_WRAP)+"')");
            }catch(Exception e){message("读取失败，请换一张清晰照片");}
            finally{if(request==2)photo.delete();}
        });
    }
    @Override protected void onDestroy(){
        medicines.close();
        worker.execute(()->{try{if(rapid!=null)rapid.close();}catch(Exception ignored){}});worker.shutdown();review.shutdownNow();ocr.close();web.destroy();super.onDestroy();
    }
}
