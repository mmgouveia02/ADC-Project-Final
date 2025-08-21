package pt.unl.fct.di.apdc.firstwebapp.util;

public class StartExecutionsheetData {
    public long executionsheet_id;
    public long polygon_id;
    public int operation_id;
    public String activityDesc;

    public StartExecutionsheetData(){}

    public StartExecutionsheetData(long executionsheet_id, long polygon_id, int operation_id, String activityDesc){
        this.executionsheet_id = executionsheet_id;
        this.polygon_id = polygon_id;
        this.operation_id = operation_id;
        this.activityDesc = activityDesc;
    }
}
