package pt.unl.fct.di.apdc.firstwebapp.util;

import com.google.cloud.datastore.Entity;

public class UserDTO {
    public String UNAME;
    public String ID;
    public String profilePictureURL;
    public String role;
    public String email;
    public String fullName;
    public String PN;
    public String PR;
    public String END;
    public String ENDCP;
    public String state;
    public String profile;
    public String PHONE1;
    public String PHONE2;
    public String nif;
    public String ccNumber;
    public String CCDE;
    public String CCLE;
    public String CCV;
    public String DNASC;
    public String partner;

    public UserDTO(Entity user) {
        this.UNAME = user.getKey().getName();
        this.ID = user.contains("ID") ? user.getString("ID") : "NOT DEFINED";
        this.profilePictureURL = user.contains("profilePictureURL") ? user.getString("profilePictureURL") : "NOT DEFINED";
        this.email = user.contains("email") ? user.getString("email") : "NOT DEFINED";
        this.fullName = user.contains("fullName") ? user.getString("fullName") : "NOT DEFINED";
        this.PN = user.contains("PN") ? user.getString("PN") : "NOT DEFINED";
        this.PR = user.contains("PR") ? user.getString("PR") : "NOT DEFINED";
        this.END = user.contains("END") ? user.getString("END") : "NOT DEFINED";
        this.ENDCP = user.contains("ENDCP") ? user.getString("ENDCP") : "NOT DEFINED";
        this.role = user.contains("role") ? user.getString("role") : "NOT DEFINED";
        this.state = user.contains("state") ? user.getString("state") : "NOT DEFINED";
        this.profile = user.contains("profile") ? user.getString("profile") : "NOT DEFINED";
        this.PHONE1 = user.contains("PHONE1") ? user.getString("PHONE1") : "NOT DEFINED";
        this.PHONE2 = user.contains("PHONE2") ? user.getString("PHONE2") : "NOT DEFINED";
        this.nif = user.contains("nif") ? user.getString("nif") : "NOT DEFINED";
        this.ccNumber = user.contains("ccNumber") ? user.getString("ccNumber") : "NOT DEFINED";
        this.CCDE = user.contains("CCDE") ? user.getString("CCDE") : "NOT DEFINED";
        this.CCLE = user.contains("CCLE") ? user.getString("CCLE") : "NOT DEFINED";
        this.CCV = user.contains("CCV") ? user.getString("CCV") : "NOT DEFINED";
        this.DNASC = user.contains("DNASC") ? user.getString("DNASC") : "NOT DEFINED";
        this.partner = user.contains("partner") ? user.getString("partner") : "NOT DEFINED";
    }
}
