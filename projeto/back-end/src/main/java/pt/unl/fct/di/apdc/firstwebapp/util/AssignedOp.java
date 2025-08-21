package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.LinkedList;
import java.util.List;

public class AssignedOp {
    public long executionsheet_id;
    public long polygon_id;
    public long operation_id;
    public String prboId;
    public List<String> poIds = new LinkedList<>();
    public WorksheetData.Feature.Geometry geometry;

    
    public AssignedOp() {}

    public AssignedOp(long executionsheet_id, long polygon_id, long operation_id, String prboId, String poId,
                      WorksheetData.Feature.Geometry geometry) {
        this.executionsheet_id = executionsheet_id;
        this.polygon_id = polygon_id;
        this.operation_id = operation_id;
        this.prboId = prboId;
        ((LinkedList<String>) this.poIds).addLast(poId);
        this.geometry = geometry;
    }
}
