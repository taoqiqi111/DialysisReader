package cn.dialysis.reader;

import android.content.res.AssetManager;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONArray;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.Locale;

// Rebuild from the packaged text on first search. No patient data or search history on disk.
final class MedicineIndex {
    private SQLiteDatabase index;
    private boolean closed;

    private static String key(String text) {
        return Normalizer.normalize(text, Normalizer.Form.NFKC)
            .toLowerCase(Locale.ROOT).replaceAll("[\\s-]", "");
    }

    private static SQLiteDatabase build(AssetManager assets) throws IOException {
        SQLiteDatabase db = SQLiteDatabase.create(null);
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                assets.open("labdata/medlist.js"), StandardCharsets.UTF_8))) {
            db.execSQL("CREATE TABLE drug(name TEXT PRIMARY KEY, terms TEXT NOT NULL)");
            String line, category = null;
            while ((line = reader.readLine()) != null) {
                if (line.startsWith("#")) {
                    category = line.substring(1, line.indexOf('|'));
                } else if (category != null && !line.isEmpty() && !line.equals("`")) {
                    String[] fields = line.split("\\|", -1);
                    if (fields.length != 6) throw new IOException("Invalid drug row");
                    String terms = key(fields[0]+"|"+fields[1]+"|"+fields[2]+"|"+category);
                    db.execSQL("INSERT INTO drug VALUES (?,?)", new Object[]{fields[0], terms});
                }
            }
            if (category == null) throw new IOException("No drug groups");
            return db;
        } catch (IOException | RuntimeException ex) {
            db.close();
            throw ex;
        }
    }

    synchronized String names(AssetManager assets, String term) {
        if (closed || term == null || term.length() > 128 || term.contains("|")) return "null";
        try {
            if (index == null) index = build(assets);
            JSONArray names = new JSONArray();
            try (Cursor rows = index.rawQuery("SELECT name FROM drug WHERE instr(terms, ?) > 0",
                    new String[]{key(term)})) {
                while (rows.moveToNext()) names.put(rows.getString(0));
            }
            return names.toString();
        } catch (IOException | RuntimeException ex) {
            return "null"; // Fall back to the WebView's bundled JS index.
        }
    }

    synchronized void close() {
        closed = true;
        if (index != null) index.close();
    }
}
