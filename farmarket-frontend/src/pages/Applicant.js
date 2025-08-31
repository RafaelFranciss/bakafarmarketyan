import { useEffect, useState } from "react";
import axios from "axios";
import '../styles/Applicant.css';

const getAuthHeader = () => {
  const token = localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const Applicant = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewImage, setPreviewImage] = useState(null);
  const [filter, setFilter] = useState("all");

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get("http://localhost:4000/users/farmers-applicants", {
        headers: getAuthHeader(),
      });
      setApplicants(res.data.applicants);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch applicants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const approveFarmer = async (id) => {
    try {
      setError("");
      await axios.put(`http://localhost:4000/users/approve-farmer/${id}`, {}, {
        headers: getAuthHeader(),
      });
      fetchApplicants();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to approve farmer");
    }
  };

  const rejectFarmer = async (id) => {
    try {
      setError("");
      await axios.put(`http://localhost:4000/users/reject-farmer/${id}`, {}, {
        headers: getAuthHeader(),
      });
      fetchApplicants();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reject farmer");
    }
  };

  const getStatus = (user) => {
    if (user.isApproved) return { text: "Approved", color: "success" };
    if (!user.isApproved && !user.appliedFarmer) return { text: "Rejected", color: "danger" };
    return { text: "Pending", color: "warning" };
  };

  const filteredApplicants = applicants.filter((user) => {
    if (filter === "all") return true;
    if (filter === "approved") return user.isApproved;
    if (filter === "pending") return !user.isApproved && user.appliedFarmer;
    if (filter === "rejected") return !user.isApproved && !user.appliedFarmer;
    return true;
  });

  const openPreview = (imgUrl) => setPreviewImage(imgUrl);
  const closePreview = () => setPreviewImage(null);

  if (loading) return <p className="applicant-loading">Loading applicants...</p>;

  return (
    <div className="applicant container mt-4">
      <div className="dashboard-header">
        <h2>Farmer Applications</h2>
      </div>

      {/* Filter Buttons */}
      <div className="filter-buttons">
        {["all", "pending", "approved", "rejected"].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filter === status ? "active" : ""}`}
            onClick={() => setFilter(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {error && <p className="applicant-error" style={{ color: "red", marginBottom: 16 }}>{error}</p>}

      {filteredApplicants.length === 0 ? (
        <p className="no-applicants">No {filter} farmer applications</p>
      ) : (
        <div className="dashboard-grid">
          {filteredApplicants.map((user) => {
            const status = getStatus(user);
            const isActionDisabled = status.text !== "Pending";

            return (
              <div className="applicant-card" key={user._id}>
                <div className="card-header">
                  {user.profilePictureUrl ? (
                    <img
                      src={user.profilePictureUrl}
                      alt={`${user.firstName} ${user.lastName}`}
                      className="profile-picture"
                      onClick={() => openPreview(user.profilePictureUrl)}
                      style={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div className="profile-placeholder">
                      {user.firstName?.[0] || "?"}
                    </div>
                  )}

                  <h5>{user.firstName} {user.lastName}</h5>
                  <span className={`status-badge ${status.color}`}>{status.text}</span>
                </div>
                <div className="card-body">
                  <p><strong>Email:</strong> {user.email || "N/A"}</p>
                  <p><strong>Contact:</strong> {user.contactNumber}</p>
                  <p><strong>Address:</strong> {user.address}</p>

                  {user.verificationNote && (
                    <p><strong>Verification Note:</strong> {user.verificationNote}</p>
                  )}

                  <div className="card-documents">
                    <strong>Documents:</strong>
                    <div className="documents-list">
                      {user.verificationImageUrls && user.verificationImageUrls.length > 0 ? (
                        user.verificationImageUrls.map((docUrl, index) => {
                          const ext = docUrl.split('.').pop().toLowerCase();

                          if (['jpg', 'jpeg', 'png'].includes(ext)) {
                            return (
                              <img
                                key={index}
                                src={docUrl}
                                alt={`Document ${index + 1}`}
                                className="doc-thumbnail"
                                onClick={() => openPreview(docUrl)}
                                style={{ cursor: 'pointer' }}
                              />
                            );
                          }

                          if (ext === 'pdf') {
                            return (
                              <a
                                key={index}
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="doc-pdf-link"
                                aria-label={`Open PDF document ${index + 1} in new tab`}
                              >
                                PDF Document {index + 1}
                              </a>
                            );
                          }

                          return null;
                        })
                      ) : (
                        <span>No documents uploaded</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="card-actions">
                  <button
                    className="btn approve-btn"
                    onClick={() => approveFarmer(user._id)}
                    disabled={isActionDisabled}
                  >
                    Approve
                  </button>
                  <button
                    className="btn reject-btn"
                    onClick={() => rejectFarmer(user._id)}
                    disabled={isActionDisabled}
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {previewImage && (
        <div
          className="modal-content no-overlay"
          role="dialog"
          aria-modal="true"
        >
          <button
            className="modal-close-btn"
            onClick={closePreview}
            aria-label="Close preview"
          >
            ×
          </button>
          <img src={previewImage} alt="Preview" className="modal-image" />
        </div>
      )}
    </div>
  );
};

export default Applicant;
