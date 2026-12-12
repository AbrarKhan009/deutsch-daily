package com.abrar.deutschdaily;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** "Download my data": hands the one export file (read-only) to the app the learner picks in the share menu.
    Not exported; other apps can read it only through the one-time permission of that share. */
public class ExportFile extends ContentProvider {
    static final String AUTHORITY = "com.abrar.deutschdaily.export";
    static final String NAME = "deutsch-daily-data.json";

    static File file(Context c) { return new File(new File(c.getCacheDir(), "export"), NAME); }
    static Uri uri() { return Uri.parse("content://" + AUTHORITY + "/" + NAME); }

    @Override public boolean onCreate() { return true; }

    @Override public String getType(Uri u) { return "application/json"; }

    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (!NAME.equals(u.getLastPathSegment()) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri u, String[] projection, String sel, String[] args, String sort) {
        MatrixCursor c = new MatrixCursor(new String[]{ OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE });
        File f = file(getContext());
        if (NAME.equals(u.getLastPathSegment()) && f.exists()) c.addRow(new Object[]{ NAME, f.length() });
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
