
import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import "./ViewTimeTable.css";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import { showError, showWarning } from "./utils/toast";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function normalizeTime(time) {
  if (!time) return "";

  const parts = String(time).trim().split(":");
  if (parts.length < 2) return String(time).trim();

  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
}

function formatTime(time) {
  if (!time) return "";

  const normalized = normalizeTime(time);
  const [hours, minutes] = normalized.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

function getBreakType(slot) {
  const start = normalizeTime(slot?.startTime);
  const end = normalizeTime(slot?.endTime);

  if (start === "11:15" && end === "11:30") return "break";
  if (start === "12:30" && end === "13:30") return "lunch";

  return "";
}

function normalizeClassName(value) {
  return String(value || "")
    .trim()
    .replace(/^class\s*/i, "")
    .toLowerCase();
}

export default function ViewTimeTable() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = String(storedUser?.role || "").toLowerCase();

  const isStudent = userRole === "student";
  const isTeacher = userRole === "teacher";

  const isAdminOrPrincipal =
    userRole === "admin" || userRole === "principal";

  const [classes, setClasses] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  const [studentDetails, setStudentDetails] = useState(null);

  const [timetable, setTimetable] = useState(null);
  const [searched, setSearched] = useState(false);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingTimetable, setLoadingTimetable] = useState(false);

  // Load time slots and class options for staff.
  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoadingOptions(true);

        const slotResponse = await api.get("/time-slots");

        const slotData = Array.isArray(slotResponse.data)
          ? slotResponse.data
          : slotResponse.data?.data || [];

        setTimeSlots(
          [...slotData].sort(
            (a, b) => Number(a.period) - Number(b.period)
          )
        );

        // Admin and Principal can select all classes.
        if (isAdminOrPrincipal) {
          const classResponse = await api.get("/classes");

          const classData = Array.isArray(classResponse.data)
            ? classResponse.data
            : classResponse.data?.data || [];

          setClasses(classData);
        }

        // Teachers can select only their assigned classes.
        if (isTeacher) {
          const response = await api.get(
            "/time-tables/my-teacher-classes"
          );

          setClasses(response.data?.data || []);
        }
      } catch (err) {
        console.error("Error loading timetable options:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load timetable options. Please check your backend."
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, [isAdminOrPrincipal, isTeacher]);

  // Automatically load the logged-in student's timetable.
  useEffect(() => {
    if (!isStudent) return;

    const loadMyTimetable = async () => {
      try {
        setLoadingTimetable(true);
        setSearched(false);

        const response = await api.get("/time-tables/my");

        setTimetable(response.data?.data || null);
        setSubjects(response.data?.subjects || []);
        setStudentDetails(response.data?.student || null);
        setSearched(true);
      } catch (err) {
        console.error("Error loading student timetable:", err);

        showError(
          err.response?.data?.message ||
            "Unable to load your timetable."
        );
      } finally {
        setLoadingTimetable(false);
      }
    };

    loadMyTimetable();
  }, [isStudent]);

  const classNames = [
    ...new Set(
      classes.map((item) => item.className).filter(Boolean)
    ),
  ].sort((a, b) =>
    normalizeClassName(a).localeCompare(
      normalizeClassName(b),
      undefined,
      { numeric: true }
    )
  );

  const sections = [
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
  ].sort();

  const handleClassChange = (value) => {
    setSelectedClass(value);
    setSelectedSection("");
    setTimetable(null);
    setSubjects([]);
    setSearched(false);
  };

  // Staff timetable search.
  const handleSearch = async (event) => {
    event.preventDefault();

    if (!selectedClass || !selectedSection) {
      showWarning("Please select both class and section.");
      return;
    }

    try {
      setLoadingTimetable(true);
      setSearched(false);
      setTimetable(null);
      setSubjects([]);

      const params = {
        className: selectedClass,
        section: selectedSection,
      };

      if (isTeacher) {
        // Teacher-specific endpoint checks the logged-in teacher's assignment.
        const response = await api.get(
          "/time-tables/my-teacher",
          { params }
        );

        setTimetable(response.data?.data ?? null);

        const subjectData = response.data?.subjects ?? [];
        setSubjects(Array.isArray(subjectData) ? subjectData : []);
      } else {
        // Existing Admin and Principal functionality.
        const [timetableResponse, subjectResponse] =
          await Promise.all([
            api.get("/time-tables", { params }),
            api.get("/time-tables/subjects", { params }),
          ]);

        setTimetable(timetableResponse.data?.data ?? null);

        const subjectData = subjectResponse.data?.data ?? [];
        setSubjects(Array.isArray(subjectData) ? subjectData : []);
      }

      setSearched(true);
    } catch (err) {
      console.error("Error fetching timetable:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load the timetable."
      );
    } finally {
      setLoadingTimetable(false);
    }
  };

  const getEntry = (day, slot) => {
    const entries = timetable?.entries || [];

    return entries.find((entry) => {
      const entrySlotId =
        typeof entry.timeSlot === "object"
          ? entry.timeSlot?._id
          : entry.timeSlot;

      return (
        entry.day === day &&
        String(entrySlotId) === String(slot._id)
      );
    });
  };

  const getSubjectName = (entry) => {
    if (!entry) return "—";

    const subjectId =
      typeof entry.subject === "object"
        ? entry.subject?._id
        : entry.subject;

    const subject = subjects.find(
      (item) => String(item._id) === String(subjectId)
    );

    return subject?.subjectName || "Subject not found";
  };

  const hasSavedEntries = (timetable?.entries || []).length > 0;

  return (
    <Layout>
      <div className="view-timetable-page">
        <PageTitle
          section="Time Table"
          title="View Time Table"
        />

        {/* Only Admin, Teacher and Principal can search by class. */}
        {!isStudent && (
          <form
            className="view-timetable-filter"
            onSubmit={handleSearch}
          >
            <div className="timetable-filter-field">
              <label htmlFor="timetableClass">Class</label>

              <select
                id="timetableClass"
                value={selectedClass}
                onChange={(event) =>
                  handleClassChange(event.target.value)
                }
                disabled={loadingOptions}
                required
              >
                <option value="">Select Class</option>

                {classNames.map((className) => (
                  <option key={className} value={className}>
                    {className}
                  </option>
                ))}
              </select>
            </div>

            <div className="timetable-filter-field">
              <label htmlFor="timetableSection">Section</label>

              <select
                id="timetableSection"
                value={selectedSection}
                onChange={(event) => {
                  setSelectedSection(event.target.value);
                  setTimetable(null);
                  setSubjects([]);
                  setSearched(false);
                }}
                disabled={!selectedClass || loadingOptions}
                required
              >
                <option value="">Select Section</option>

                {sections.map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="view-timetable-search-btn"
              disabled={loadingOptions || loadingTimetable}
            >
              {loadingTimetable ? "Searching..." : "Search"}
            </button>
          </form>
        )}

        {/* Student's class information */}
        {isStudent && studentDetails && (
          <div className="view-timetable-result-heading">
            <div>
              <h3>
                Class {studentDetails.currentClass} - Section{" "}
                {studentDetails.section}
              </h3>
              <p>Your weekly class schedule</p>
            </div>

            <span className="timetable-status">
              Student Timetable
            </span>
          </div>
        )}

        {loadingOptions && (
          <div className="timetable-info-message">
            Loading timetable options...
          </div>
        )}

        {loadingTimetable && (
          <div className="timetable-info-message">
            Loading timetable...
          </div>
        )}

        {searched && !loadingTimetable && !hasSavedEntries && (
          <div className="timetable-empty-message">
            <h3>No timetable found</h3>

            {isStudent ? (
              <p>
                No timetable has been saved for your class and section yet.
                Please contact your school administrator.
              </p>
            ) : (
              <p>
                No saved timetable was found for Class {selectedClass},
                Section {selectedSection}. Create and save the timetable
                first, then search again.
              </p>
            )}
          </div>
        )}

        {searched && !loadingTimetable && hasSavedEntries && (
          <div className="view-timetable-result">
            {!isStudent && (
              <div className="view-timetable-result-heading">
                <div>
                  <h3>
                    Class {selectedClass} - Section {selectedSection}
                  </h3>
                  <p>Weekly class schedule</p>
                </div>

                <span className="timetable-status">
                  Saved Timetable
                </span>
              </div>
            )}

            {timeSlots.length === 0 ? (
              <div className="timetable-error-message">
                No time slots are configured. Please add time slots first.
              </div>
            ) : (
              <div className="view-timetable-table-wrapper">
                <table className="view-timetable-table">
                  <thead>
                    <tr>
                      <th className="timetable-day-heading">Day</th>

                      {timeSlots.map((slot) => {
                        const breakType = getBreakType(slot);

                        return (
                          <th
                            key={slot._id}
                            className={
                              breakType
                                ? "timetable-break-heading"
                                : ""
                            }
                          >
                            <span className="timetable-period">
                              {breakType
                                ? breakType === "break"
                                  ? "BREAK"
                                  : "LUNCH BREAK"
                                : `Period ${slot.period}`}
                            </span>

                            <span className="timetable-time">
                              {formatTime(slot.startTime)}
                              {" - "}
                              {formatTime(slot.endTime)}
                            </span>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody>
                    {DAYS.map((day, dayIndex) => (
                      <tr key={day}>
                        <th className="timetable-day-cell">
                          {day}
                        </th>

                        {timeSlots.map((slot) => {
                          const breakType = getBreakType(slot);

                          if (breakType && dayIndex > 0) {
                            return null;
                          }

                          if (breakType === "break") {
                            return (
                              <td
                                key={slot._id}
                                rowSpan={DAYS.length}
                                className="timetable-break-cell"
                              >
                                <span>BREAK</span>
                                <small>11:15 AM - 11:30 AM</small>
                              </td>
                            );
                          }

                          if (breakType === "lunch") {
                            return (
                              <td
                                key={slot._id}
                                rowSpan={DAYS.length}
                                className="timetable-lunch-cell"
                              >
                                <span>LUNCH</span>
                                <span>BREAK</span>
                                <small>12:30 PM - 1:30 PM</small>
                              </td>
                            );
                          }

                          const entry = getEntry(day, slot);

                          return (
                            <td
                              key={slot._id}
                              className="timetable-subject-cell"
                            >
                              <span className="timetable-subject-name">
                                {getSubjectName(entry)}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}

                    <tr className="timetable-sunday-row">
                      <th className="timetable-day-cell">Sunday</th>

                      <td
                        colSpan={timeSlots.length}
                        className="timetable-holiday-cell"
                      >
                        SUNDAY - HOLIDAY
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <p className="timetable-footer-note">
              Note: Subject names are displayed from the subjects assigned
              to this class and section.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
