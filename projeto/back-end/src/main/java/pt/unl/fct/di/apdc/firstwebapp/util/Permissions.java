package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.List;
import java.util.Map;

public class Permissions {

	private static final Map<String, List<String>> permissions = Map.of("SYSADMIN",
			List.of("AccActiv", "AccUpdate", "ChangeRole", "AccDeactiv", "AccSusp", "ReqAccRemov", "AccRemov",
					"ListAccsFull", "ListActiveAccs", "ListUnactiveAccs", "ListSuspAccs", "ListPubAccs", "ListPrivAccs",
					"ListToRemoveAccs", "VerifyAccStateFull", "VerifyAccProfileFull", "ListLoggedAccsFull",
					"ListAccsByRole", "ImportWorksheet", "DeleteWorksheet", "ViewGenWorksheet", "ViewDetWorksheet", "searchGen",
					"searchDet", "ProfilePictureUpload", "ProfilePictureDelete", "ResgisterPartner", "UnregisterPartner", "GetPartner",
					"associatePartner", "ViewActivityImages"),
			"SYSBO",
			List.of("AccActiv", "AccUpdate", "ChangeRole", "AccDeactiv", "AccSusp", "ReqAccRemov", "AccRemov",
					"ListAccsFull", "ListActiveAccs", "ListUnactiveAccs", "ListSuspAccs", "ListPubAccs", "ListPrivAccs",
					"ListToRemoveAccs", "VerifyAccStateFull", "VerifyAccProfileFull", "ListLoggedAccsFull",
					"ListAccsByRole", "ProfilePictureUpload", "ProfilePictureDelete", "ViewActivityImages"),
			"SMBO",
			List.of("AccUpdate", "ReqAccRemov", "ListAccsEquivalent", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ImportWorksheet",
					"DeleteWorksheet", "ViewGenWorksheet", "ViewDetWorksheet", "searchGen", "searchDet", "ProfilePictureUpload"
					, "ProfilePictureDelete", "ViewActivityImages"),
			"SGVBO",
			List.of("AccUpdate", "ReqAccRemov", "ListAccsEquivalent", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ViewGenWorksheet","ViewDetWorksheet", "searchGen","searchDet", "ProfilePictureUpload"
					, "ProfilePictureDelete", "ViewActivityImages"),
			"SDVBO",
			List.of("AccUpdate", "ReqAccRemov", "ListAccsEquivalent", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ViewGenWorksheet",
					"ViewDetWorksheet","searchGen", "searchDet", "ProfilePictureUpload", "ProfilePictureDelete", "ViewGlobalExecutionsheet",
					"EditExecutionsheet", "ExportExecutionsheet", "ViewActivityImages"),
			"PRBO",
			List.of("AccUpdate", "ReqAccRemov", "ListAccsEquivalent", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ProfilePictureUpload", "ProfilePictureDelete",
					"CreateExecutionsheet", "AssignOpExecutionsheet", "ViewOpInPolygonExecutionsheet", "ViewGlobalExecutionsheet",
					"EditExecutionsheet", "ListApprovalRequests", "ApprovePartnerOperator", "RejectPartnerOperator",
					"searchDet", "searchGen", "ViewDetWorksheet", "ViewGenWorksheet", "ListPartnerOperators", "ViewActivityImages"),

			"PO",
			List.of("AccUpdate", "ReqAccRemov", "ListAccsEquivalent", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ProfilePictureUpload", "ProfilePictureDelete",
					"StartActOp", "StopActOp", "ViewOpInPolygonExecutionsheet", "AddInfoOp", "ViewAssignedOp", "ViewActivityImages",
					"ViewDetWorksheet","ViewOpInPolygonExecutionsheet", "ViewGlobalExecutionsheet","searchDet", "searchGen","ViewGenWorksheet"),
			"ADLU",
			List.of("AccUpdate", "ReqAccRemov", "ListAccsEquivalent", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ProfilePictureUpload", "ProfilePictureDelete", "ViewActivityImages","ViewDetWorksheet", "searchDet"),
			"RU",
			List.of("AccUpdate", "ReqAccRemov", "ChangeAccProfile", "ListAccsRU", "VerifyAccStateEquivalent",
					"VerifyAccProfileEquivalent", "ListLoggedAccsEquivalentPublic", "ProfilePictureUpload", "ProfilePictureDelete", "ViewActivityImages","ViewDetWorksheet", "searchDet"),
			"VU", List.of("RegistAcc"));

	public static boolean hasPermission(String role, String permission) {
		List<String> rolePermissions = permissions.get(role);
		return rolePermissions != null && rolePermissions.contains(permission);
	}
}
