import { useState, useEffect } from "react";
import { updateProduce } from "../api";

const EditProduce = ({ produce, onEditSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    mass: "",
    price: "",
    stock: "",
    image: "", // base64
  });
  const [error, setError] = useState("");

  // preload data
  useEffect(() => {
    if (produce) {
      setFormData({
        name: produce.name || "",
        description: produce.description || "",
        category: produce.category || "",
        mass: produce.mass || "",
        price: produce.price || "",
        stock: produce.stock || "",
        image: produce.image?.[0] || "",
      });
    }
  }, [produce]);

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
    setError("");

    const res = await updateProduce(produce._id, formData);

    if (res.error) {
      setError(res.error);
    } else {
      alert("Produce updated successfully!");
      onEditSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <input
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="Name"
        className="form-control mb-2"
      />
      <input
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Description"
        className="form-control mb-2"
      />
      <input
        name="category"
        value={formData.category}
        onChange={handleChange}
        placeholder="Category"
        className="form-control mb-2"
      />
      <input
        name="mass"
        value={formData.mass}
        onChange={handleChange}
        placeholder="Mass (kg)"
        type="number"
        className="form-control mb-2"
      />
      <input
        name="price"
        value={formData.price}
        onChange={handleChange}
        placeholder="Price (₱)"
        type="number"
        className="form-control mb-2"
      />
      <input
        name="stock"
        value={formData.stock}
        onChange={handleChange}
        placeholder="Stock"
        type="number"
        className="form-control mb-2"
      />

      {/* image upload */}
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="form-control mb-3"
      />
      {formData.image && (
        <img
          src={formData.image}
          alt="preview"
          style={{ maxWidth: "150px", marginBottom: "10px" }}
        />
      )}

      {error && <p className="text-danger">{error}</p>}

      <button type="submit" className="btn btn-primary me-2">
        Save
      </button>
      <button type="button" className="btn btn-secondary" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
};

export default EditProduce;
