# Java + Spring AI + Gemini Chatbot Frontend

A ready-made, responsive GPT/Gemini-style chat interface for the Spring Boot demo backend.

## Requirements
- Node.js and npm
- The Java Spring Boot backend running at `http://localhost:8080`

## Run the frontend
Open Command Prompt in this folder and run:

```cmd
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Connect to your backend
The frontend currently sends a GET request to:

`http://localhost:8080/api/chat?message=YOUR_MESSAGE`

This matches the sample Spring Boot controller:

```java
@GetMapping
public String chat(@RequestParam String message) {
    return chatClient.prompt()
            .user(message)
            .call()
            .content();
}
```

If your backend uses a different URL, edit `API_URL` at the top of `src/main.js`.

The backend must allow requests from the Vite origin. For a local demo, you can use:

```java
@CrossOrigin(origins = "http://localhost:5173")
```

Do not put your Gemini API key in this frontend. Keep it in the backend environment variable.

## Build for production
```cmd
npm run build
```
