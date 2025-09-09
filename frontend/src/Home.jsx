import Header from "./Header"; // Adjust the path if Header.jsx is in a different folder
import ResultPage from "./ResultPage";
import Footer from "./Footer";  
export default function App() {
    

  return (
    
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-100">
      
      <Header /> {/* Header shown at the top */}

      <ResultPage/>
      <Footer/>
    </div>
  );
}
