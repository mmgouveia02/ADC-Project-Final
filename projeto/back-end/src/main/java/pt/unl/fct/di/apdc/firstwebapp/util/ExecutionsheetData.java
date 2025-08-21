package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.List;

public class ExecutionsheetData {

    public long id;
    public String starting_date;
    public String finishing_date;
    public String last_activity_date;
    public String observations;
    public List<Operation> operations;
    public List<PolygonOperation> polygons_operations;

    public ExecutionsheetData() {}

    public ExecutionsheetData(long id, String starting_date, String finishing_date, String last_activity_date,
                              String observations, List<Operation> operations, List<PolygonOperation> polygons_operations) {
        this.id = id;
        this.starting_date = starting_date;
        this.finishing_date = finishing_date;
        this.last_activity_date = last_activity_date;
        this.observations = observations;
        this.operations = operations;
        this.polygons_operations = polygons_operations;
    }

    public static class Operation {
        public String operation_code;
        public double area_ha_executed;
        public double area_perc;
        public String starting_date;
        public String finishing_date;
        public String observations;

        public Operation() {}

        public Operation(String operation_code, double area_ha_executed, double area_perc,
                         String starting_date, String finishing_date, String observations) {
            this.operation_code = operation_code;
            this.area_ha_executed = area_ha_executed;
            this.area_perc = area_perc;
            this.starting_date = starting_date;
            this.finishing_date = finishing_date;
            this.observations = observations;
        }
    }

    public static class PolygonOperation {
        public long polygon_id;
        public List<OperationExecution> operations;

        public PolygonOperation() {}

        public PolygonOperation(long polygon_id, List<OperationExecution> operations) {
            this.polygon_id = polygon_id;
            this.operations = operations;
        }

        public static class OperationExecution {
            public long operation_id;
            public String status; // "unassigned", "assigned", "ongoing", "completed"
            public String starting_date;
            public String finishing_date;
            public String last_activity_date;
            public String observations;
            public List<Activity> activities;

            public OperationExecution() {}

            public OperationExecution(long operation_id, String status) {
                this.operation_id = operation_id;
                this.status = status;
            }

            public static class Track {
                public String observation;
                public List<List<Double>> coordinates;

                public Track() {}

                public Track(String observation, List<List<Double>> coordinates) {
                    this.observation = observation;
                    this.coordinates = coordinates;
                }
            }

            public static class Activity {
                public long activityId;
                public String poUser;
                public String startingDate;
                public String finishingDate;
                public String description;
                public List<Track> tracks;
                public List<String> pictures; // New field for storing picture URLs

                public Activity(){}

                public Activity(long activityId, String poUser, String startingDate, String description){
                    this.activityId = activityId;
                    this.poUser = poUser;
                    this.startingDate = startingDate;
                    this.finishingDate = null;
                    this.description = description;
                }
            }

        }
    }
}