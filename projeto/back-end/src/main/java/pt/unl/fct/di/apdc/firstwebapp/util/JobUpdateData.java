package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.Map;

public class JobUpdateData {

    public String reference;
    public Map<String, String> updates;

    public JobUpdateData() { }

    public JobUpdateData(String reference, Map<String, String> updates) {
        this.reference = reference;
        this.updates = updates;
    }


}
