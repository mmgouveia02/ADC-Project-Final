package pt.unl.fct.di.apdc.firstwebapp.util.AI;


import java.util.ArrayList;
import java.util.List;

public class Content {
    private String role; // "user" or "model"
    private List<Part> parts;

    // Getters and Setters
    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public List<Part> getParts() {
        return parts;
    }

    public void setParts(List<Part> parts) {
        this.parts = parts;
    }

    // Constructor (optional, for convenience)
    public Content() {}

    public Content(String role, String text) {
        this.role = role;
        this.parts = new ArrayList<>();
        this.parts.add(new Part(text));
    }
}
