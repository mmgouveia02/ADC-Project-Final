package pt.unl.fct.di.apdc.firstwebapp.util;

public class ChangeRoleData {
    public String targetUsername;
    public String role;

    public ChangeRoleData() {}

    public ChangeRoleData(String targetUsername, String role) {
        this.targetUsername = targetUsername;
        this.role  = role;
    }
}
