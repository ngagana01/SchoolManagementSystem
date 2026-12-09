


import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./UserProfile.css";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const SERVER_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const UserProfile = () => {
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

 

  // Load profile
  const fetchProfile = async () => {
  try {
    setLoading(true);

    const res = await api.get("/auth/profile");
    const profile = res.data.data;

    setUser(profile);

    setFormData({
      name: profile.name || "",
      email: profile.email || "",
    });

    setPreview(
      profile.profilePicture
        ? `${SERVER_URL}${profile.profilePicture}`
        : ""
    );

  } catch (err) {
    console.error("Load Profile Error:", err);

    showError(
      err.response?.data?.message ||
      "Unable to load profile."
    );

  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchProfile();
  }, []);

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() +
      user.role.slice(1)
    : "";

  // Input changes
  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Select profile photo
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      showWarning("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showWarning("Profile picture must be smaller than 2 MB.");
      e.target.value = "";
      return;
    }

    
    setSelectedPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  // Enable editing
  const handleEdit = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
    });

    setSelectedPhoto(null);

    setPreview(
      user.profilePicture
        ? `${SERVER_URL}${user.profilePicture}`
        : ""
    );

    
    setEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
    });

    setSelectedPhoto(null);

    setPreview(
      user.profilePicture
        ? `${SERVER_URL}${user.profilePicture}`
        : ""
    );

    setEditing(false);
    
  };

