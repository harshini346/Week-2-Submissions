
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";
const SERVER = "http://localhost:5000";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const login = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/auth/login`, {
        email,
        password
      });

      localStorage.setItem("token", response.data.token);
      navigate("/tasks");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="container">
      <h1>Login</h1>
      <form onSubmit={login}>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
      </form>
      {error && <p>{error}</p>}
      <p>Don't have an account? <button onClick={() => navigate("/register")}>Register</button></p>
    </div>
  );
}

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const register = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/auth/register`, {
        name, email, password
      });
      setMessage(response.data.message);
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      setMessage(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message
      );
    }
  };

  return (
    <div className="container">
      <h1>Create Account</h1>
      <form onSubmit={register}>
        <input type="text" placeholder="Full Name" value={name}
          onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Register</button>
      </form>
      {message && <p>{message}</p>}
      <p>Already registered? <button onClick={() => navigate("/")}>Login</button></p>
    </div>
  );
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploadMessage, setUploadMessage] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      setPreview("");
      return;
    }

    const imageURL = URL.createObjectURL(selectedImage);
    setPreview(imageURL);

    return () => URL.revokeObjectURL(imageURL);
  }, [selectedImage]);
  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });
  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`, config);
      setTasks(response.data);
    } catch (error) {
      localStorage.removeItem("token");
      navigate("/");
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/tasks`, { title, description }, config);
      setTitle("");
      setDescription("");
      fetchTasks();
    } catch (error) {
      alert("Could not add task");
    }
  };

  const toggleTask = async (task) => {
    try {
      await axios.put(
        `${API}/tasks/${task._id}`,
        { completed: !task.completed },
        config
      );
      fetchTasks();
    } catch (error) {
      alert("Could not update task");
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/tasks/${id}`, config);
      fetchTasks();
    } catch (error) {
      alert("Could not delete task");
    }
  };

  const uploadImage = async (e) => {
    e.preventDefault();

    if (!selectedImage) {
      setUploadMessage("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedImage);

    try {
      const response = await axios.post(
        `${API}/upload`,
        formData,
        config
      );

      setUploadedImages((previous) => [
        ...previous,
        `${SERVER}${response.data.imageUrl}`
      ]);

      setUploadMessage("Image uploaded successfully!");
      setSelectedImage(null);
    } catch (error) {
      setUploadMessage(
        error.response?.data?.message || "Image upload failed."
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="container">
      <h1>My To-Do List</h1>
      <button onClick={logout}>Logout</button>

      <form onSubmit={addTask}>
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit">Add Task</button>
      </form>

      <hr />

      <h2>Upload Image</h2>

      <form onSubmit={uploadImage}>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            setSelectedImage(e.target.files[0] || null);
            setUploadMessage("");
          }}
        />

        {preview && (
          <div>
            <h3>Image Preview</h3>
            <img
              src={preview}
              alt="Selected preview"
              style={{ width: "200px", maxHeight: "200px", objectFit: "contain" }}
            />
          </div>
        )}

        <button type="submit" disabled={!selectedImage}>
          Upload Image
        </button>
      </form>

      {uploadMessage && <p>{uploadMessage}</p>}

      <h2>Uploaded Images</h2>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
        {uploadedImages.map((image, index) => (
          <img
            key={index}
            src={image}
            alt={`Uploaded ${index + 1}`}
            style={{ width: "200px", height: "200px", objectFit: "cover" }}
          />
        ))}
      </div>

      <hr />

      <h2>My Tasks</h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button onClick={() => setFilter("all")}>All Tasks</button>
        <button onClick={() => setFilter("pending")}>Pending</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      <div>
        {filteredTasks.map((task) => (
          <div key={task._id} className="task-card">
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <button onClick={() => toggleTask(task)}>
              {task.completed ? "Undo" : "Complete"}
            </button>
            <button onClick={() => deleteTask(task._id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  return localStorage.getItem("token")
    ? children
    : <Navigate to="/" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
