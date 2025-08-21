package pt.unl.fct.di.apdc.firstwebapp.util;

public class NotificationData {
    public String userId;
    public String title;
    public String message;
    public long timestamp;
    public boolean read;
    public boolean fetched;

    public NotificationData() {}

    public NotificationData(String userId, String title, String message) {
        this.userId = userId;
        this.title = title;
        this.message = message;
        this.timestamp = System.currentTimeMillis();
        this.read = false;
        this.fetched = false;
    }
}
