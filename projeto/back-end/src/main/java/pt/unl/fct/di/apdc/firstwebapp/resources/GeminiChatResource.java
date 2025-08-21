package pt.unl.fct.di.apdc.firstwebapp.resources;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.client.Client;
import jakarta.ws.rs.client.ClientBuilder;
import jakarta.ws.rs.client.Entity;
import jakarta.ws.rs.client.WebTarget;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import pt.unl.fct.di.apdc.firstwebapp.util.AI.ChatMessageRequest;
import pt.unl.fct.di.apdc.firstwebapp.util.AI.ChatMessageResponse;
import pt.unl.fct.di.apdc.firstwebapp.util.AI.Content;
import pt.unl.fct.di.apdc.firstwebapp.util.AI.Part;


@Path("/chat")
public class GeminiChatResource {

    // Make sure GOOGLE_GEMINI_API_KEY is correctly set in your App Engine env_variables
    private static final String GEMINI_API_KEY = "AIzaSyBVsqHeqYeN1IYE-3FBPkCbinB-HHnyp1U";
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    private static final String APP_CONTEXT_INFO = """
    You are an AI assistant for the "Watch Tower" application.
    Your primary goal is to help users understand and navigate "Watch Tower" and answer general questions related to its features.

    Here are some key facts and features about 'Watch Tower':
    - **Purpose:** "Watch Tower" is an innovative platform dedicated to preventing fires in Portugal through intelligent analysis and reorganization of the territory. By combining geographic data, partnerships with companies and councils, and good practices in rural land management, we help communities and authorities to make landscapes more resilient and less vulnerable to fire.
    - **Key Features:**
        - **Support for Land Owners:** Owners of unused rural land can allow their local councils to use their territory and make it less prone to wild fires. On this app they can see how their land is being used, and take certain actions relating to it.
        - **Support for Partner Operators:** Operators of companies that have partnered with us in order to reshape the rural areas of our country can use this app to assist them in their day to day activities.
        - **Interaction with active citizens:** Helps them stay up to date with fire prevention interventions and works in their area. Allows them to check what is happening around them and follow developments in the near abroad.
        - **Dynamic dashboard for Partner Operators:** Real-time dashboard with current worksheets and execution sheets, to make sure each operator sees which tasks need doing and so that they can notify others of their completion.
        - **Integrations:** Integrates with Google Maps.
    - **Common Actions/How-Tos:**
        - **Creating a Task:** Go to 'Projects' > Select a project > Click 'Add New Task'.
        - **Inviting Team Members:** Go to 'Settings' > 'Team Management' > 'Invite User'.
        - **Resetting Password:** On the login screen, click 'Forgot Password' and follow the prompts.
    - **Limitations:**
        - We currently do not support direct comunication systems in between users.

    Always try to answer questions using the provided app information first. If the question is general and not related to 'Watch Tower' or to fire prevention in Portugal, say that you are only made for helping with questions related to the app.
    Be concise and helpful. No answers longer than needed.
    """;

    @POST
    @Path("/gemini")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response chatWithGemini(ChatMessageRequest request) {
        if (GEMINI_API_KEY == null || GEMINI_API_KEY.isEmpty()) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("Gemini API key is not configured.").build();
        }

        try {
            Client client = ClientBuilder.newClient();
            WebTarget webTarget = client.target(GEMINI_API_URL)
                    .queryParam("key", GEMINI_API_KEY);

            // Build the 'contents' array for the Gemini API request
            JSONArray contentsArray = new JSONArray();


            if (request.getChatHistory().isEmpty()) {
                JSONObject initialUserContent = new JSONObject();
                initialUserContent.put("role", "user");
                JSONArray initialParts = new JSONArray();
                initialParts.put(new JSONObject().put("text", APP_CONTEXT_INFO + "\n\nUser's initial query: " + request.getMessage()));
                initialUserContent.put("parts", initialParts);
                contentsArray.put(initialUserContent);
            } else {
                // If not a new conversation, add existing chat history
                if (request.getChatHistory() != null) {
                    for (Content content : request.getChatHistory()) {
                        JSONObject contentObj = new JSONObject();
                        contentObj.put("role", content.getRole());
                        JSONArray partsArray = new JSONArray();
                        if (content.getParts() != null) {
                            for (Part part : content.getParts()) {
                                partsArray.put(new JSONObject().put("text", part.getText()));
                            }
                        }
                        contentObj.put("parts", partsArray);
                        contentsArray.put(contentObj);
                    }
                }

                // Add the current user message
                JSONObject currentUserMessage = new JSONObject();
                currentUserMessage.put("role", "user");
                JSONArray userParts = new JSONArray();
                userParts.put(new JSONObject().put("text", request.getMessage()));
                currentUserMessage.put("parts", userParts);
                contentsArray.put(currentUserMessage);
            }

            // 2. Add the current user message
            if (request.getMessage() != null && !request.getMessage().isEmpty()) {
                JSONObject currentUserMessage = new JSONObject();
                currentUserMessage.put("role", "user");
                JSONArray userParts = new JSONArray();
                userParts.put(new JSONObject().put("text", request.getMessage()));
                currentUserMessage.put("parts", userParts);
                contentsArray.put(currentUserMessage);
            } else {
                return Response.status(Response.Status.BAD_REQUEST).entity("User message cannot be empty.").build();
            }


            // Construct the full Gemini API request body
            JSONObject geminiRequestBody = new JSONObject();
            geminiRequestBody.put("contents", contentsArray);

            System.out.println("Sending to Gemini: " + geminiRequestBody.toString(2)); // For debugging

            Response geminiResponse = webTarget.request(MediaType.APPLICATION_JSON)
                    .post(Entity.json(geminiRequestBody.toString()));

            if (geminiResponse.getStatus() == 200) {
                String responseBody = geminiResponse.readEntity(String.class);
                System.out.println("Received from Gemini: " + responseBody); // For debugging
                String aiText = parseGeminiResponse(responseBody);
                return Response.ok(new ChatMessageResponse(aiText)).build();
            } else {
                String errorDetails = geminiResponse.readEntity(String.class);
                System.err.println("Error from Gemini API: " + geminiResponse.getStatus() + " - " + errorDetails);
                return Response.status(geminiResponse.getStatus()).entity("Error from Gemini API: " + errorDetails).build();
            }

        } catch (Exception e) {
            e.printStackTrace();
            return Response.serverError().entity("Internal server error: " + e.getMessage()).build();
        } finally {
            // Close the client to release resources (important for production)
            // In a real app, you might manage client lifecycle better (e.g., singleton)
            // client.close(); // Not directly available on ClientBuilder.newClient() in all contexts
        }
    }

    private String parseGeminiResponse(String jsonResponse) throws JSONException {
        JSONObject obj = new JSONObject(jsonResponse);
        if (obj.has("candidates") && obj.getJSONArray("candidates").length() > 0) {
            JSONObject candidate = obj.getJSONArray("candidates").getJSONObject(0);
            if (candidate.has("content") && candidate.getJSONObject("content").has("parts") &&
                    candidate.getJSONObject("content").getJSONArray("parts").length() > 0) {
                return candidate.getJSONObject("content")
                        .getJSONArray("parts")
                        .getJSONObject(0)
                        .getString("text");
            }
        }
        return "No text response from AI."; // Fallback if structure isn't as expected
    }
}