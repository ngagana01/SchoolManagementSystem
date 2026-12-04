
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./CreateTimeSlots.css";
import PageTitle from "./components/PageTitle";
import { showSuccess, showError, showWarning } from "./utils/toast";

const API_URL = "http://localhost:5000/api/time-slots";

const emptySlot = (period = 1) => ({
  period,
  startTime: "",
  endTime: "",
});

function formatTime(time) {
  if (!time) return "-";

  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function CreateTimeSlots() {
  const [slots, setSlots] = useState([]);
  const [formSlots, setFormSlots] = useState([emptySlot(1)]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  

  // Load saved time slots from MongoDB through the backend.
  const loadTimeSlots = async () => {
    try {
      setLoading(true);

      const response = await api.get(API_URL);
      setSlots(response.data.data || []);
      //showSuccess("Time slots loaded successfully.");
    } catch (err) {
      console.error("Load time slots error:", err);
      showError(
        err.response?.data?.message ||
          "Unable to load time slots. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimeSlots();
  }, []);

  // Search and sort the saved records.
  const filteredSlots = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...slots]
      .sort((a, b) => Number(a.period) - Number(b.period))
      .filter((slot) =>
        [
          String(slot.period),
          formatTime(slot.startTime),
          formatTime(slot.endTime),
        ].some((value) => value.toLowerCase().includes(term))
      );
  }, [slots, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSlots.length / rowsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;

  const visibleSlots = filteredSlots.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const firstRecord =
    filteredSlots.length === 0 ? 0 : startIndex + 1;

  const lastRecord = Math.min(
    startIndex + rowsPerPage,
    filteredSlots.length
  );

  // Update one form field.
  const updateFormSlot = (index, field, value) => {
    setFormSlots((previous) =>
      previous.map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot
      )
    );

    showWarning("Form field updated.");
  };

  // Add another row to the form.
  const addFormRow = () => {
    const highestPeriod = Math.max(
      0,
      ...slots.map((slot) => Number(slot.period) || 0),
      ...formSlots.map((slot) => Number(slot.period) || 0)
    );

    setFormSlots((previous) => [
      ...previous,
      emptySlot(highestPeriod + 1),
    ]);

    
  };

  // Remove a form row.
  const removeFormRow = (index) => {
    setFormSlots((previous) =>
      previous.length === 1
        ? [emptySlot(previous[0].period)]
        : previous.filter((_, i) => i !== index)
    );

    
  };

  // Reset the form.
  const resetForm = () => {
    const nextPeriod =
      Math.max(0, ...slots.map((slot) => Number(slot.period) || 0)) + 1;

    setEditingId(null);
    setFormSlots([emptySlot(nextPeriod)]);
   
  };

  // Validate and save a new slot or update an existing one.
  const handleSubmit = async (event) => {
    event.preventDefault();
   

    if (editingId !== null && formSlots.length !== 1) {
      showError("Edit one time slot at a time.");
      return;
    }

    for (const slot of formSlots) {
      const period = Number(slot.period);

      if (
        slot.period === "" ||
        !Number.isInteger(period) ||
        period < 1 ||
        !slot.startTime ||
        !slot.endTime
      ) {
        showError(
          "Enter a valid period number, start time, and end time for every row."
        );
        return;
      }

      if (slot.startTime >= slot.endTime) {
        showError("End time must be later than start time.");
        return;
      }
    }

    const periods = formSlots.map((slot) => Number(slot.period));

    if (new Set(periods).size !== periods.length) {
      showError("Period numbers in the form must be unique.");
      return;
    }

    const existingPeriods = new Set(
      slots
        .filter((slot) => slot._id !== editingId)
        .map((slot) => Number(slot.period))
    );

    if (periods.some((period) => existingPeriods.has(period))) {
      showError("A period with one of these numbers already exists.");
      return;
    }

    try {
      setSaving(true);

      if (editingId !== null) {
        const slot = formSlots[0];

        const response = await api.put(
          `${API_URL}/${editingId}`,
          {
            period: Number(slot.period),
            startTime: slot.startTime,
            endTime: slot.endTime,
          }
        );

        setSlots((previous) =>
          previous.map((item) =>
            item._id === editingId ? response.data.data : item
          )
        );

        showSuccess("Time slot updated successfully.");
      } else {
        const response = await axios.post(API_URL, {
          slots: formSlots.map((slot) => ({
            period: Number(slot.period),
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
        });

        setSlots((previous) => [
          ...previous,
          ...(response.data.data || []),
        ]);

        showSuccess(
          `${response.data.count} time slot(s) saved successfully.`
        );
      }

      const nextPeriod =
        Math.max(
          0,
          ...slots.map((slot) => Number(slot.period) || 0),
          ...periods
        ) + 1;

      setFormSlots([emptySlot(nextPeriod)]);
      setEditingId(null);
      setCurrentPage(1);
    } catch (err) {
      console.error("Save time slot error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to save the time slot. Please check your backend."
      );
    } finally {
      setSaving(false);
    }
  };

  // Load a saved slot into the form for editing.
  const handleEdit = (slot) => {
    setEditingId(slot._id);

    setFormSlots([
      {
        period: slot.period,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    ]);

    

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete a saved slot from MongoDB.
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this time slot?"
    );

    if (!confirmed) return;

    

    try {
      await api.delete(`${API_URL}/${id}`);

      setSlots((previous) =>
        previous.filter((slot) => slot._id !== id)
      );

      if (editingId === id) {
        setEditingId(null);

        const nextPeriod =
          Math.max(
            0,
            ...slots
              .filter((slot) => slot._id !== id)
              .map((slot) => Number(slot.period) || 0)
          ) + 1;

        setFormSlots([emptySlot(nextPeriod)]);
      }

      showSuccess("Time slot deleted successfully.");
    } catch (err) {
      console.error("Delete time slot error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to delete the time slot."
      );
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleRowsPerPage = (value) => {
    setRowsPerPage(Number(value));
    setCurrentPage(1);
  };

  return (
    <Layout>
      <div className="time-slots-page">
        {/* Page title */}
        {/* <div className="time-slots-titlebar">
          <span className="time-slots-title-icon">▦</span>
          <h1>Create Time Slots</h1>
        </div> */}
        <PageTitle
  section="Time Table"
  title="Create Time Slots"
/>

        {/* Add / Edit form */}
        <section className="time-slot-form-card">
          <div className="time-slot-form-heading">
            {editingId !== null ? "Edit Time Slot" : "Add Time Slots"}
          </div>

          <form onSubmit={handleSubmit} className="time-slot-form">
            {formSlots.map((slot, index) => (
              <div className="time-slot-form-row" key={index}>
                <div className="time-slot-field time-slot-period-field">
                  <label htmlFor={`period-${index}`}>
                    Period
                  </label>

                  <input
                    id={`period-${index}`}
                    type="number"
                    min="1"
                    value={slot.period}
                    onChange={(event) =>
                      updateFormSlot(
                        index,
                        "period",
                        event.target.value
                      )
                    }
                    placeholder="Period number"
                    required
                  />
                </div>

                <div className="time-slot-time-fields">
                  <div className="time-slot-field">
                    <label htmlFor={`start-${index}`}>
                      Start Time
                    </label>

                    <input
                      id={`start-${index}`}
                      type="time"
                      value={slot.startTime}
                      onChange={(event) =>
                        updateFormSlot(
                          index,
                          "startTime",
                          event.target.value
                        )
                      }
                      required
                    />
                  </div>

                  <div className="time-slot-field">
                    <label htmlFor={`end-${index}`}>
                      End Time
                    </label>

                    <input
                      id={`end-${index}`}
                      type="time"
                      value={slot.endTime}
                      onChange={(event) =>
                        updateFormSlot(
                          index,
                          "endTime",
                          event.target.value
                        )
                      }
                      required
                    />
                  </div>
                </div>

                {editingId === null && (
                  <div className="time-slot-row-actions">
                    <button
                      type="button"
                      className="time-slot-mini-btn time-slot-add-more"
                      onClick={addFormRow}
                      title="Add another time slot"
                    >
                      + Add More
                    </button>

                    <button
                      type="button"
                      className="time-slot-mini-btn time-slot-remove"
                      onClick={() => removeFormRow(index)}
                      title="Remove this row"
                    >
                      × Remove
                    </button>
                  </div>
                )}
              </div>
            ))}

          

            <div className="time-slot-submit-row">
              <button
                type="submit"
                className="time-slot-submit-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update"
                  : "Add"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="time-slot-cancel-btn"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Saved periods table */}
        <section className="view-period-section">
          <h2 className="view-period-heading">View Period</h2>

          <div className="time-slot-search">
            <input
              type="search"
              placeholder="Search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              aria-label="Search time slots"
            />
          </div>

          <div className="time-slot-table-wrapper">
            <table className="time-slot-table">
              <thead>
                <tr>
                  <th>Period Number</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="time-slot-empty">
                      Loading time slots...
                    </td>
                  </tr>
                ) : visibleSlots.length > 0 ? (
                  visibleSlots.map((slot) => (
                    <tr key={slot._id}>
                      <td>{slot.period}</td>
                      <td>{formatTime(slot.startTime)}</td>
                      <td>{formatTime(slot.endTime)}</td>

                      <td>
                        <div className="time-slot-table-actions">
                          <button
                            type="button"
                            className="time-slot-edit-btn"
                            onClick={() => handleEdit(slot)}
                          >
                            EDIT
                          </button>

                          <button
                            type="button"
                            className="time-slot-delete-btn"
                            onClick={() => handleDelete(slot._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="time-slot-empty">
                      {showError && showError}
                      {!showError && "No time slots found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="time-slot-pagination">
            <div className="time-slot-page-size">
              <label htmlFor="rows-per-page">
                Rows per page:
              </label>

              <select
                id="rows-per-page"
                value={rowsPerPage}
                onChange={(event) =>
                  handleRowsPerPage(event.target.value)
                }
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="15">15</option>
                <option value="20">20</option>
              </select>
            </div>

            <span className="time-slot-record-count">
              {firstRecord} - {lastRecord} of {filteredSlots.length}
            </span>

            <button
              type="button"
              className="time-slot-page-btn"
              disabled={safePage <= 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              aria-label="Previous page"
            >
              ‹
            </button>

            <button
              type="button"
              className="time-slot-page-btn"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              aria-label="Next page"
            >
              ›
            </button>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default CreateTimeSlots;
