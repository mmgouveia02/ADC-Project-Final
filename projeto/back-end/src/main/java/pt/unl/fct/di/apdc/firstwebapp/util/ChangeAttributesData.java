package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.Map;

public class ChangeAttributesData {
    public String targetUsername;
    public Map<String, String> attributes;

    public ChangeAttributesData() {}

    public ChangeAttributesData(String targetUsername, Map<String, String> attributes) {
        this.targetUsername = targetUsername;
        this.attributes = attributes;
}
}