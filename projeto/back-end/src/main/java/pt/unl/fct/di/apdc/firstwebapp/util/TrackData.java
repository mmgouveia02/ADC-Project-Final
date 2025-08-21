package pt.unl.fct.di.apdc.firstwebapp.util;

import pt.unl.fct.di.apdc.firstwebapp.util.ExecutionsheetData.PolygonOperation.OperationExecution.Track;

public class TrackData {
	public long executionsheet_id;
	public long polygon_id;
	public int operation_id;
	public long activityId;
	public Track track;
	public String observations;
	
	public TrackData(){		
	}
	
	public TrackData(long executionsheet_id, long polygon_id, int operation_id, Track track, long activityId, String observations){
		this.executionsheet_id = executionsheet_id;
		this.polygon_id = polygon_id;
		this.operation_id = operation_id;
		this.track = track;
		this.activityId = activityId;
		this.observations = observations;
	}
}
