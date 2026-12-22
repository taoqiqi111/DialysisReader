package cn.dialysis.reader;

import ai.onnxruntime.*;
import android.content.Context;
import android.graphics.Bitmap;
import java.io.*;
import java.nio.FloatBuffer;
import java.util.Collections;

// RapidOCR PP-OCRv4 Chinese recognizer. Input here is already segmented by field.
final class RapidReader implements AutoCloseable {
    private final OrtEnvironment env=OrtEnvironment.getEnvironment();
    private final OrtSession session;
    private final String[] keys;
    RapidReader(Context context) throws Exception {
        try(InputStream stream=context.getAssets().open("rapid.onnx");
            ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            OrtSession.SessionOptions opts=new OrtSession.SessionOptions()){
            byte[] buffer=new byte[65536];
            int n;
            while((n=stream.read(buffer))!=-1)bytes.write(buffer,0,n);
            opts.setIntraOpNumThreads(2);
            session=env.createSession(bytes.toByteArray(),opts);
        }
        keys=session.getMetadata().getCustomMetadata().get("character").split("\\r?\\n");
    }
    String recognize(Bitmap image) throws Exception {
        int h=48,w=Math.max(1,Math.min(1280,(int)Math.ceil(48.0*image.getWidth()/image.getHeight())));
        int width=Math.max(w,320),size=width*h;
        Bitmap scaled=Bitmap.createScaledBitmap(image,w,h,true);
        int[] pixels=new int[w*h];
        scaled.getPixels(pixels,0,w,0,0,w,h);
        if(scaled!=image)scaled.recycle();
        float[] input=new float[size*3];
        for(int y=0;y<h;y++)for(int x=0;x<w;x++){
            int p=pixels[y*w+x];
            for(int k=0;k<3;k++)input[k*size+y*width+x]=((p>>>(8*k))&255)/127.5f-1f;
        }
        try(OnnxTensor tensor=OnnxTensor.createTensor(env,FloatBuffer.wrap(input),new long[]{1,3,h,width});
            OrtSession.Result out=session.run(Collections.singletonMap(session.getInputNames().iterator().next(),tensor))){
            float[][] scores=((float[][][])out.get(0).getValue())[0];
            StringBuilder text=new StringBuilder();
            int prev=0;
            for(float[] step:scores){
                int best=0;
                for(int j=1;j<step.length;j++)if(step[j]>step[best])best=j;
                if(best!=0&&best!=prev)text.append(best<=keys.length?keys[best-1]:" ");
                prev=best;
            }
            return text.toString().trim();
        }
    }
    public void close() throws OrtException {session.close();}
}
