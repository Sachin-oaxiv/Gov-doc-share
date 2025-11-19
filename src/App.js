import Logins from "./pages/Logins";
import Upload from "./pages/Uplod";
import { Routes,Route,Link } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaSignInAlt, FaUpload } from "react-icons/fa";




function App() {
  return (
    <div className="App">
      <nav style={{ marginBottom: "20px" }} >
        <Link to ="/"> <FaSignInAlt style={{ marginRight: "6px" }} />Login</Link> | 
        <Link  to = "/upload"> <FaUpload style={{ marginRight: "6px" }} /> Upload</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Logins/>}/>
        <Route path="/upload" element = {<Upload/>}/>
        <Route path="*" element = {<h1> 404 - Page Not Found </h1>} />
      </Routes>
      <ToastContainer position = "top-center" autoClose ={3000}/>
    </div>
  );
}

export default App;
