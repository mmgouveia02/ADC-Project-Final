package pt.unl.fct.di.apdc.firstwebapp.util;

public class ViewRequest {
		public long executionsheet_id;
		public long polygon_id;
		public int operation_id;
		public String status;
		public long activityId;
		public String activityDesc;
		
		public ViewRequest(){		
		}
		
		public ViewRequest(long executionsheet_id, long polygon_id, int operation_id, String status){
			this.executionsheet_id = executionsheet_id;
			this.polygon_id = polygon_id;
			this.operation_id = operation_id;
			this.status = status;
		}
		public ViewRequest(long executionsheet_id, long polygon_id, int operation_id) {
			this.executionsheet_id = executionsheet_id;
			this.polygon_id = polygon_id;
			this.operation_id = operation_id;
			this.status = null;

		}
	public ViewRequest(long executionsheet_id, long polygon_id, int operation_id, int activityId, String status) {
		this.executionsheet_id = executionsheet_id;
		this.polygon_id = polygon_id;
		this.operation_id = operation_id;
		this.activityId = activityId;
		this.status = status;
	}
}


