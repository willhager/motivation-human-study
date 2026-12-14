import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Availability.css";

function getNextBusinessWeek(from = new Date()) {
    const start = new Date(from);
    start.setHours(0, 0, 0, 0);

    const daysUntilMonday = ((8 - start.getDay()) % 7) || 7;
    start.setDate(start.getDate() + daysUntilMonday);

    return Array.from({ length: 5 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
    });
}

function Availability({studyState}) {
    const state = useLocation();
    const insertedId = state.state.insertedID;
    const navigate = useNavigate()
    const [buttonText, setButtonText] = useState("Submit");
    const [errorMessage, setErrorMessage] = useState(null);

    const pad = (n) => String(n).padStart(2, "0");

    const toTime = (slot) => {
    const minutes = (slot * 30) % (24 * 60); // wraps 24:00 to 00:00
    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
    };

    const intervals = [];
    for (let i = 12; i < 44; i++) {
        intervals.push([toTime(i), toTime(i + 1), false]);
    }
    const [days] = useState(() => getNextBusinessWeek());

    const [available, setAvailable] = useState([structuredClone(intervals), structuredClone(intervals), structuredClone(intervals), structuredClone(intervals), structuredClone(intervals)]);

    const dragMode = useRef(null);

    useEffect(() => {
        const stopDrag = () => { dragMode.current = null; };
        window.addEventListener("mouseup", stopDrag);
        return () => window.removeEventListener("mouseup", stopDrag);
    }, []);


    const setSlot = (dayIndex, slotIndex, value) => {
        setAvailable((prev) =>
            prev.map((day, d) =>
                d !== dayIndex
                    ? day
                    : day.map((slot, s) =>
                        s !== slotIndex || slot[2] === value
                            ? slot
                            : [slot[0], slot[1], value]
                    )
            )
        );
    };

    const handleMouseDown = (e, dayIndex, slotIndex) => {
        e.preventDefault(); // prevents text selection / native drag
        const newValue = !available[dayIndex][slotIndex][2];
        dragMode.current = newValue;
        setSlot(dayIndex, slotIndex, newValue);
    };

    const handleMouseEnter = (dayIndex, slotIndex) => {
        if (dragMode.current !== null) {
            setSlot(dayIndex, slotIndex, dragMode.current);
        }
    };

    const toggleSlot = (dayIndex, slotIndex) => {
        setAvailable((prev) =>
            prev.map((day, d) =>
                d !== dayIndex
                    ? day
                    : day.map((slot, s) =>
                        s !== slotIndex ? slot : [slot[0], slot[1], !slot[2]]
                    )
            )
        );
    };

    const daysOfTheWeek = ["Sun", "Mon", "Tues", "Wed", "Thurs", "Fri", "Sat"]

    const EST_FORMATTER = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    });

    function toEastern(date) {
    const parts = EST_FORMATTER.formatToParts(date);
    const hh = parts.find((p) => p.type === "hour").value;
    const mm = parts.find((p) => p.type === "minute").value;
    return `${hh}:${mm}`;
    }

    function localTimeToDate(timeStr, baseDate) {
    const [h, m] = timeStr.split(":").map(Number);
    const d = new Date(baseDate);
    d.setHours(h, m, 0, 0);
    return d;
    }

    function convertAndMergeIntervals(intervals) {
    const result = [];
    const today = new Date();

    for (const [startStr, endStr, selected] of intervals) {
        const startDate = localTimeToDate(startStr, today);
        let endDate = localTimeToDate(endStr, today);

        if (endDate <= startDate) {
        endDate.setDate(endDate.getDate() + 1);
        }

        if (!selected) continue;

        const start = toEastern(startDate);
        const end = toEastern(endDate);

        const last = result[result.length - 1];
        if (last && last[1] === start) {
        last[1] = end;
        } else {
        result.push([start, end]);
        }
    }

    return result;
    }

    const on_button_click = async () => {
        let monday = convertAndMergeIntervals(available[0]);
        let tuesday = convertAndMergeIntervals(available[1]);
        let wednesday = convertAndMergeIntervals(available[2]);
        let thursday = convertAndMergeIntervals(available[3]);
        let friday = convertAndMergeIntervals(available[4]);

        // date submitted
        let today = new Date();
        let dd = String(today.getDate()).padStart(2, '0');
        let mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
        let yyyy = today.getFullYear();
        let submission_date = mm + "-" + dd + "-" + yyyy

        // date of "monday"
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const daysUntilMonday = ((8 - start.getDay()) % 7) || 7;
        start.setDate(start.getDate() + daysUntilMonday);
        const monday_shown = new Date(start);

        setButtonText("Loading");
        try {
            console.log("insertedId (client):", insertedId);
            const res = await fetch(`/.netlify/functions/demographics?id=${insertedId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    availability: {
                        monday,
                        tuesday,
                        wednesday,
                        thursday,
                        friday,
                        submission_date,
                        monday_shown
                    }
                }),
            });

            if (!res.ok) {
                throw new Error(`Server responded with ${res.status}`);
            }
            navigate("/completedRegistration");
            return insertedId;
        } catch (err) {
            console.error(err);
            setErrorMessage("Something went wrong saving your information. Please try again.");
            setButtonText("Continue");
            return false;
        } finally {
            setButtonText("Continue");
        }

    }
    
    return (
        <div className="page">
            <div className="box">
                <div className="box-internal">
                    <h1>Select Availability</h1>

                    <p>Now, please select your availability over the next week (Mon-Fri) for the study. To mark a time slot as available, simply click the time under the day you wish to mark, and it will turn green. To unmark, click again. Click and drag is also supported to select many blocks at once.</p>
                    <p>Please select all times as if they are in your current time zone. Once you have marked all the times you are available, click "Submit" at the bottom of the page.</p>
                    ,<h4>Please notice the dates for availability. A researcher will reach out to you regarding coordination for the future study. If you do not meet inclusion criteria, or no other individuals are available at your times, you will not be recruited. You will be compensated for your time submitting this form.</h4>
                    <div className="days-row">
                        {days.map((item, dayIndex) => (
                            <div className="day-column" key={dayIndex}>
                                <h3>{daysOfTheWeek[item.getDay()]}, {item.getMonth() + 1}/{item.getDate()}</h3>
                                {available[dayIndex].map((avail, slotIndex) => (
                                    <div
                                        key={slotIndex}
                                        className={`day-interval ${avail[2] ? "marked" : ""}`}
                                        onMouseDown={(e) => handleMouseDown(e, dayIndex, slotIndex)}
                                        onMouseEnter={() => handleMouseEnter(dayIndex, slotIndex)}
                                    >
                                        <p>{avail[0]}</p>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>

                    <button className="next-button" onClick={() => on_button_click()} disabled={buttonText === "Loading..."}>{buttonText}</button>

                    <h3 className="error">{errorMessage}</h3>
                </div>
            </div>
        </div>
    )
}

export default Availability;