package pt.unl.fct.di.apdc.firstwebapp.listeners;

import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;

import org.apache.commons.codec.binary.Base64;
import org.apache.commons.codec.digest.DigestUtils;

import pt.unl.fct.di.apdc.firstwebapp.util.RegisterData;

import com.google.cloud.Timestamp;
import com.google.cloud.datastore.Key;
import com.google.cloud.datastore.Datastore;
import com.google.cloud.datastore.DatastoreException;
import com.google.cloud.datastore.DatastoreOptions;
import com.google.cloud.datastore.Entity;

import java.util.logging.Logger;


@WebListener
public class AppStartupListener implements ServletContextListener {

    private static final Logger LOG = Logger.getLogger(AppStartupListener.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    //private static final Firestore firestore = FirestoreOptions.getDefaultInstance().getService();

    @Override
    public void contextInitialized(ServletContextEvent sce) {

        String id = "000000000";
        String uName = "root";
        String password = "Password.123";
        String role = "SYSADMIN";
        String state = "ATIVADA";
        String profile = "PUBLICO";

        try {
            Key userKey = datastore.newKeyFactory().setKind("User").newKey(uName);
            if (datastore.get(userKey) == null) {
                Entity user = Entity.newBuilder(userKey)
                        //.set("username", uName)
                        .set("ID", id)
                        .set("password", Base64.encodeBase64String(password.getBytes()))
                        .set("role", role)
                        .set("state", state)
                        .set("profile", profile)
                        .set("user_creation_time", Timestamp.now())
                        .build();

                datastore.add(user);
                LOG.info("Default user registered: " + uName);
            } else {
                LOG.info("Default user already exists: " + uName);
            }
        } catch (DatastoreException e) {
            LOG.severe("Failed to create default user: " + e.getMessage());
        }



    }

    /*@Override
    public void contextDestroyed(ServletContextEvent sce) {
        //nothing

    }*/

}