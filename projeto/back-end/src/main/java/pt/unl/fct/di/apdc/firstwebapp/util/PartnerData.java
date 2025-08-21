package pt.unl.fct.di.apdc.firstwebapp.util;

public class PartnerData {
    public String partnerName;
    public String socialPurpose;
    public String address;
    public String NIF;
    public String EMAIL;
    public String EMAIL2;
    public String PHONE1;
    public String PHONE2;
    public String website;
    public String representativeName;

    public PartnerData() {}

    public PartnerData(String partnerName, String socialPurpose, String address, String NIF, String EMAIL, String EMAIL2, String PHONE1, String PHONE2, String website, String representativeName) {
        this.partnerName = partnerName;
        this.socialPurpose = socialPurpose;
        this.address = address;
        this.NIF = NIF;
        this.EMAIL = EMAIL;
        this.EMAIL2 = EMAIL2;
        this.PHONE1 = PHONE1;
        this.PHONE2 = PHONE2;
        this.website = website;
        this.representativeName = representativeName;
    }
}
