package pt.unl.fct.di.apdc.firstwebapp.util.AI;

import java.util.List;

public class ChatMessageRequest {
    private String message;
    private List<Content> chatHistory; // Changed to List<Content>

    // Getters and Setters
    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<Content> getChatHistory() {
        return chatHistory;
    }

    public void setChatHistory(List<Content> chatHistory) {
        this.chatHistory = chatHistory;
    }
}
