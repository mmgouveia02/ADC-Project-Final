package pt.unl.fct.di.apdc.firstwebapp.util;

public class CheckStatusData {

    public String targetUsername;

    public CheckStatusData() {
        // Default constructor for JSON deserialization
    }

    public CheckStatusData(String targetUsername) {
        this.targetUsername = targetUsername;
    }
}
