package pt.unl.fct.di.apdc.firstwebapp.util;

import org.locationtech.jts.geom.*;
import java.util.List;

public class AreaCalculator {

    private final CoordinateTransformer transformer;
    private final GeometryFactory geometryFactory;

    public AreaCalculator(String targetCRS) {
        this.transformer = new CoordinateTransformer(targetCRS);
        this.geometryFactory = new GeometryFactory();
    }
    public double computeArea(List<List<List<Double>>> latLonCoords) {
        if (latLonCoords == null || latLonCoords.isEmpty()) {
            throw new IllegalArgumentException("Coordenadas inválidas.");
        }

        List<List<Double>> ringCoords = latLonCoords.get(0); // exterior ring
        if (ringCoords.size() < 3) {
            throw new IllegalArgumentException("Um polígono precisa de pelo menos 3 pontos.");
        }

        Coordinate[] coords = new Coordinate[ringCoords.size()];
        for (int i = 0; i < ringCoords.size(); i++) {
            List<Double> point = ringCoords.get(i);
            double lon = point.get(0);
            double lat = point.get(1);
            double[] projected = transformer.transformFromGmaps(lon, lat); // [x, y] em metros
            coords[i] = new Coordinate(projected[0], projected[1]); // x = easting, y = northing
        }

        LinearRing shell = geometryFactory.createLinearRing(coords);
        Polygon polygon = geometryFactory.createPolygon(shell, null);
        return polygon.getArea(); // área em m²
    }

    public double computeAreaInHectares(List<List<List<Double>>> latLonCoords) {
        return computeArea(latLonCoords) / 10_000.0;
    }

}