const handleUpdate = async (e) => {
  e.preventDefault();

  if (!formData.name.trim() || !formData.email.trim()) {
    showWarning("Valid name and email are required.");
    return;
  }

  try {
    setSaving(true);

    let res;

    if (selectedPhoto) {
      const data = new FormData();

      data.append("name", formData.name.trim());
      data.append("email", formData.email.trim());

      // Keep field name consistent with backend multer.
      data.append("profilePicture", selectedPhoto);

      res = await api.put("/auth/profile", data);
    } else {
      res = await api.put("/auth/profile", {
        name: formData.name.trim(),
        email: formData.email.trim(),
      });
    }

    const updatedUser = res.data.data;

    setUser(updatedUser);

    setFormData({
      name: updatedUser.name || "",
      email: updatedUser.email || "",
    });

    setPreview(
      updatedUser.profilePicture
        ? `${SERVER_URL}${updatedUser.profilePicture}`
        : ""
    );

    setSelectedPhoto(null);
    setEditing(false);

    // Update localStorage
    const storedUser = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    localStorage.setItem(
      "user",
      JSON.stringify({
        ...storedUser,
        ...updatedUser,
      })
    );

    showSuccess("Profile updated successfully!");

  } catch (err) {
    console.error(
      "Profile update error:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
      "Unable to update profile."
    );

  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <Layout>
        <div className="profile-page">
          Loading profile...
        </div>
      </Layout>
    );
  }

 if (!user) {
  return (
    <Layout>
      <div className="profile-page">
        <div className="profile-alert profile-alert-error">
          Unable to load profile.

          <button
            type="button"
            className="btn btn-outline-primary ms-3"
            onClick={fetchProfile}
          >
            Try Again
          </button>
        </div>
      </div>
    </Layout>
  );
}

  return (
    <Layout>
      <div className="profile-page">

        <PageTitle
          section="Account"
          title="User Profile"
        />

       
        <div className="profile-card">

          {/* Profile header */}
          <div className="profile-cover">
            <div className="profile-identity">

              <div className="profile-picture-wrapper">

                {preview ? (
                  <img
                    src={preview}
                    alt="Profile"
                    className="profile-picture"
                  />
                ) : (
                  <div className="profile-picture-placeholder">
                    <i className="bi bi-person-fill"></i>
                  </div>
                )}

              </div>

              <div className="profile-identity-info">
                <h2>{user.name}</h2>

                <span className="profile-role-badge">
                  {roleName}
                </span>

                <p>{user.email}</p>
              </div>

            </div>
          </div>

          {/* Profile information */}
          {/* <div className="profile-content">

            <div className="profile-section-heading">
              <div>
                <h3>Personal Information</h3>
                <p>Manage your personal account details</p>
              </div>
            </div>

            {!editing ? (

              <>
                <div className="profile-form-grid">

                  <div className="profile-field">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={user.name || ""}
                      className="form-control"
                      disabled
                    />
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={user.email || ""}
                      className="form-control"
                      disabled
                    />
                  </div>

                  <div className="profile-field">
                    <label>Role</label>
                    <input
                      type="text"
                      value={roleName}
                      className="form-control"
                      disabled
                    />
                  </div>

                  <div className="profile-field">
                    <label>Account Created</label>
                    <input
                      type="text"
                      value={
                        user.createdAt
                          ? new Date(
                              user.createdAt
                            ).toLocaleDateString()
                          : "Not available"
                      }
                      className="form-control"
                      disabled
                    />
                  </div>

                </div>

                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-edit-btn"
                    onClick={handleEdit}
                  >
                    <i className="bi bi-pencil-square"></i>
                    Edit Profile
                  </button>
                </div>
              </>

            ) : (

              <form onSubmit={handleUpdate}>

                <div className="profile-photo-upload">
                  <label htmlFor="profilePhoto">
                    Profile Picture
                  </label>

                  <input
                    type="file"
                    id="profilePhoto"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    className="form-control"
                  />

                  <small>
                    JPG, PNG or WEBP. Maximum size: 2 MB.
                  </small>
                </div>

                <div className="profile-form-grid">

                  <div className="profile-field">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-control"
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-control"
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>Role</label>
                    <input
                      type="text"
                      value={roleName}
                      className="form-control"
                      disabled
                    />
                  </div>

                  <div className="profile-field">
                    <label>Account Created</label>
                    <input
                      type="text"
                      value={
                        user.createdAt
                          ? new Date(
                              user.createdAt
                            ).toLocaleDateString()
                          : "Not available"
                      }
                      className="form-control"
                      disabled
                    />
                  </div>

                </div>

                <div className="profile-actions">

                  <button
                    type="submit"
                    className="profile-save-btn"
                    disabled={saving}
                  >
                    <i className="bi bi-check-circle"></i>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                </div>

              </form>

            )}

          </div> */}
          <div className="profile-content">

  <div className="profile-section-heading">
    <div>
      <h3>Personal Information</h3>
      <p>Manage your personal account details</p>
    </div>
  </div>

  {!editing ? (
    <>
      <div className="profile-form-grid">

        <div className="profile-field">
          <label>Full Name</label>
          <input
            type="text"
            value={user.name || ""}
            className="form-control"
            disabled
          />
        </div>

        <div className="profile-field">
          <label>Email Address</label>
          <input
            type="email"
            value={user.email || ""}
            className="form-control"
            disabled
          />
        </div>

        <div className="profile-field">
          <label>Role</label>
          <input
            type="text"
            value={roleName}
            className="form-control"
            disabled
          />
        </div>

        <div className="profile-field">
          <label>Account Created</label>
          <input
            type="text"
            value={
              user.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "Not available"
            }
            className="form-control"
            disabled
          />
        </div>

      </div>

      <div className="profile-actions">
        <button
          type="button"
          className="profile-edit-btn"
          onClick={handleEdit}
        >
          <i className="bi bi-pencil-square"></i>
          Edit Profile
        </button>
      </div>
    </>
  ) : (
    <form onSubmit={handleUpdate}>

      <div className="profile-photo-upload">
        <label htmlFor="profilePicture">
          Profile Picture
        </label>

        <input
          type="file"
          id="profilePicture"
          accept="image/png,image/jpeg,image/webp"
          onChange={handlePhotoChange}
          className="form-control"
        />

        <small>
          JPG, PNG or WEBP. Maximum size: 2 MB.
        </small>
      </div>

      <div className="profile-form-grid">

        <div className="profile-field">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="profile-field">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="profile-field">
          <label>Role</label>
          <input
            type="text"
            value={roleName}
            className="form-control"
            disabled
          />
        </div>

        <div className="profile-field">
          <label>Account Created</label>
          <input
            type="text"
            value={
              user.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "Not available"
            }
            className="form-control"
            disabled
          />
        </div>

      </div>

      <div className="profile-actions">

        <button
          type="submit"
          className="profile-save-btn"
          disabled={saving}
        >
          <i className="bi bi-check-circle"></i>
          {saving ? "Saving..." : "Save Changes"}
        </button>

        <button
          type="button"
          className="profile-cancel-btn"
          onClick={handleCancel}
          disabled={saving}
        >
          Cancel
        </button>

      </div>

    </form>
  )}

</div>
        </div>
      </div>
    </Layout>
  );
};

export default UserProfile;
