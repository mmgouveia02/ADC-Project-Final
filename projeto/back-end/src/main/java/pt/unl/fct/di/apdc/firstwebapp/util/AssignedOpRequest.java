package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.LinkedList;
import java.util.List;

public class AssignedOpRequest {
    public long executionsheet_id;
    public long polygon_id;
    public long operation_id;
    public String poId;
    
    public AssignedOpRequest() {
    	
    }

    public AssignedOpRequest(long executionsheet_id, long polygon_id, long operation_id, String poId){
        this.executionsheet_id = executionsheet_id;
        this.polygon_id = polygon_id;
        this.operation_id = operation_id;
        this.poId = poId;

    }
}
