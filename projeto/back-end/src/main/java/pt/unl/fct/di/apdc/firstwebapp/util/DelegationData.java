package pt.unl.fct.di.apdc.firstwebapp.util;

public class DelegationData {
    public String reference;
    public String delegationDate;
    public String startDate;
    public String endDate;
    public String entityAccount;

    public DelegationData() { }

    public DelegationData(String reference, String delegationDate, String startDate, String endDate, String entityAccount) {
        this.reference = reference;
        this.delegationDate = delegationDate;
        this.startDate = startDate;
        this.endDate = endDate;
        this.entityAccount = entityAccount;
    }

    private boolean nonEmptyOrBlankField(String field) {
        return field != null && !field.isBlank();
    }

    private boolean validDate(String date) {
        String regex = "\\d{2}-\\d{2}-\\d{4}";
        return date.matches(regex);
    }

    public boolean validAdjudicationData() {
        return  nonEmptyOrBlankField(reference) &&
                nonEmptyOrBlankField(delegationDate) &&
                validDate(delegationDate) &&
                nonEmptyOrBlankField(startDate) &&
                validDate(startDate) &&
                nonEmptyOrBlankField(endDate) &&
                validDate(endDate) &&
                nonEmptyOrBlankField(entityAccount);
    }
}
