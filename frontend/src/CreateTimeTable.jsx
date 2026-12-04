



import React, { useEffect, useState } from "react";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./CreateTimeTable.css";
import PageTitle from "./components/PageTitle";
import { showSuccess, showError, showWarning } from "./utils/toast";

const API_URL = "http://localhost:5000/api";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function normalizeClassName(value) {
  return String(value || "")
    .trim()
    .replace(/^class\s+/i, "")
    .toLowerCase();
}

function formatTime(value) {
  if (!value) return "";

  const match = String(value).match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return value;

  const hours = Number(match[1]);
  const suffix = hours >= 12 ? "PM" : "AM";

  return `${hours % 12 || 12}:${match[2]} ${suffix}`;
}

function minutes(value) {
  const [hours, mins] = String(value || "00:00")
    .split(":")
    .map(Number);

  return hours * 60 + mins;
}

function isShortBreak(slot) {
  return (
    minutes(slot.startTime) === 11 * 60 + 15 &&
    minutes(slot.endTime) === 11 * 60 + 30
  );
}

function isLunchBreak(slot) {
  return (
    minutes(slot.startTime) === 12 * 60 + 30 &&
    minutes(slot.endTime) === 13 * 60 + 30
  );
}

function CreateTimeTable() {
  const [classes, setClasses] = useState([]);
  const [slots, setSlots] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [entries, setEntries] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
 
  const [timetableExists, setTimetableExists] = useState(false);

  // Load classes and time slots when the page opens.
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        

        const [classResponse, slotResponse] = await Promise.all([
          api.get(`${API_URL}/classes`),
          api.get(`${API_URL}/time-slots`),
        ]);

        const classData = Array.isArray(classResponse.data)
          ? classResponse.data
          : classResponse.data?.data || [];

        const slotData = Array.isArray(slotResponse.data)
          ? slotResponse.data
          : slotResponse.data?.data || [];

        setClasses(classData);

        setSlots(
          slotData.sort((a, b) => Number(a.period) - Number(b.period))
        );
      } catch (err) {
        console.error("Initial timetable load failed:", err);
        showError(
          "Unable to load classes or time slots. Check the backend and API routes."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const uniqueClasses = [
    ...new Map(
      classes.map((item) => [
        normalizeClassName(item.className),
        item.className,
      ])
    ).entries(),
  ];

  const availableSections = [
    ...new Set(
      classes
        .filter(
          (item) =>
            normalizeClassName(item.className) ===
            normalizeClassName(selectedClass)
        )
        .map((item) => String(item.section || "").trim())
        .filter(Boolean)
    ),
  ];

  // Load subjects assigned to the chosen class and section.
  // Also load the saved timetable for editing.
  useEffect(() => {
    if (!selectedClass || !selectedSection) {
      setSubjects([]);
      setEntries({});
      setTimetableExists(false);
      return;
    }

    let cancelled = false;

    const fetchClassTimetable = async () => {
      try {
        

        const params = {
          className: selectedClass,
          section: selectedSection,
        };

        const [subjectResponse, timetableResponse] = await Promise.all([
          api.get(`${API_URL}/time-tables/subjects`, { params }),
          api.get(`${API_URL}/time-tables`, { params }),
        ]);

        if (cancelled) return;

        const subjectData = subjectResponse.data?.data || [];
        const timetable = timetableResponse.data?.data;

        setSubjects(subjectData);

        const loadedEntries = {};

        if (timetable && Array.isArray(timetable.entries)) {
          timetable.entries.forEach((entry) => {
            const slotId =
              typeof entry.timeSlot === "object"
                ? entry.timeSlot?._id
                : entry.timeSlot;

            const subjectId =
              typeof entry.subject === "object"
                ? entry.subject?._id
                : entry.subject;

            if (slotId && subjectId) {
              loadedEntries[`${entry.day}-${slotId}`] = subjectId;
            }
          });

          setTimetableExists(true);
        } else {
          setTimetableExists(false);
        }

        setEntries(loadedEntries);
      } catch (err) {
        if (cancelled) return;

        console.error("Class timetable load failed:", err);
        setSubjects([]);
        setEntries({});
        setTimetableExists(false);

        // A missing timetable is normal for a new class.
        if (err.response?.status === 404) {
          showWarning("No timetable found yet. Create one below.");
        } else {
          showError(
            "Unable to load assigned subjects or timetable. Check your backend routes."
          );
        }
      }
    };

    fetchClassTimetable();

    return () => {
      cancelled = true;
    };
  }, [selectedClass, selectedSection]);

  const handleClassChange = (event) => {
    setSelectedClass(event.target.value);
    setSelectedSection("");
    setSubjects([]);
    setEntries({});
    showError("");
    showSuccess("");
    setTimetableExists(false);
  };

  const handleSectionChange = (event) => {
    setSelectedSection(event.target.value);
    setEntries({});
    showError("");
    showSuccess("");
    setTimetableExists(false);
  };

  const handleSubjectChange = (day, slotId, subjectId) => {
    setEntries((previous) => ({
      ...previous,
      [`${day}-${slotId}`]: subjectId,
    }));

  
  };

  const handleReset = () => {
    setEntries({});

  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedClass || !selectedSection) {
      showWarning("Please select a class and section.");
      return;
    }

    if (!slots.length) {
      showError("No time slots found. Create time slots first.");
      return;
    }

    if (!subjects.length) {
      showError(
        "No subjects are assigned to this class and section. Assign subjects first."
      );
      return;
    }

    const timetableEntries = [];

    DAYS.forEach((day) => {
      slots.forEach((slot) => {
        // Fixed break periods must not be saved as subject entries.
        if (isShortBreak(slot) || isLunchBreak(slot)) return;

        const subjectId = entries[`${day}-${slot._id}`];

        if (subjectId) {
          timetableEntries.push({
            day,
            timeSlot: slot._id,
            subject: subjectId,
          });
        }
      });
    });

    if (!timetableEntries.length) {
      showError("Please select at least one subject.");
      return;
    }

    try {
      setSaving(true);
      showError("");
      showSuccess("");

      const response = await api.post(`${API_URL}/time-tables`, {
        className: selectedClass,
        section: selectedSection,
        entries: timetableEntries,
      });

      setTimetableExists(true);
      showSuccess(
        response.data?.message || "Timetable saved successfully."
      );
    } catch (err) {
      console.error("Timetable save failed:", err);

      showError(
        err.response?.data?.message ||
          "Unable to save timetable. Check the backend and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Render a single vertically merged cell for each fixed break.
  const renderSlotCell = (day, slot) => {
    const shortBreak = isShortBreak(slot);
    const lunchBreak = isLunchBreak(slot);

    if (shortBreak || lunchBreak) {
      if (day !== "Monday") return null;

      return (
        <td
          key={slot._id}
          rowSpan={6}
          className={
            shortBreak
              ? "fixed-break-cell"
              : "fixed-break-cell fixed-lunch-cell"
          }
        >
          <span className="break-label">
            {shortBreak ? "BREAK" : "LUNCH BREAK"}
          </span>
        </td>
      );
    }

    return (
      <td key={slot._id}>
        <select
          className="subject-select"
          value={entries[`${day}-${slot._id}`] || ""}
          onChange={(event) =>
            handleSubjectChange(day, slot._id, event.target.value)
          }
          disabled={!selectedClass || !selectedSection || !subjects.length}
          aria-label={`${day}, period ${slot.period}`}
        >
          <option value="">Select</option>

          {subjects.map((subject) => (
            <option key={subject._id} value={subject._id}>
              {subject.subjectName}
            </option>
          ))}
        </select>
      </td>
    );
  };

  return (
    <Layout>
      <div className="create-timetable-page">
        {/* <div className="timetable-page-heading">
          <h2>Create Time Table</h2>
        </div> */}
        <PageTitle
  section="Time Table"
  title="Create Time Table"
/>

       

        

        {loading ? (
          <p className="timetable-message">
            Loading classes and time slots...
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="timetable-filters">
              <div className="filter-field">
                <label htmlFor="className">Class</label>

                <select
                  id="className"
                  value={selectedClass}
                  onChange={handleClassChange}
                  required
                >
                  <option value="">Select</option>

                  {uniqueClasses.map(([key, className]) => (
                    <option key={key} value={className}>
                      {className}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="section">Section</label>

                <select
                  id="section"
                  value={selectedSection}
                  onChange={handleSectionChange}
                  disabled={!selectedClass}
                  required
                >
                  <option value="">Select</option>

                  {availableSections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="timetable-add-button"
                type="button"
                onClick={() => {
                  if (!selectedClass || !selectedSection) {
                    showError("Please select a class and section first.");
                    return;
                  }

                  showError("");
                  showSuccess("You can now create or edit this timetable.");
                }}
              >
                Add
              </button>
            </div>

            {selectedClass && selectedSection && !subjects.length && (
              <p className="timetable-message">
                No subjects are assigned to this class and section.
                Assign subjects first.
              </p>
            )}

            <div className="timetable-table-wrapper">
              <table className="timetable-table">
                <thead>
                  <tr>
                    <th className="day-heading">Days</th>

                    {slots.map((slot) => (
                      <th key={slot._id}>
                        {formatTime(slot.startTime)} -{" "}
                        {formatTime(slot.endTime)}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {DAYS.map((day) => (
                    <tr key={day}>
                      <td className="day-name">{day}</td>

                      {slots.map((slot) => renderSlotCell(day, slot))}
                    </tr>
                  ))}

                  <tr className="holiday-row">
                    <td className="day-name">Sunday</td>
                    <td colSpan={slots.length}>
                      <span className="holiday-label">
                        H O L I D A Y
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="timetable-actions">
              <button
                type="submit"
                className="timetable-submit-button"
                disabled={saving || loading}
              >
                {saving
                  ? "Saving..."
                  : timetableExists
                  ? "Update Time Table"
                  : "Submit"}
              </button>

              <button
                type="button"
                className="timetable-reset-button"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}

export default CreateTimeTable;
