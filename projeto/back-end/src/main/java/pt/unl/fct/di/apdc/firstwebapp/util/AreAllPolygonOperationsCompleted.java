package pt.unl.fct.di.apdc.firstwebapp.util;
import java.lang.reflect.Type;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.Flow;
import java.util.logging.Level;
import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.api.core.ApiFuture;
import com.google.cloud.datastore.*;
import com.google.common.reflect.TypeToken;
import com.google.gson.Gson;

import com.google.cloud.pubsub.v1.Publisher;
import com.google.pubsub.v1.*;
import com.google.pubsub.v1.PubsubMessage;
import com.google.pubsub.v1.TopicName;
import com.google.protobuf.ByteString;
import com.google.api.core.ApiFuture;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;
import jakarta.ws.rs.core.HttpHeaders;
import pt.unl.fct.di.apdc.firstwebapp.util.*;


public class AreAllPolygonOperationsCompleted {

    public AreAllPolygonOperationsCompleted(){}

    public boolean areAllPolygonOperationsCompleted(Entity execSheetEntity, int operationId) {
        String polygonOpsJson = execSheetEntity.getString("polygons_operations");
        Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
        }.getType();
        List<ExecutionsheetData.PolygonOperation> polygonOps = new Gson().fromJson(polygonOpsJson, polygonListType);

        boolean allCompleted = true;

        for (ExecutionsheetData.PolygonOperation polygon : polygonOps) {
            for (ExecutionsheetData.PolygonOperation.OperationExecution op : polygon.operations) {
                if (op.operation_id == operationId) {
                    if (!op.status.equalsIgnoreCase("completed"))
                        allCompleted = false;
                }
            }

        }

        return allCompleted;
    }
}
