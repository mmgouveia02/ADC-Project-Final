package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.Map;

public class ChangePasswordData {
    public String oldPWD;
    public String newPWD;
    public String confirmationPWD;

    public ChangePasswordData() {}

    public ChangePasswordData(String oldPWD, String newPWD,  String confirmationPWD) {
        this.oldPWD = oldPWD;
        this.newPWD = newPWD;
        this.confirmationPWD = confirmationPWD;
    }
}
