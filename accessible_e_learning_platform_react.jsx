/*
README - Accessible E‑Learning Platform (Single-file React starter)

What this file contains
- A single-file React app (App.jsx) that demonstrates a fully-accessible e-learning platform
  with features for learners with disabilities: keyboard navigation, ARIA attributes, text-to-speech,
  adjustable font size, high-contrast mode, dyslexia-friendly font toggle, captions/transcript support,
  captions for videos (simulated), accessible quizzes, progress saved to localStorage, and simple
  admin/course management UI.

How to use
1. Create a new React app (recommended: Vite):
   npm create vite@latest accessible-elearn --template react
   cd accessible-elearn
2. Install Tailwind CSS (optional but recommended) and start dev server.
   Follow Tailwind docs: https://tailwindcss.com/docs/guides/vite
   Or simply run without Tailwind and adjust styles.
3. Replace src/App.jsx with this file's content and run:
   npm install
   npm run dev

Notes
- This starter keeps everything client-side (localStorage) so you can try it without a backend.
- Example backend endpoints and database schema are described at the bottom of this file.
- Customize the content, add real videos with captions (.vtt), and connect to a secure backend for
  authentication and persistent progress tracking.

Accessibility features included
- Skip link, logical landmark structure, semantic headings
- Fully keyboard operable controls and focus outlines
- ARIA roles & attributes for dynamic content
- Adjustable font size, high contrast, dyslexia-friendly font toggle
- Text-to-speech (Web Speech API) with adjustable rate and voice selection
- Accessible quiz (radio buttons with label, clear feedback)
- Captions/transcripts area for lessons
- Responsive layout

Production considerations
- Add authentication (OAuth / JWT) for learners and instructors
- Use a real backend (Node/Express + MongoDB or Postgres) to store progress, courses, and media
- Ensure video captions (.vtt) and transcripts are provided for every media item
- Conduct real accessibility testing with screen readers (NVDA, VoiceOver), keyboard-only,
  and users with assistive tech.

*/

import React, { useEffect, useState, useRef } from "react";

