package pt.unl.fct.di.apdc.firstwebapp.util;

import org.locationtech.proj4j.*;

public class CoordinateTransformer {
    private final CoordinateTransform transform;
    private final CoordinateTransform transformReverse;

    public CoordinateTransformer(String sourceCRS) {
        CRSFactory factory = new CRSFactory();
        CoordinateReferenceSystem src = factory.createFromName(sourceCRS);
        CoordinateReferenceSystem dst = factory.createFromName("EPSG:4326"); // Google Maps
        CoordinateTransformFactory ctFactory = new CoordinateTransformFactory();
        this.transform = ctFactory.createTransform(src, dst);
        this.transformReverse = ctFactory.createTransform(dst, src);
    }

    public double[] transformToGmaps(double easting, double northing) {
        ProjCoordinate srcCoord = new ProjCoordinate(easting, northing);
        ProjCoordinate dstCoord = new ProjCoordinate();
        transform.transform(srcCoord, dstCoord);
        return new double[]{dstCoord.y, dstCoord.x}; // [lat, lon] for Google Maps
    }

    public double[] transformFromGmaps(double easting, double northing){
        ProjCoordinate srcCoord = new ProjCoordinate(easting, northing);
        ProjCoordinate dstCoord = new ProjCoordinate();
        transformReverse.transform(srcCoord, dstCoord);
        return new double[]{dstCoord.y, dstCoord.x};
    }
}