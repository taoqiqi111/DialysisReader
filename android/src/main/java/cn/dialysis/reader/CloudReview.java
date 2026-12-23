package cn.dialysis.reader;

import android.content.Context;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

final class CloudReview {
    private static String read(InputStream source) throws IOException {
        try(InputStream in=source;ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
            byte[] buf=new byte[4096];int n;
            while((n=in.read(buf))!=-1){
                if(bytes.size()+n>262144)throw new IOException();
                bytes.write(buf,0,n);
            }
            return bytes.toString("UTF-8");
        }
    }
    private static boolean validScheme(URI target) {
        String s=target.getScheme();
        return "https".equalsIgnoreCase(s)||"http".equalsIgnoreCase(s);
    }
    static String run(Context ctx,String endpoint,String model,String key,String field,String jpeg) throws Exception {
        URI target=new URI(endpoint);
        if(!validScheme(target)||target.getHost()==null||
            target.getRawUserInfo()!=null||target.getRawQuery()!=null||target.getFragment()!=null||
            !target.getPath().endsWith("/chat/completions")||model.trim().isEmpty()||
            jpeg.length()>6000000||!jpeg.startsWith("/9j/"))throw new IOException();
        JSONObject prompts=new JSONObject(read(ctx.getAssets().open("prompts.json")));
        String instruction=prompts.getJSONObject("fields").getString(field);
        JSONArray parts=new JSONArray()
            .put(new JSONObject().put("type","text").put("text",instruction))
            .put(new JSONObject().put("type","image_url").put("image_url",
                    new JSONObject().put("url","data:image/jpeg;base64,"+jpeg)));
        JSONObject body=new JSONObject().put("model",model).put("messages",new JSONArray()
            .put(new JSONObject().put("role","system").put("content",prompts.getString("system")))
            .put(new JSONObject().put("role","user").put("content",parts)));
        String content=post(target,key,body).getJSONObject("message").getString("content").trim();
        JSONObject reply=new JSONObject(content);
        Object value=reply.opt("value");
        if(!Boolean.FALSE.equals(reply.opt("uncertain"))||!(value instanceof String)||
            ((String)value).length()>100)return "";
        return ((String)value).trim();
    }

    static String sheet(Context ctx,String endpoint,String model,String key,String type,String images) throws Exception {
        URI target=new URI(endpoint);
        if(!validScheme(target)||target.getHost()==null||
            target.getRawUserInfo()!=null||target.getRawQuery()!=null||target.getFragment()!=null||
            !target.getPath().endsWith("/chat/completions")||!model.matches("[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,119}")||
            (!key.isEmpty()&&!key.matches("[!-~]{1,512}"))||images.length()>8000000)throw new IOException();
        JSONObject prompts=new JSONObject(read(ctx.getAssets().open("prompts.json")));
        String instruction=prompts.getJSONObject("sheets").getString(type);
        JSONArray crops=new JSONArray(images);
        if(crops.length()!=(("pair".equals(type)||"demo".equals(type))?2:1))throw new IOException();
        JSONArray parts=new JSONArray().put(new JSONObject().put("type","text").put("text",instruction));
        for(int i=0;i<crops.length();i++){
            String image=crops.getString(i);
            if(!image.startsWith("data:image/jpeg;base64,/9j/")||image.length()>6000000)throw new IOException();
            parts.put(new JSONObject().put("type","image_url")
                .put("image_url",new JSONObject().put("url",image)));
        }
        JSONObject body=new JSONObject().put("model",model).put("stream",false)
            .put("messages",new JSONArray().put(new JSONObject().put("role","user").put("content",parts)));
        JSONObject choice=post(target,key,body);
        if(!"stop".equals(choice.optString("finish_reason","stop")))throw new IOException();
        return choice.getJSONObject("message").getString("content");
    }

    private static JSONObject post(URI target,String key,JSONObject body) throws Exception {
        HttpURLConnection c=(HttpURLConnection)target.toURL().openConnection();
        try {
            c.setConnectTimeout(15000);c.setReadTimeout(90000);c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);c.setRequestMethod("POST");c.setDoOutput(true);
            c.setRequestProperty("Content-Type","application/json");
            if(!key.isEmpty())c.setRequestProperty("Authorization","Bearer "+key);
            byte[] data=body.toString().getBytes(StandardCharsets.UTF_8);
            c.setFixedLengthStreamingMode(data.length);
            try(OutputStream out=c.getOutputStream()){out.write(data);}
            if(c.getResponseCode()!=200)throw new IOException();
            return new JSONObject(read(c.getInputStream())).getJSONArray("choices").getJSONObject(0);
        } finally {c.disconnect();}
    }
}
