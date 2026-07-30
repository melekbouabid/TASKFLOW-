import { useState, useEffect } from "react";
import {
  X,
  CalendarDays,
  Tag,
  Users,
  Flag,
  Timer,
  FileText,
  Save,
} from "lucide-react";
import api from "@/lib/api";

const PRIORITIES = [
  { value: "low", label: "Basse" },
  { value: "medium", label: "Normale" },
  { value: "high", label: "Haute" },
  { value: "critical", label: "Critique" },
];

function buildDueInfo(dueDateStr) {
  if (!dueDateStr) {
    return { label: "Sans échéance", color: "gray" };
  }

  try {
    const today = new Date();
    const todayMidnight = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    const target = new Date(dueDateStr + "T00:00:00");
    const diffMs = target.getTime() - todayMidnight.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { label: "Aujourd'hui", color: "indigo" };
    if (diffDays === 1) return { label: "Demain", color: "gray" };
    if (diffDays < 0) return { label: "En retard", color: "rose" };

    const label = target.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
    });
    return { label, color: "gray" };
  } catch {
    return { label: "Sans échéance", color: "gray" };
  }
}

export default function EditTaskModal({ open, onClose, task, onSave }) {
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("todo");
  const [tags, setTags] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState("medium");
  const [estimate, setEstimate] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load task data when modal opens
  useEffect(() => {
    if (!task) return;

    setTitle(task.title || "");
    setStatus(task.status || "todo");
    setPriority(task.priority || "medium");
    setEstimate(task.estimateHours ? String(task.estimateHours) : "");
    setDescription(task.description || "");
    setAssigneeId(task.assigneeId ? String(task.assigneeId) : "");

    // Parse tags
    if (Array.isArray(task.tags)) {
      setTags(task.tags.join(", "));
    } else {
      setTags("");
    }

    // Try to extract date from dueLabel or use empty
    setDueDate("");
  }, [task]);

  // Fetch members when modal opens
  useEffect(() => {
    if (!open || !task?.projectId) return;

    (async () => {
      setLoadingMembers(true);
      try {
        const data = await api.getMembers(task.projectId);
        if (Array.isArray(data)) {
          setMembers(data);
        }
      } catch (err) {
        console.warn("Could not fetch members", err);
      } finally {
        setLoadingMembers(false);
      }
    })();
  }, [open, task?.projectId]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Le titre de la tâche est requis.");
      return;
    }

    setError("");
    setLoading(true);

    const tagsArray = tags
      ? tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const selectedMember = members.find(
      (m) => String(m.id) === String(assigneeId)
    );

    const { label: dueLabel, color: dueColor } = buildDueInfo(dueDate);

    const updatedTask = {
      ...task,
      title: title.trim(),
      status,
      dueLabel,
      dueColor,
      tags: tagsArray,
      priority,
      estimateHours: estimate ? Number(estimate) : null,
      description: description.trim() || "",
      assigneeId: assigneeId ? Number(assigneeId) : null,
      assigneeName: selectedMember ? selectedMember.name : null,
    };

    onSave(updatedTask);
    setLoading(false);
  };

  if (!open || !task) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 overflow-y-auto py-8">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 md:p-8 my-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Modifier la tâche
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Projet #{task.projectId}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 transition"
          >
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Titre de la tâche
            </label>
            <input
              type="text"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/40"
              placeholder="Ex : Implémenter le login, intégrer l'API..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Date & Status */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Date d'échéance
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 bg-slate-50/40">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  className="flex-1 border-none outline-none text-sm bg-transparent"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Statut
              </label>
              <select
                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm bg-slate-50/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="todo">À faire</option>
                <option value="inprogress">En cours</option>
                <option value="done">Terminé</option>
              </select>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Priorité
            </label>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    priority === p.value
                      ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Estimate & Tags */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Estimation (heures)
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 bg-slate-50/40">
                <Timer className="h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="flex-1 border-none outline-none text-sm bg-transparent"
                  placeholder="Ex : 3.5"
                  value={estimate}
                  onChange={(e) => setEstimate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tags (séparés par des virgules)
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 bg-slate-50/40">
                <Tag className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  className="flex-1 border-none outline-none text-sm bg-transparent"
                  placeholder="UI, Urgent, Backend..."
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Assigner à
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 bg-slate-50/40">
              <Users className="h-4 w-4 text-slate-400" />
              <select
                className="flex-1 border-none outline-none text-sm bg-transparent"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={loadingMembers}
              >
                <option value="">
                  {loadingMembers ? "Chargement..." : "Non assignée"}
                </option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                    {m.role ? ` – ${m.role}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description / notes
            </label>
            <div className="flex items-start gap-2 rounded-2xl border border-slate-200 px-3 py-2 bg-slate-50/40">
              <FileText className="h-4 w-4 text-slate-400 mt-1" />
              <textarea
                rows={3}
                className="flex-1 border-none outline-none text-sm resize-none bg-transparent"
                placeholder="Détails, liens, critères d'acceptation..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-2xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-60"
            >
              {loading && <span className="animate-spin">⏳</span>}
              <Save className="h-4 w-4" />
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
