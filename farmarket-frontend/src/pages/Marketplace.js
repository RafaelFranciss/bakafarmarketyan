import { useEffect, useState } from "react";
import { viewProduce, searchProduce } from "../api";
import Swal from "sweetalert2";
import axios from "axios";
import "../styles/Marketplace.css";

const Marketplace = () => {
  const [produceList, setProduceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const role = localStorage.getItem("role");
  const userID = localStorage.getItem("userID"); // 👈 must match backend farmer field

  useEffect(() => {
    fetchAllProduce();
  }, []);

  const fetchAllProduce = async () => {
    setLoading(true);
    const data = await viewProduce();
    if (data.error) {
      setError(data.error);
    } else {
      setProduceList(data);
    }
    setLoading(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      fetchAllProduce();
      return;
    }

    setLoading(true);
    const data = await searchProduce(searchQuery.trim());
    if (data.error) {
      setError(data.error);
      setProduceList([]);
    } else {
      setError("");
      setProduceList(data);
    }
    setLoading(false);
  };

  // ✅ Add Produce with SweetAlert
  const handleAdd = async () => {
    const { value: formValues } = await Swal.fire({
      title: "Add Produce",
      html: `
        <input id="swal-name" class="swal2-input" placeholder="Name">
        <input id="swal-category" class="swal2-input" placeholder="Category">
        <input id="swal-description" class="swal2-input" placeholder="Description">
        <input id="swal-mass" type="number" class="swal2-input" placeholder="Mass (kg)">
        <input id="swal-price" type="number" class="swal2-input" placeholder="Price (₱)">
        <input id="swal-stock" type="number" class="swal2-input" placeholder="Stock">
        <input id="swal-image" type="file" accept="image/*" class="swal2-file">
      `,
      focusConfirm: false,
      showCancelButton: true,
      preConfirm: () => {
        const file = document.getElementById("swal-image").files[0];
        return new Promise((resolve) => {
          if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve({
                name: document.getElementById("swal-name").value,
                category: document.getElementById("swal-category").value,
                description: document.getElementById("swal-description").value,
                mass: Number(document.getElementById("swal-mass").value),
                price: Number(document.getElementById("swal-price").value),
                stock: Number(document.getElementById("swal-stock").value),
                image: reader.result,
              });
            };
            reader.readAsDataURL(file);
          } else {
            resolve({
              name: document.getElementById("swal-name").value,
              category: document.getElementById("swal-category").value,
              description: document.getElementById("swal-description").value,
              mass: Number(document.getElementById("swal-mass").value),
              price: Number(document.getElementById("swal-price").value),
              stock: Number(document.getElementById("swal-stock").value),
              image: "",
            });
          }
        });
      },
    });

    if (formValues) {
      try {
        const token = localStorage.getItem("accessToken");
        const res = await axios.post("http://localhost:4000/produce/", formValues, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        Swal.fire("Success!", res.data.message || "Produce added!", "success");
        fetchAllProduce();
      } catch (err) {
        Swal.fire("Error", err.response?.data?.error || "Failed to add produce", "error");
      }
    }
  };

  // ✅ Edit Produce with SweetAlert
  const handleEdit = async (item) => {
    const { value: formValues } = await Swal.fire({
      title: "Edit Produce",
      html: `
        <input id="swal-name" class="swal2-input" value="${item.name}" placeholder="Name">
        <input id="swal-category" class="swal2-input" value="${item.category}" placeholder="Category">
        <input id="swal-description" class="swal2-input" value="${item.description}" placeholder="Description">
        <input id="swal-mass" type="number" class="swal2-input" value="${item.mass}" placeholder="Mass (kg)">
        <input id="swal-price" type="number" class="swal2-input" value="${item.price}" placeholder="Price (₱)">
        <input id="swal-stock" type="number" class="swal2-input" value="${item.stock}" placeholder="Stock">
        <input id="swal-image" type="file" accept="image/*" class="swal2-file">
      `,
      focusConfirm: false,
      showCancelButton: true,
      preConfirm: () => {
        const file = document.getElementById("swal-image").files[0];
        return new Promise((resolve) => {
          if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve({
                name: document.getElementById("swal-name").value,
                category: document.getElementById("swal-category").value,
                description: document.getElementById("swal-description").value,
                mass: Number(document.getElementById("swal-mass").value),
                price: Number(document.getElementById("swal-price").value),
                stock: Number(document.getElementById("swal-stock").value),
                image: reader.result,
              });
            };
            reader.readAsDataURL(file);
          } else {
            resolve({
              name: document.getElementById("swal-name").value,
              category: document.getElementById("swal-category").value,
              description: document.getElementById("swal-description").value,
              mass: Number(document.getElementById("swal-mass").value),
              price: Number(document.getElementById("swal-price").value),
              stock: Number(document.getElementById("swal-stock").value),
              image: item.image?.[0] || "",
            });
          }
        });
      },
    });

    if (formValues) {
      try {
        const token = localStorage.getItem("accessToken");
        const res = await axios.put(`http://localhost:4000/produce/${item._id}`, formValues, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        Swal.fire("Success!", res.data.message || "Produce updated!", "success");
        fetchAllProduce();
      } catch (err) {
        Swal.fire("Error", err.response?.data?.error || "Failed to update produce", "error");
      }
    }
  };

  // ✅ Delete Produce with SweetAlert
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This produce will be permanently deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("accessToken");
        const res = await axios.delete(`http://localhost:4000/produce/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        Swal.fire("Deleted!", res.data.message || "Produce deleted!", "success");
        fetchAllProduce();
      } catch (err) {
        Swal.fire("Error", err.response?.data?.error || "Failed to delete produce", "error");
      }
    }
  };

  return (
    <div className="container marketplace-container">
      <h2 className="marketplace-title">Marketplace</h2>

      {role === "Farmer" && (
        <button className="btn btn-success mb-3" onClick={handleAdd}>
          Add Produce
        </button>
      )}

      <form onSubmit={handleSearch} className="marketplace-search mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search by name or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            Search
          </button>
        </div>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-danger">{error}</p>
      ) : produceList.length === 0 ? (
        <p>No produce found.</p>
      ) : (
        <div className="row">
          {produceList.map((item) => (
            <div className="col-md-4 mb-4" key={item._id}>
              <div className="card h-100">
                {item.image?.[0] ? (
                  <img src={item.image[0]} alt={item.name} className="card-img-top" />
                ) : (
                  <div className="card-img-top no-image-placeholder">
                    <span>No Image</span>
                  </div>
                )}
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{item.name}</h5>
                  <p className="card-text">{item.description}</p>
                  <p className="card-text"><strong>Category:</strong> {item.category}</p>
                  <p className="card-text"><strong>Mass:</strong> {item.mass} kg</p>
                  <p className="card-text card-price"><strong>Price:</strong> ₱{item.price}</p>
                  <p className="card-text"><strong>In Stock:</strong> {item.stock}</p>

                  {role === "Farmer" && item.farmer === userID && (
  <div className="d-flex justify-content-between mt-auto pt-3">
    <button
      className="btn btn-outline-primary btn-sm"
      onClick={() => handleEdit(item)}
      type="button"
    >
      Edit
    </button>
    <button
      className="btn btn-outline-danger btn-sm"
      onClick={() => handleDelete(item._id)}
      type="button"
    >
      Delete
    </button>
  </div>
)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
