import { useEffect, useState } from "react";
import api from "../api";
import { io } from "socket.io-client";

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [title, setTitle] = useState("");
  const [noteReminderText, setNoteReminderText] = useState({});
  const [noteReminderAt, setNoteReminderAt] = useState({});
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadNotes = async () => {
    try {
      const res = await api.get("/notes");
      setNotes(res.data);
    } catch (err) {
      console.error(err);
      showToast("Error loading notes");
    }
  };

  const loadReminders = async () => {
    try {
      const res = await api.get("/reminder");
      setReminders(res.data);
    } catch (err) {
      console.error(err);
      showToast("Error loading reminders");
    }
  };

  useEffect(() => {
    loadNotes();
    loadReminders();

    const socket = io("/", { transports: ["websocket"] });
    socket.on("reminderDue", (reminder) => {
      showToast(` Reminder: ${reminder.message}`);
      loadReminders();
    });

    return () => socket.disconnect();
  }, []);

  const addNote = async () => {
    if (!title) return showToast("Enter note title");
    try {
      await api.post("/notes", { title });
      setTitle("");
      loadNotes();
      showToast("Note added!");
    } catch (err) {
      console.error(err);
      showToast("Error adding note");
    }
  };

  const addReminderForNote = async (noteId) => {
    const message = noteReminderText[noteId];
    const remindAt = noteReminderAt[noteId];
    if (!message || !remindAt) return showToast("Enter message & date/time");

    try {
      await api.post("/reminder", {
        message,
        remindAt: new Date(remindAt).toISOString(),
        noteId,
      });
      setNoteReminderText((prev) => ({ ...prev, [noteId]: "" }));
      setNoteReminderAt((prev) => ({ ...prev, [noteId]: "" }));
      loadReminders();
      showToast("Reminder added to note!");
    } catch (err) {
      console.error(err);
      showToast("Error adding reminder");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 sm:p-12">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fade-in">
          {toast}
        </div>
      )}

      {/* Header */}
      <h1 className="text-4xl font-bold mb-12 text-gray-800 text-center">Dashboard</h1>

      {/* Add Note */}
      <div className="flex flex-col sm:flex-row gap-6 mb-12 max-w-4xl mx-auto">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New note title"
          className="flex-1 p-4 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm text-base"
        />
        <button
          onClick={addNote}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-2xl shadow-md transition-all text-base"
        >
          Add Note
        </button>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
        {notes.length === 0 ? (
          <p className="text-gray-500 flex items-center gap-2 col-span-full justify-center text-lg">
            <span className="text-green-400 text-2xl"></span> No notes yet.
          </p>
        ) : (
          notes.map((note) => (
            <div
              key={note._id}
              className="bg-white p-8 rounded-3xl shadow-md hover:shadow-xl transition transform hover:scale-105 flex flex-col"
            >
              {/* Note Title */}
              <h3 className="text-xl font-semibold text-gray-800 mb-4 truncate">{note.title}</h3>

              {/* Reminders (dynamic height) */}
              <div className="mt-3 space-y-3">
                {reminders
                  .filter((r) => r.noteId === note._id)
                  .map((r) => (
                    <div
                      key={r._id}
                      className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg"
                    >
                      <p className="text-gray-800 font-medium truncate">{r.message}</p>
                      <p className="text-gray-500 text-sm">
                        {new Date(r.remindAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
              </div>

              {/* Add Reminder (stacked vertically) */}
              <div className="mt-5 flex flex-col gap-3">
                <input
                  value={noteReminderText[note._id] || ""}
                  onChange={(e) =>
                    setNoteReminderText((prev) => ({ ...prev, [note._id]: e.target.value }))
                  }
                  placeholder="Reminder message"
                  className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-sm text-base w-full"
                />
                <input
                  type="datetime-local"
                  value={noteReminderAt[note._id] || ""}
                  onChange={(e) =>
                    setNoteReminderAt((prev) => ({ ...prev, [note._id]: e.target.value }))
                  }
                  className="border p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-sm text-base w-full"
                />

                <div className="flex justify-center">
                  <button
                    onClick={() => addReminderForNote(note._id)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-xl transition shadow-md text-base w-full sm:w-auto"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
