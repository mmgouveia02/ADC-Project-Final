package pt.unl.fct.di.apdc.firstwebapp.util;

public class RegisterData {
	
	/*public String username;
	public String password;
	public String confirmation;
	public String email;
	public String fullName;
	public String phone;
	public String profile;
	public String ccNumber;
	public String role;
	public String nif;
	public String employer;
	public String jobTitle;
	public String adress;
	public String enployersNif;
	public String state;*/

	public String ID;
	public String uName;
	public String email;
	public String PWD;
	public String fullName;
	public String partner;
	public String phone;



	public RegisterData() {
		
	}

	public RegisterData(String uName, String email, String PWD) {
		this.uName = uName;
		this.email = email;
		this.PWD = PWD;
	}

	public RegisterData(String uName, String email, String PWD, String fullName, String partner, String phone) {
		this.uName = uName;
		this.email = email;
		this.PWD = PWD;
		this.fullName = fullName;
		this.partner = partner;
		this.phone = phone;
	}
	
	/*public RegisterData(String username, String password, String confirmation, String email, String name, String phone, String profile) {
		this.email = email;
		this.username = username;
		this.fullName = name;
		this.phone = phone;
		this.password = password;
		this.confirmation = confirmation;
		this.profile = profile;
		this.ccNumber = null;
		this.nif = null;
		this.employer = null;
		this.jobTitle = null;
		this.adress = null;
		this.enployersNif = null;
		this.role = null;
		this.state = null;
	}

	private boolean nonEmptyOrBlankField(String field) {
		return field != null && !field.isBlank();
	}

	private boolean passwordVerification(String password) {

        if(password.length() < 8 || password.length() > 32) {
			return false;
		}

		boolean hasLower = password.matches(".*[a-z].*");
		boolean hasUpper = password.matches(".*[A-Z].*");
		boolean hasDigit = password.matches(".*[0-9].*");
		boolean hasPunct = password.matches(".*[;,:?!.].*");

		return hasLower && hasUpper && hasDigit && hasPunct;
	}

	private boolean emailVerification(String email) {
		String emailRegex = "^[A-Za-z0-9.]+@([A-Za-z0-9-]+\\.)+[A-Za-z]{2,}$";

		return email.matches(emailRegex);
	}

	private boolean profileVerification(String profile) {
		return profile.equals("público") || profile.equals("privado");
	}

	private boolean phoneVerification(String phone) {
		if(!nonEmptyOrBlankField(phone)){
			return false;
		}
		String phoneRegex = "^\\+?[0-9]{9,15}$";
		return phone.matches(phoneRegex);
	}

	public boolean validRegistration() {

		return  nonEmptyOrBlankField(username) &&
			    nonEmptyOrBlankField(password) &&
			    nonEmptyOrBlankField(email) &&
			    nonEmptyOrBlankField(fullName) &&
				phoneVerification(phone)	&&
				nonEmptyOrBlankField(profile)	&&
			    email.contains("@") &&
			    password.equals(confirmation) &&
				passwordVerification(password) &&
				emailVerification(email) &&
				profileVerification(profile);
	}*/

	private boolean validUserID(int ID) {
		// ID should be a positive integer with 9 digits
		String idRegex = "^[1-9][0-9]{8}$";
		return String.valueOf(ID).matches(idRegex);
	}

	private boolean validUsername(String username) {
		// Username should be alphanumeric and between 3 and 20 characters
		String usernameRegex = "^[a-zA-Z0-9]{3,20}$";
		return username != null && username.matches(usernameRegex);
	}

	private boolean validEmail(String email) {
		String emailRegex = "^[A-Za-z0-9.]+@([A-Za-z0-9-]+\\.)+[A-Za-z]{2,}$";

		return email != null && email.matches(emailRegex);
	}

	private boolean validPassword(String password) {

		if(password.length() < 8 || password.length() > 32) {
			return false;
		}

		boolean hasLower = password.matches(".*[a-z].*");
		boolean hasUpper = password.matches(".*[A-Z].*");
		boolean hasDigit = password.matches(".*[0-9].*");
		boolean hasPunct = password.matches(".*[;,:?!.$].*");

		return hasLower && hasUpper && hasDigit && hasPunct;
	}

	private boolean validFUllName(String fullName) {
		String fullNameRegex = "^[a-zA-ZÀ-ÿ\\s]{3,50}$";
		return fullName != null && fullName.matches(fullNameRegex);
	}

	private boolean validPartner(String partner) {
		// Partner should be alphanumeric and between 3 and 20 characters
		String partnerRegex = "^[a-zA-Z0-9\\s]{3,20}$";
		return partner != null && partner.matches(partnerRegex);
	}

private boolean validPhone(String phone) {
		if(phone == null || phone.isBlank()) {
			return false;
		}
		String phoneRegex = "^\\+?[0-9]{9,15}$";
		return phone.matches(phoneRegex);
	}

	public String validRURegistration() {

		if(!validUsername(uName)) {
			return "Username must be alphanumeric and between 3 and 20 characters.";
		}
		if(!validEmail(email)) {
			return "Email is not valid.";
		}
		if (!validPassword(PWD)) {
			return "Password not valid";
		}

		return "valid";
	}

	public String validPORegistration() {

		if(!validUsername(uName)) {
			return "Username must be alphanumeric and between 3 and 20 characters.";
		}
		if(!validEmail(email)) {
			return "Email is not valid.";
		}
		if (!validPassword(PWD)) {
			return "Password not valid";
		}
		if(!validFUllName(fullName)) {
			return "Full name must be at least two names separeted by a space.";
		}
		if(!validPartner(partner)) {
			return "Partner does not exist or is not valid.";
		}
		if (!validPhone(phone)) {
			return "Phone number must be between 9 and 15 digits, optionally starting with a region code (+).";
			}

		return"valid";
	}
}
