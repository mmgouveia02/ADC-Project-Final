package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.List;

public class AttributeVerifier {

    private static final List<String> validAttributes = List.of( "username", "password", "confirmation", "email", "fullName", "phone", "profile", "ccNumber","role", "nif", "employe", "jobTitle", "adress", "enployersNif","state");


    public AttributeVerifier() {

    }

    public boolean isValidAttribute(String attribute, String value) {
        //////if (!validAttributes.contains(attribute)) {
           // return false;
        //}

        return switch (attribute) {
            case "UNAME", "fullName", "PR", "PN", "END", "ENDCP", "CCLE", "PARTNER", "partnerName", "socialPurpose", "address", "representativeName" -> nonEmptyOrBlankField(value);
            case "EMAIL" -> emailVerification(value);
            case "EMAIL2" -> emailVerification(value) || value == null || value.isEmpty() || value.isBlank();
            case "PHONE1" -> phoneVerification(value);
            case "PHONE2" -> phoneVerification(value) || value == null || value.isEmpty() || value.isBlank();
            case "profile" -> profileVerification(value);
            case "NIF" -> nifVerification(value);
            case "CC" -> ccNumberVerification(value);
            case "CCDE", "CCV", "DNASC" -> dateVerification(value);
            case "profilePictureURL" -> isValidURL(value);
            case "website" -> isValidWebsite(value);
            default -> false;
        };

    }

    private boolean isValidWebsite(String website) {
        String websiteRegex = "^https://.*";
        return website.matches(websiteRegex) && nonEmptyOrBlankField(website);
    }

    private boolean isValidURL(String url) {
        try {
            new java.net.URL(url).toURI();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean emailVerification(String email) {
        String emailRegex = "^[A-Za-z0-9.]+@([A-Za-z0-9-]+\\.)+[A-Za-z]{2,}$";

        return email.matches(emailRegex) && nonEmptyOrBlankField(email);
    }

    private boolean profileVerification(String profile) {
        return (profile.equals("público") || profile.equals("privado")) && nonEmptyOrBlankField(profile);
    }

    private boolean phoneVerification(String phone) {

        String phoneRegex = "^\\+?[0-9]{9,15}$";
        return phone.matches(phoneRegex) && nonEmptyOrBlankField(phone);
    }

    private boolean nonEmptyOrBlankField(String field) {
        return field != null && !field.isBlank();
    }

    private boolean ccNumberVerification(String ccNumber) {
        String ccNumberRegex = "^[0-9]{8}-[0-9]{1}$";
        return ccNumber.matches(ccNumberRegex) && nonEmptyOrBlankField(ccNumber);
    }

    private boolean nifVerification(String nif) {
        String nifRegex = "^[0-9]{9}$";
        return nif.matches(nifRegex) && nonEmptyOrBlankField(nif);
    }

    private boolean stateVerification(String state) {
        return (state.equals("ATIVADA") || state.equals("DESATIVADA") || state.equals("SUSPENSA")) && nonEmptyOrBlankField(state);
    }

    private boolean dateVerification(String date) {
        String dateRegex = "^([0-2][0-9]|3[0-1])/(0[1-9]|1[0-2])/\\d{4}$";
        return date.matches(dateRegex) && nonEmptyOrBlankField(date);
    }
}
