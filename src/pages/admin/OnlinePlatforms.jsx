import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { Plus, Trash2 } from "lucide-react";
import { showError, showSuccess } from "../../lib/toast";

export default function OnlinePlatforms() {
  const [platforms, setPlatforms] = useState([]);
  const [name, setName] = useState("");
  const [percentage, setPercentage] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);

  /* ================= FETCH ================= */
  useEffect(() => {
    const q = query(
      collection(db, "onlinePlatforms"),
      orderBy("name")
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setPlatforms(data);
      },
      (err) => {
        console.error(err);
        showError("Failed to load platforms");
      }
    );

    return () => unsub();
  }, []);

  /* ================= ADD ================= */
  const addPlatform = async () => {
    if (loading) return;

    if (!name.trim()) {
      showError("Enter platform name");
      return;
    }

    if (percentage === "" || isNaN(percentage)) {
      showError("Enter valid percentage");
      return;
    }

    const pct = Number(percentage);
    if (pct < 0 || pct > 100) {
      showError("Percentage must be between 0–100");
      return;
    }

    const exists = platforms.some(
      (p) => p.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (exists) {
      showError("Platform already exists");
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "onlinePlatforms"), {
        name: name.trim(),
        percentage: pct,
        isActive: true,
        createdAt: serverTimestamp(),
      });

      showSuccess("Platform added");
      setName("");
      setPercentage("");
    } catch (err) {
      console.error(err);
      showError("Failed to add platform");
    } finally {
      setLoading(false);
    }
  };

  /* ================= TOGGLE ================= */
  const toggleActive = async (id, current) => {
    if (savingId) return;

    try {
      setSavingId(id);
      await updateDoc(doc(db, "onlinePlatforms", id), {
        isActive: !current,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
      showError("Failed to update platform");
    } finally {
      setSavingId(null);
    }
  };

  /* ================= DELETE ================= */
  const removePlatform = async (id, name) => {
    const ok = window.confirm(
      `Delete "${name}"?\nThis action cannot be undone.`
    );
    if (!ok) return;

    try {
      setSavingId(id);
      await deleteDoc(doc(db, "onlinePlatforms", id));
      showSuccess("Platform removed");
    } catch (err) {
      console.error(err);
      showError("Delete failed");
    } finally {
      setSavingId(null);
    }
  };

  /* ================= UI ================= */
  return (
    <div id="online-platforms" className="bg-white rounded-xl border p-6 h-full flex flex-col scroll-mt-28">

      <h2 className="text-xl font-bold mb-6">
        Online Platforms
      </h2>

      {/* ADD FORM */}
      <div className="flex gap-3 mb-6">
        <input
          placeholder="Platform Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded-lg px-3 py-2 flex-1"
          disabled={loading}
        />

        <input
          type="number"
          placeholder="Percentage %"
          value={percentage}
          onChange={(e) => setPercentage(e.target.value)}
          className="border rounded-lg px-3 py-2 w-40"
          disabled={loading}
        />

        <button
          onClick={addPlatform}
          disabled={loading}
          className="bg-orange-500 text-white px-4 rounded-lg flex items-center gap-2
                     hover:bg-orange-600 disabled:opacity-60"
        >
          <Plus size={16} />
          {loading ? "Adding..." : "Add"}
        </button>
      </div>

      {/* LIST */}
      <div className="space-y-3 overflow-y-auto flex-1 pr-1">
        {platforms.length === 0 && (
          <p className="text-gray-400 text-sm text-center py-6">
            No online platforms configured
          </p>
        )}

        {platforms.map((p) => (
          <div
            key={p.id}
            className="flex justify-between items-center border rounded-lg px-4 py-3"
          >
            <div>
              <div className="font-semibold">{p.name}</div>
              <div className="text-sm text-gray-500">
                {p.percentage}%
              </div>
            </div>

            <div className="flex gap-3 items-center">
              <button
                onClick={() => toggleActive(p.id, p.isActive)}
                disabled={savingId === p.id}
                className={`px-3 py-1 rounded text-sm ${
                  p.isActive
                    ? "bg-green-500 text-white"
                    : "bg-gray-300 text-gray-700"
                } disabled:opacity-60`}
              >
                {p.isActive ? "Active" : "Inactive"}
              </button>

              <button
                onClick={() => removePlatform(p.id, p.name)}
                disabled={savingId === p.id}
                className="text-red-500 hover:text-red-700 disabled:opacity-50"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
