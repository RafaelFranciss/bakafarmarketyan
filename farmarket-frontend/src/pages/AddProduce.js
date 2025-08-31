import { useState } from "react";
import axios from "axios";

const AddProduce = ({ onAddSuccess }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    mass: "",
    price: "",
    stock: "",
    image: "", // base64 string
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        image: reader.result, // base64 string
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("accessToken");
      await axios.post("http://localhost:4000/produce/", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      onAddSuccess();
    } catch (err) {
      setError(err.response?.data?.error || "Add failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="form-control mb-2" />
      <input name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="form-control mb-2" />
      <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" className="form-control mb-2" />
      <input name="mass" value={formData.mass} onChange={handleChange} placeholder="Mass (kg)" type="number" className="form-control mb-2" />
      <input name="price" value={formData.price} onChange={handleChange} placeholder="Price (₱)" type="number" className="form-control mb-2" />
      <input name="stock" value={formData.stock} onChange={handleChange} placeholder="Stock" type="number" className="form-control mb-2" />
      
      <input type="file" accept="image/*" onChange={handleImageChange} className="form-control mb-3" />

      {error && <p className="text-danger">{error}</p>}

      <button type="submit" className="btn btn-primary">Submit</button>
    </form>
  );
};

export default AddProduce;
