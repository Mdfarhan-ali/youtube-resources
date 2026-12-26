# CampusDesk — Student Management Frontend

A responsive, ready-made frontend for a Java + JDBC + MySQL Student Management System mini project.

## Run the frontend

1. Extract the ZIP file.
2. Open the `student-management-frontend` folder in VS Code.
3. Start your Java backend on `http://localhost:8080`.
4. Open `index.html` in a browser, preferably using the VS Code Live Server extension.

The frontend is plain HTML, CSS and JavaScript. No npm installation is required.

## Backend API contract

The Java backend should expose these endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/students` | Get all students |
| GET | `/api/students/{id}` | Get one student (optional for this UI) |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/{id}` | Update a student |
| DELETE | `/api/students/{id}` | Delete a student |

### Student JSON format

The frontend sends and expects this shape:

```json
{
  "name": "Aisha Sharma",
  "email": "aisha@example.com",
  "course": "BCA",
  "phone": "9876543210",
  "marks": 85
}
```

A returned student should include an `id` field:

```json
{
  "id": 1,
  "name": "Aisha Sharma",
  "email": "aisha@example.com",
  "course": "BCA",
  "phone": "9876543210",
  "marks": 85
}
```

`GET /api/students` should return a JSON array of student objects. POST and PUT should return JSON (or a successful 204 response). DELETE can return 204 No Content.

## Configure API URL

Open `js/app.js` and update this line if your backend uses a different host, port or route:

```js
const API_BASE = "http://localhost:8080/api/students";
```

## CORS

If the frontend and backend run on different origins, enable CORS in the Java backend for the frontend origin. For local development with Live Server, the origin is commonly `http://127.0.0.1:5500` or `http://localhost:5500`. Allow the exact origin you use.

## Notes

- Search is performed in the browser using the records loaded from the backend.
- The summary cards are calculated from the returned student records.
- The status label is a simple UI indicator based on marks; it is not a separate database field.
- This is a frontend starter for the tutorial. Backend validation, database constraints and error handling should be implemented in Java.
