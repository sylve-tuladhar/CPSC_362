
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import HomePage from "./pages/HomePage";
import TemplateGallery from "./pages/TemplateGallery";
import EditorPreview from "./pages/EditorPreview";
import Preview from "./pages/Preview";
import YourProjects from "./pages/YourProjects";
import Login from "./pages/Login";
import ProtectedRoute from "./pages/ProtectedRoute";


import "./App.css";
import "./interactions.css";
import "./FinalFixes.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/homepage" replace />}
        />

        <Route
          path="/homepage"
          element={<HomePage />}
        />

        <Route
          path="/templates"
          element={
            <Navigate to="/template-gallery" replace />
          }
        />

        <Route
          path="/template-gallery"
          element={<TemplateGallery />}
        />

        <Route
          path="/editor"
          element={<EditorPreview />}
        />

        <Route
          path="/preview"
          element={<Preview />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/your-projects"
          element={
            <ProtectedRoute>
              <YourProjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/homepage" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