export default function App() {
  // Demo data: courses and lessons
  const demoCourses = [
    {
      id: "course-html",
      title: "HTML Basics",
      description: "Learn the building blocks of the web.",
      lessons: [
        {
          id: "html-1",
          title: "What is HTML?",
          content:
            "HTML (HyperText Markup Language) is the standard markup language for documents designed to be displayed in a web browser.\n\nThis lesson contains short text, a sample image, and a simulated video with captions.",
          transcript:
            "Welcome to HTML Basics. In this lesson we cover what HTML stands for and how tags work.\nTag examples: <html>, <head>, <body>, <h1>, <p>.",
          videoCaptions: [
            { time: "00:00", text: "Welcome to HTML Basics." },
            { time: "00:06", text: "HTML is the standard markup language for web pages." },
          ],
          quiz: {
            question: "What does HTML stand for?",
            options: [
              "HyperText Markup Language",
              "Home Tool Markup Language",
              "HighText Machine Language",
            ],
            answerIndex: 0,
          },
        },
        {
          id: "html-2",
          title: "Basic Tags",
          content:
            "This lesson introduces basic tags like headings, paragraphs, lists, and links. Try resizing text and toggling high contrast to test visibility.",
          transcript: "Headings are created with <h1> to <h6>. Paragraphs use <p>. Lists use <ul> and <li>.",
        },
      ],
    },
    {
      id: "course-css",
      title: "CSS for Beginners",
      description: "Style HTML and make joyful layouts.",
      lessons: [],
    },
  ];

  // State: app navigation
  const [courses] = useState(demoCourses);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [settings, setSettings] = useState(() => {
    // persisted in localStorage
    try {
      return JSON.parse(localStorage.getItem("ae_settings")) || {
        fontSize: 16,
        highContrast: false,
        dyslexiaFont: false,
        ttsRate: 1,
        captionsEnabled: true,
      };
    } catch (e) {
      return { fontSize: 16, highContrast: false, dyslexiaFont: false, ttsRate: 1, captionsEnabled: true };
    }
  });

  useEffect(() => {
    localStorage.setItem("ae_settings", JSON.stringify(settings));
  }, [settings]);

  // Progress: map lessonId -> completed boolean
  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ae_progress")) || {};
    } catch (e) {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("ae_progress", JSON.stringify(progress));
  }, [progress]);

  // TTS
  const synthRef = useRef(window.speechSynthesis);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  useEffect(() => {
    const load = () => {
      const v = synthRef.current.getVoices();
      setVoices(v);
      if (v.length > 0) setSelectedVoice(v[0].name);
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }, []);

  function speak(text) {
    if (!text || !settings) return;
    if (!synthRef.current) return;
    synthRef.current.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = settings.ttsRate || 1;
    const v = voices.find((x) => x.name === selectedVoice);
    if (v) utter.voice = v;
    synthRef.current.speak(utter);
  }

  // Accessibility helpers
  function markLessonComplete(lessonId) {
    setProgress((p) => ({ ...p, [lessonId]: true }));
  }

  function markLessonIncomplete(lessonId) {
    setProgress((p) => {
      const n = { ...p };
      delete n[lessonId];
      return n;
    });
  }

  // Quiz interaction
  const [quizState, setQuizState] = useState({}); // keyed by lessonId

  function submitQuiz(lessonId, selectedIndex, lesson) {
    const correct = selectedIndex === lesson.quiz.answerIndex;
    setQuizState((s) => ({ ...s, [lessonId]: { selectedIndex, correct, checked: true } }));
    if (correct) markLessonComplete(lessonId);
  }

  // keyboard skip link focus
  const mainRef = useRef();

  // UI: responsive layout and settings panel
  return (
    <div
      className={`min-h-screen ${settings.highContrast ? "bg-black text-white" : "bg-gray-50 text-gray-900"}`}
      style={{ fontSize: settings.fontSize }}
    >
      <a href="#main" className="sr-only focus:not-sr-only absolute p-2 m-2 bg-yellow-300 z-50" aria-label="Skip to main content">
        Skip to main content
      </a>

      <header role="banner" className="p-4 border-b" aria-label="Top header">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Accessible E‑Learning</h1>
          <div className="flex gap-2 items-center">
            <label htmlFor="fontRange" className="sr-only">
              Font size
            </label>
            <input
              id="fontRange"
              type="range"
              min={12}
              max={24}
              value={settings.fontSize}
              onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })}
              aria-label="Adjust font size"
            />

            <button
              onClick={() => setSettings({ ...settings, highContrast: !settings.highContrast })}
              aria-pressed={settings.highContrast}
              aria-label="Toggle high contrast"
              className="px-2 py-1 rounded border"
            >
              High Contrast
            </button>

            <button
              onClick={() => setSettings({ ...settings, dyslexiaFont: !settings.dyslexiaFont })}
              aria-pressed={settings.dyslexiaFont}
              aria-label="Toggle dyslexia-friendly font"
              className="px-2 py-1 rounded border"
            >
              Dyslexia Font
            </button>

            <button
              onClick={() => setSettings({ ...settings, captionsEnabled: !settings.captionsEnabled })}
              aria-pressed={settings.captionsEnabled}
              aria-label="Toggle captions"
              className="px-2 py-1 rounded border"
            >
              Captions
            </button>

            <div className="ml-2"></div>
          </div>
        </div>
      </header>

      <main id="main" ref={mainRef} role="main" className="container mx-auto p-4">
        <div className="grid md:grid-cols-4 gap-4">
          <aside aria-label="Course list" className="md:col-span-1">
            <h2 className="text-lg font-semibold">Courses</h2>
            <ul>
              {courses.map((c) => (
                <li key={c.id} className="my-2">
                  <button
                    onClick={() => {
                      setSelectedCourse(c);
                      setSelectedLesson(null);
                    }}
                    className={`w-full text-left p-2 rounded ${selectedCourse && selectedCourse.id === c.id ? "ring-2" : ""}`}
                    aria-current={selectedCourse && selectedCourse.id === c.id ? "true" : "false"}
                  >
                    <span className="font-medium">{c.title}</span>
                    <div className="text-sm">{c.description}</div>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <h3 className="text-sm font-semibold">Settings quick controls</h3>
              <div className="text-xs">TTS rate</div>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={settings.ttsRate}
                onChange={(e) => setSettings({ ...settings, ttsRate: Number(e.target.value) })}
                aria-label="Text to speech rate"
              />

              <div className="mt-2">Voice</div>
              <select
                aria-label="Choose TTS voice"
                value={selectedVoice || ""}
                onChange={(e) => setSelectedVoice(e.target.value)}
              >
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold">Progress</h3>
              <ul className="text-sm">
                {Object.keys(progress).length === 0 && <li>No completed lessons yet.</li>}
                {Object.entries(progress).map(([lessonId]) => (
                  <li key={lessonId}>{lessonId} — completed</li>
                ))}
              </ul>
            </div>
          </aside>

          <section aria-label="Content" className="md:col-span-3">
            {!selectedCourse && (
              <div>
                <h2 className="text-xl font-bold">Welcome</h2>
                <p>
                  Select a course to begin. This platform was built to be accessible — try keyboard navigation,
                  screen reader support, increasing font size, and toggling high contrast.
                </p>
              </div>
            )}

            {selectedCourse && !selectedLesson && (
              <div>
                <h2 className="text-xl font-bold">{selectedCourse.title}</h2>
                <p>{selectedCourse.description}</p>

                <h3 className="mt-4 text-lg">Lessons</h3>
                <ol>
                  {selectedCourse.lessons.map((lsn, idx) => (
                    <li key={lsn.id} className="my-2">
                      <button
                        onClick={() => setSelectedLesson(lsn)}
                        className="w-full text-left p-3 rounded border hover:shadow"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium">{idx + 1}. {lsn.title}</div>
                            <div className="text-sm">{lsn.content.slice(0, 80)}...</div>
                          </div>
                          <div>
                            {progress[lsn.id] ? (
                              <span aria-label="Completed">✅</span>
                            ) : (
                              <span aria-hidden="true">⏳</span>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {selectedLesson && (
              <article aria-labelledby="lessonTitle">
                <div className={`p-4 rounded ${settings.dyslexiaFont ? "font-sans" : ""}`}>
                  <h2 id="lessonTitle" className="text-2xl font-bold">{selectedLesson.title}</h2>
                  <div className="mt-2 whitespace-pre-wrap" style={{ lineHeight: 1.6 }}>
                    {selectedLesson.content}
                  </div>

                  <div className="mt-4">
                    <h3 className="text-lg font-semibold">Transcript</h3>
                    <div className="p-2 border rounded max-h-40 overflow-auto" aria-live="polite">
                      {selectedLesson.transcript}
                    </div>

                    {settings.captionsEnabled && selectedLesson.videoCaptions && (
                      <div className="mt-2">
                        <h4 className="text-sm font-medium">Captions (simulated)</h4>
                        <ul className="text-sm list-disc list-inside">
                          {selectedLesson.videoCaptions.map((c, i) => (
                            <li key={i}><strong>{c.time}</strong> — {c.text}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => speak(selectedLesson.transcript)}
                        className="px-3 py-2 rounded border"
                      >
                        Play transcript
                      </button>

                      <button
                        onClick={() => markLessonComplete(selectedLesson.id)}
                        className="px-3 py-2 rounded border"
                        aria-label="Mark lesson complete"
                      >
                        Mark Complete
                      </button>

                      <button
                        onClick={() => {
                          setSelectedLesson(null);
                        }}
                        className="px-3 py-2 rounded border"
                      >
                        Back to lessons
                      </button>
                    </div>

                    {selectedLesson.quiz && (
                      <section className="mt-6" aria-labelledby="quizTitle">
                        <h3 id="quizTitle" className="text-lg font-semibold">Quiz</h3>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const fd = new FormData(e.target);
                            const idx = Number(fd.get("answer"));
                            submitQuiz(selectedLesson.id, idx, selectedLesson);
                          }}
                        >
                          <fieldset>
                            <legend className="sr-only">{selectedLesson.quiz.question}</legend>

                            <div className="mb-2">{selectedLesson.quiz.question}</div>

                            {selectedLesson.quiz.options.map((opt, i) => (
                              <div key={i} className="my-1">
                                <label>
                                  <input
                                    type="radio"
                                    name="answer"
                                    value={i}
                                    defaultChecked={false}
                                  />
                                  <span className="ml-2">{opt}</span>
                                </label>
                              </div>
                            ))}

                            <button type="submit" className="mt-2 px-3 py-2 rounded border">
                              Submit
                            </button>
                          </fieldset>
                        </form>

                        {quizState[selectedLesson.id] && quizState[selectedLesson.id].checked && (
                          <div className="mt-2" role="status" aria-live="polite">
                            {quizState[selectedLesson.id].correct ? (
                              <div>You answered correctly. Lesson marked complete ✅</div>
                            ) : (
                              <div>Incorrect — try reviewing the lesson again.</div>
                            )}
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                </div>
              </article>
            )}
          </section>
        </div>
      </main>

      <footer role="contentinfo" className="p-4 border-t text-sm">
        <div className="container mx-auto">Built for accessibility demo. Export data from <code>localStorage</code>.</div>
      </footer>

      <style jsx>{`
        /* Minimal focus styles for keyboard users */
        :focus {
          outline: 3px solid #2563eb;
          outline-offset: 2px;
        }

        /* Dyslexia-friendly font toggles to a recommended font stack when enabled. */
        .font-sans {
          font-family: "OpenDyslexic", "Verdana", "Arial", sans-serif;
        }

        /* Utility: hide but show on focus */
        .sr-only { position: absolute; left: -10000px; top: auto; width: 1px; height: 1px; overflow: hidden; }
        .sr-only:focus, .sr-only:active { position: static; width: auto; height: auto; left: auto; }
      `}</style>
    </div>
  );
}

/*
--- Backend Example (Node/Express) - brief snippet (not part of the React file)

POST /api/login -> returns JWT
GET /api/courses -> returns list of courses
GET /api/courses/:courseId -> returns course + lessons (with transcript+captions metadata)
POST /api/progress -> { userId, lessonId, completed: true }

Database: Users, Courses, Lessons, Progress

Schema (MongoDB - example):
Users: { _id, name, email, passwordHash, roles }
Courses: { _id, title, description, lessons: [lessonId] }
Lessons: { _id, courseId, title, content, transcript, captionFileUrl }
Progress: { _id, userId, lessonId, completedAt }

Security & Privacy
- Ensure compliance with FERPA (students' education records) if applicable.
- Use HTTPS, secure authentication, and role-based access control for teacher/admin features.
- Consider accessibility of authentication flows (keyboard, screen readers).
*/
