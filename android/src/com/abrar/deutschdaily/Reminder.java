package com.abrar.deutschdaily;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.Locale;

/* Daily reminder (app 1.4.0). The web app saves its settings and ready texts with AndroidApp.setReminder(json):
   {on, h, m, active: last day the app was used (yyyy-mm-dd), streak, due: {day: words to review}, msg: {streakT, streakX, revT, revX, genT, genX}}.
   At the chosen time the phone shows one notification, only if the app wasn't used that day.
   Also runs after a restart of the phone, an app update or a change of the clock, to set the next alarm again. */
public class Reminder extends BroadcastReceiver {
    static final String ACTION = "com.abrar.deutschdaily.REMIND";
    static final String CHANNEL = "daily";
    static final int FLAG_IMMUTABLE = 0x04000000;   // PendingIntent.FLAG_IMMUTABLE (API 23)

    @Override
    public void onReceive(Context c, Intent i) {
        if (ACTION.equals(i.getAction())) show(c, false);
        schedule(c);
    }

    static JSONObject cfg(Context c) {
        try { return new JSONObject(c.getSharedPreferences("app", Context.MODE_PRIVATE).getString("rem", "{}")); }
        catch (Exception e) { return new JSONObject(); }
    }

    static PendingIntent alarmIntent(Context c) {
        Intent i = new Intent(c, Reminder.class).setAction(ACTION);
        return PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? FLAG_IMMUTABLE : 0));
    }

    static void schedule(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent p = alarmIntent(c);
            am.cancel(p);
            JSONObject o = cfg(c);
            if (!o.optBoolean("on", false)) return;
            int h = Math.max(0, Math.min(23, o.optInt("h", 19))), m = Math.max(0, Math.min(59, o.optInt("m", 0)));
            Calendar t = Calendar.getInstance();
            t.set(Calendar.HOUR_OF_DAY, h); t.set(Calendar.MINUTE, m); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
            if (t.getTimeInMillis() <= System.currentTimeMillis() + 5000) t.add(Calendar.DAY_OF_YEAR, 1);
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), p);
            else am.set(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), p);
        } catch (Exception e) { }
    }

    static String day(int add) {
        Calendar d = Calendar.getInstance(); d.add(Calendar.DAY_OF_YEAR, add);
        return String.format(Locale.US, "%04d-%02d-%02d", d.get(Calendar.YEAR), d.get(Calendar.MONTH) + 1, d.get(Calendar.DAY_OF_MONTH));
    }

    // the text for today: streak in danger → words to review → a general reminder
    static String[] texts(JSONObject o) {
        JSONObject msg = o.optJSONObject("msg"); if (msg == null) msg = new JSONObject();
        String active = o.optString("active", ""), today = day(0);
        int streak = o.optInt("streak", 0);
        JSONObject due = o.optJSONObject("due"); int n = due == null ? 0 : due.optInt(today, 0);
        if (active.equals(day(-1)) && streak >= 2)
            return new String[]{ msg.optString("streakT", "🔥 Your {n}-day streak ends tonight!").replace("{n}", String.valueOf(streak)),
                                 msg.optString("streakX", "Learn a few words to keep it going.") };
        if (n > 0)
            return new String[]{ msg.optString("revT", "🧠 {n} words are waiting for review").replace("{n}", String.valueOf(n)),
                                 msg.optString("revX", "A quick review helps you keep them.") };
        return new String[]{ msg.optString("genT", "📚 Time for German!"), msg.optString("genX", "Just 5 minutes today.") };
    }

    static void show(Context c, boolean test) {
        try {
            JSONObject o = cfg(c);
            if (!test && (!o.optBoolean("on", false) || day(0).equals(o.optString("active", "")))) return;   // already learned today
            String[] t = texts(o);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= 26) {
                // NotificationChannel is newer than the SDK this app is compiled with, so it is used by reflection
                Class<?> chC = Class.forName("android.app.NotificationChannel");
                Object ch = chC.getConstructor(String.class, CharSequence.class, int.class).newInstance(CHANNEL, "Daily reminder", 3);
                chC.getMethod("setDescription", String.class).invoke(ch, "One reminder a day to keep your streak");
                NotificationManager.class.getMethod("createNotificationChannel", chC).invoke(nm, ch);
                b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, CHANNEL);
            } else {
                b = new Notification.Builder(c);
            }
            Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent tap = PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? FLAG_IMMUTABLE : 0));
            b.setSmallIcon(R.drawable.ic_notify).setContentTitle(t[0]).setContentText(t[1])
             .setStyle(new Notification.BigTextStyle().bigText(t[1])).setAutoCancel(true).setContentIntent(tap)
             .setColor(Color.parseColor("#D9A400"));
            nm.notify(1, b.build());
        } catch (Exception e) { }
    }
}
