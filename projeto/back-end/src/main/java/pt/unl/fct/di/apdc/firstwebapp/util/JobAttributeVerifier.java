package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.List;

public class JobAttributeVerifier {
    private static final List<String> validAttributes = List.of("adjudicationAccount", "companyNIF",
            "state", "observations");

    public JobAttributeVerifier() {}

    private boolean nonEmptyOrBlankField(String field) {
        return field != null && !field.isBlank();
    }

    private boolean validNIF(String NIF) {
        String regex = "\\d{9}";
        return nonEmptyOrBlankField(NIF) && NIF.matches(regex);
    }

    public boolean validateAttributes(String attribute, String value) {
        if (!validAttributes.contains(attribute)) {
            return false;
        }

        return switch (attribute) {
            case "adjudicationAccount" -> nonEmptyOrBlankField(value);
            case "companyNIF" -> validNIF(value);
            case "state" -> nonEmptyOrBlankField(value) && (value.equals("NÃO INICIADO") || value.equals("EM CURSO") || value.equals("CONCLUÍDO"));
            case "observations" -> nonEmptyOrBlankField(value);
            default -> false;
        };
    }
}
