package pt.unl.fct.di.apdc.firstwebapp.util;

import java.util.List;
import java.util.Map;

public class WorksheetData {
    public String type;
    public CRS crs;
    public List<Feature> features;
    public Metadata metadata;

    public WorksheetData() { }

    public WorksheetData(String type, CRS crs, List<Feature> features, Metadata metadata) {
        this.type = type;
        this.crs = crs;
        this.features = features;
        this.metadata = metadata;
    }

    public boolean isValid() {
        return type != null && type.equals("FeatureCollection") &&
               features != null && !features.isEmpty() &&
               metadata != null;
    }

    public static class CRS {
        public String type;
        public Map<String, String> properties;

        public CRS() { }

        public CRS(String type, Map<String, String> properties) {
            this.type = type;
            this.properties = properties;
        }
    }

    public static class Feature {
        public String type;
        public Properties properties;
        public Geometry geometry;

        public Feature() { }

        public Feature(String type, Properties properties, Geometry geometry) {
            this.type = type;
            this.properties = properties;
            this.geometry = geometry;
        }

        public static class Properties {
            public String aigp;
            public String rural_property_id;
            public int polygon_id;
            public int UI_id;

            public Properties() { }

            public Properties(String aigp, String rural_property_id, int polygon_id, int UI_id) {
                this.aigp = aigp;
                this.rural_property_id = rural_property_id;
                this.polygon_id = polygon_id;
                this.UI_id = UI_id;
            }
        }

        public static class Geometry {
            public String type;
            public List<List<List<Double>>> coordinates;

            public Geometry() { }

            public Geometry(String type, List<List<List<Double>>> coordinates) {
                this.type = type;
                this.coordinates = coordinates;
            }
        }
    }

    public static class Metadata {
        public long id;
        public String starting_date;
        public String finishing_date;
        public String issue_date;
        public int service_provider_id;
        public String award_date;
        public int issuing_user_id;
        public List<String> aigp;
        public String posa_code;
        public String posa_description;
        public String posp_code;
        public String posp_description;
        public List<Operation> operations;

        public Metadata() { }

        public Metadata(long id, String starting_date, String finishing_date, String issue_date,
                        int service_provider_id, String award_date, int issuing_user_id,
                        List<String> aigp, String posa_code, String posa_description,
                        String posp_code, String posp_description, List<Operation> operations) {
            this.id = id;
            this.starting_date = starting_date;
            this.finishing_date = finishing_date;
            this.issue_date = issue_date;
            this.service_provider_id = service_provider_id;
            this.award_date = award_date;
            this.issuing_user_id = issuing_user_id;
            this.aigp = aigp;
            this.posa_code = posa_code;
            this.posa_description = posa_description;
            this.posp_code = posp_code;
            this.posp_description = posp_description;
            this.operations = operations;
        }

        public static class Operation {
            public String operation_code;
            public String operation_description;
            public double area_ha;

            public Operation() { }

            public Operation(String operation_code, String operation_description, double area_ha) {
                this.operation_code = operation_code;
                this.operation_description = operation_description;
                this.area_ha = area_ha;
            }
        }
    }
}
