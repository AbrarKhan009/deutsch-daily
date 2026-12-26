package com.abrar.deutschdaily;

import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Handler;
import android.os.Looper;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** Only compiled in voice builds. One serial worker owns all JNI handles and audio. */
public final class PiperSpeech implements MainActivity.OfflineVoice {
    private final Context app;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final ThreadPoolExecutor worker = new ThreadPoolExecutor(1, 1, 30, TimeUnit.SECONDS,
        new LinkedBlockingQueue<Runnable>());
    private final OfflineTts[] models = new OfflineTts[2];
    private volatile long generation;
    private boolean closed;
    private final Runnable idle = new Runnable() {
        public void run() { if (!closed) worker.execute(cleanup); }
    };
    private final Runnable cleanup = new Runnable() {
        public void run() {
            for (int i = 0; i < models.length; i++) {
                if (models[i] != null) { models[i].release(); models[i] = null; }
            }
        }
    };

    public PiperSpeech(Context context) {
        app = context.getApplicationContext();
        // The engine is only in the app for 64-bit ARM phones (android/voices/pack_libs.py). On others MainActivity keeps the phone's own voice.
        if (!new File(app.getApplicationInfo().nativeLibraryDir, "libsherpa-onnx-jni.so").isFile())
            throw new UnsupportedOperationException("No voice engine for this processor");
        worker.allowCoreThreadTimeOut(true);
    }

    // Only fixed asset names are used. A partial copy cannot become a model.
    private void unpack(File dir, String asset) throws IOException {
        File out = new File(dir, asset);
        if (out.isFile()) return;
        File parent = out.getParentFile();
        if (!parent.mkdirs() && !parent.isDirectory()) throw new IOException();
        File tmp = File.createTempFile("pack", ".part", parent);
        try {
            try (InputStream in = app.getAssets().open("speech/" + asset);
                 FileOutputStream stream = new FileOutputStream(tmp)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) != -1) stream.write(buf, 0, n);
                stream.getFD().sync();
            }
            if (!tmp.renameTo(out)) throw new IOException();
        } finally { tmp.delete(); }
    }

    private OfflineTts engine(int index) throws IOException {
        if (models[index] != null) return models[index];
        if (((android.app.ActivityManager)app.getSystemService(Context.ACTIVITY_SERVICE)).isLowRamDevice()) cleanup.run();
        File dir = new File(app.getNoBackupFilesDir(), "speech-v2");
        String name = index == 0 ? "kerstin" : "thorsten";
        for (String item : new String[]{"phondata","phonindex","phontab","intonations","de_dict",
                "en_dict","lang/gmw/de","lang/gmw/en"}) unpack(dir, "espeak-ng-data/" + item);
        unpack(dir, name + ".onnx");
        unpack(dir, name + ".txt");
        OfflineTtsConfig config = new OfflineTtsConfig();
        config.getModel().setNumThreads(2);
        OfflineTtsVitsModelConfig vits = config.getModel().getVits();
        vits.setModel(new File(dir, name + ".onnx").getAbsolutePath());
        vits.setTokens(new File(dir, name + ".txt").getAbsolutePath());
        vits.setDataDir(new File(dir, "espeak-ng-data").getAbsolutePath());
        models[index] = new OfflineTts(null, config);
        return models[index];
    }

    // UI thread. A stopped request must never resume or advance a newer dialogue.
    public void stop() {
        generation++;
        worker.getQueue().clear();
        ui.removeCallbacks(idle);
        if (!closed) ui.postDelayed(idle, 60000);
    }

    public void close() {
        closed = true;
        stop();
        worker.execute(cleanup);
        worker.shutdown();
    }

    public void speak(final String text, final int index, final float rate, final Callback callback) {
        if (closed) return;
        stop();
        ui.removeCallbacks(idle);
        final long id = generation;
        worker.execute(new Runnable() {
            public void run() {
                boolean ok = false;
                try {
                    OfflineTts tts = engine(index);
                    int start = 0;
                    while (start < text.length() && generation == id) {
                        int end = Math.min(start + 180, text.length());
                        if (end < text.length()) {
                            int space = text.lastIndexOf(' ', end);
                            if (space > start) end = space;
                        }
                        String line = text.substring(start, end).trim();
                        start = end;
                        if (!line.isEmpty()) {
                            GeneratedAudio audio = tts.generate(line, 0, rate);
                            if (generation == id) play(audio, id);
                        }
                    }
                    ok = true;
                } catch (Exception | LinkageError | OutOfMemoryError error) {
                    // The WebView can fall back to the original Android engine.
                }
                final boolean success = ok;
                ui.post(new Runnable() {
                    public void run() {
                        if (id != generation || closed) return;
                        ui.postDelayed(idle, 60000);
                        callback.done(success);
                    }
                });
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void play(GeneratedAudio audio, long id) throws IOException, InterruptedException {
        float[] samples = audio.getSamples();
        int hz = audio.getSampleRate();
        if (samples.length == 0 || hz <= 0) throw new IOException();
        float peak = 0;
        for (float v : samples) peak = Math.max(peak, Math.abs(v));
        // The models speak softly: lift each line to a normal level, at most 2.5 times.
        final float gain = peak > 0 ? Math.min(2.5f, 0.95f / peak) : 1;
        int mono = AudioFormat.CHANNEL_OUT_MONO, pcm = AudioFormat.ENCODING_PCM_16BIT;
        int buffer = Math.max(AudioTrack.getMinBufferSize(hz, mono, pcm), hz / 5);
        AudioTrack track = new AudioTrack(AudioManager.STREAM_MUSIC, hz, mono, pcm, buffer, AudioTrack.MODE_STREAM);
        try {
            if (track.getState() != AudioTrack.STATE_INITIALIZED) throw new IOException();
            short[] chunk = new short[1024];
            track.play();
            int pos = 0;
            while (pos < samples.length && generation == id) {
                int count = Math.min(chunk.length, samples.length - pos);
                for (int i = 0; i < count; i++)
                    chunk[i] = (short)(32767 * Math.max(-1f, Math.min(1f, gain * samples[pos + i])));
                int wrote = track.write(chunk, 0, count);
                if (wrote <= 0) throw new IOException();
                pos += wrote;
            }
            long limit = android.os.SystemClock.elapsedRealtime() + 3000;
            while (generation == id && track.getPlaybackHeadPosition() < pos) {
                if (android.os.SystemClock.elapsedRealtime() > limit) throw new IOException();
                Thread.sleep(15);
            }
            track.pause();
            track.flush();
        } finally { track.release(); }
    }
}
