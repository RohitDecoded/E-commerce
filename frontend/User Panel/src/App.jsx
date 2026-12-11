import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from './Home.jsx'
import ProductDetails from "./ProductDetails.jsx";
import OrderSuccess from "./OrderSuccess.jsx";
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
               <Route path="/product/:id" element={<ProductDetails />} />
               <Route path="/order-success" element={<OrderSuccess/>} />
            </Routes>
        </BrowserRouter>
    )
}

export default App;