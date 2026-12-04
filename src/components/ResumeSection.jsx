import { useEffect, useState, useRef } from "react";
import { Download, FileText, Upload, Trash2 } from "lucide-react";
import { profile as defaultProfile } from "../data/portfolio";
function database() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("mansoor-local-resume", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function fileOp(action, file) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        "files",
        action === "read" ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("files");
      const request =
        action === "read"
          ? store.get("resume")
          : action === "save"
            ? store.put(file, "resume")
            : store.delete("resume");
      let result;
      request.onsuccess = () => {
        result = request.result;
      };
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export default function ResumeSection({ profile = defaultProfile }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const input = useRef();
  useEffect(() => {
    fileOp("read")
      .then((x) => setFile(x || null))
      .catch(() =>
        setMessage("Local file storage is unavailable in this browser."),
      );
  }, []);
  async function save(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf" || f.size > 10 * 1024 * 1024) {
      setMessage("Choose a PDF smaller than 10 MB.");
      return;
    }
    try {
      const signature = new TextDecoder().decode(
        await f.slice(0, 5).arrayBuffer(),
      );
      if (signature !== "%PDF-") throw Error("Invalid PDF");
      await fileOp("save", f);
      setFile(f);
      try {
        localStorage.setItem(
          "mansoor-resume-meta",
          JSON.stringify({ name: f.name, size: f.size }),
        );
      } catch {
        // Ignore storage errors in restricted browsers
      }
      setMessage("PDF saved in this browser.");
    } catch {
      setMessage(
        "The PDF could not be saved. Check the file and available browser storage.",
      );
    }
    e.target.value = "";
  }
  async function remove() {
    try {
      await fileOp("remove");
      setFile(null);
      try {
        localStorage.removeItem("mansoor-resume-meta");
      } catch {
        // Ignore storage errors in restricted browsers
      }
      setMessage("Local PDF removed.");
    } catch {
      setMessage("Unable to remove the local PDF. Please try again.");
    }
  }
  function download() {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section id="resume" className="resume-strip">
      <div className="resume-icon">
        <FileText size={28} />
      </div>
      <div>
        <span className="eyebrow">THE FULL PICTURE</span>
        <h3>A little more on paper.</h3>
        <p>Education, experience, and the things I’m working toward.</p>
      </div>
      {profile.resume ? (
        <a
          className="button primary"
          href={profile.resume}
          target={profile.resume.startsWith("http") ? "_blank" : undefined}
          rel={
            profile.resume.startsWith("http")
              ? "noopener noreferrer"
              : undefined
          }
          download={
            profile.resume.startsWith("http")
              ? undefined
              : "Shaik_Mansoor_Sadhik_Resume.pdf"
          }
        >
          Download Resume <Download size={16} aria-hidden="true" />
        </a>
      ) : (
        <div className="resume-unavailable">
          <span>Verified PDF coming soon</span>
          <a
            className="text-link"
            href="mailto:mansoorsk115@gmail.com?subject=Resume%20request"
          >
            Request my resume <Download size={14} />
          </a>
        </div>
      )}
      <details className="local-resume">
        <summary>Save a PDF on this device</summary>
        <div>
          <p>
            Optional personal copy, stored only in this browser using IndexedDB
            (up to 10 MB). Browser cleanup may remove it. This personal copy
            does not replace the public portfolio resume.
          </p>
          <input
            ref={input}
            type="file"
            accept="application/pdf"
            onChange={save}
            hidden
          />
          <button className="text-link" onClick={() => input.current.click()}>
            <Upload size={14} />
            {file ? "Replace local PDF" : "Choose local PDF"}
          </button>
          {file && (
            <>
              <p>{file.name}</p>
              <button className="text-link" onClick={download}>
                Download local copy <Download size={14} />
              </button>
              <button className="text-link" onClick={remove}>
                Remove <Trash2 size={14} />
              </button>
            </>
          )}
          <p role="status">{message}</p>
        </div>
      </details>
    </section>
  );
}
