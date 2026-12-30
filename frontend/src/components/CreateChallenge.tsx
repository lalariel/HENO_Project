import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { challengeCategoryOptions } from "../types/challengeCategories";
import { challengeEndDate } from "../utils/challengeDates";
import { initialChallengeForm } from "../types/challenge";
import type { ChallengeFormData, SavedChallenge } from "../types/challenge";
import {
  validateChallenge,
  type ChallengeErrors,
} from "../utils/challengeValidation";
import {
  buildChallengePayload,
  createChallenge,
  ChallengeApiError,
} from "../services/challengeService";
import PageCard from "./PageCard";
import { Button, Input, Select, Modal } from "./ui";
import { TaskPlanPreview } from "./tasks/TaskPlanPreview";
import { PublishChallengeSection } from "./challenges/PublishChallengeSection";
import { fromSavedTask } from "../utils/taskApiMapping";
import { TaskPlanSection } from "./tasks/TaskPlanSection";
import { initialManualTaskForm, type ManualTaskItem, type ManualTaskFormData } from "../types/task";
import { manualTaskToForm, validateManualTask } from "../utils/manualTaskValidation";
import "./CreateChallenge.css";

const frequencyOptions = [
  { value: "daily", label: "יומית" },
  { value: "weekly", label: "שבועית" },
  { value: "monthly", label: "חודשית" },
];

const challengeTypeOptions = [
  { value: "private", label: "אתגר פרטי" },
  { value: "group", label: "אתגר קבוצתי" },
  { value: "public", label: "אתגר ציבורי" },
];

function CreateChallenge() {
  const [form, setForm] = useState<ChallengeFormData>(initialChallengeForm);
  const [errors, setErrors] = useState<ChallengeErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [tasks, setTasks] = useState<ManualTaskItem[]>([]);
  const [taskDraft, setTaskDraft] = useState<ManualTaskFormData>(initialManualTaskForm);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskValidationRequested, setTaskValidationRequested] = useState(false);
  const [taskIssue, setTaskIssue] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savedChallenge, setSavedChallenge] = useState<SavedChallenge | null>(null);
  const closePreview = useCallback(() => setPreviewOpen(false), []);

  const updateField = <K extends keyof ChallengeFormData>(
    field: K,
    value: ChallengeFormData[K],
  ) => {
    const updatedForm = {
      ...form,
      [field]: value,
    };

    setForm(updatedForm);
    setSuccessMessage("");
    setErrorMessage("");

    if (submitted) {
      setErrors(validateChallenge(updatedForm));
    }
  };

  const updateTasks = (next: ManualTaskItem[]) => {
    setTasks(next);
    setTaskIssue("");
    setErrorMessage("");
  };
  const updateTaskDraft = (next: ManualTaskFormData) => {
    setTaskDraft(next);
    setTaskIssue("");
    setErrorMessage("");
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) {
      return;
    }

    setSubmitted(true);
    setSuccessMessage("");
    setErrorMessage("");

    const validationErrors = validateChallenge(form);
    setErrors(validationErrors);

    setTaskValidationRequested(true);
    setTaskIssue("");
    const taskContext = { durationDays: Number(form.duration_days) || undefined };
    const pendingTask = Boolean(editingTaskId) || JSON.stringify(taskDraft) !== JSON.stringify(initialManualTaskForm);
    const invalidTasks = tasks.some(task => Object.keys(validateManualTask(manualTaskToForm(task), taskContext)).length > 0);
    const planIssue = pendingTask
      ? "יש להשלים ולהוסיף את המשימה הנוכחית לתוכנית לפני שמירת הטיוטה."
      : invalidTasks ? "יש לתקן את המשימות המסומנות בתוכנית." : "";
    if (planIssue) setTaskIssue(planIssue);

    if (Object.keys(validationErrors).length > 0) {
      const element = e.currentTarget;
      requestAnimationFrame(() => {
        const first = Object.keys(validationErrors)[0];
        const ids: Record<string, string> = {
          duration_days: "challenge-duration",
          min_participants: "min-participants",
          max_participants: "max-participants",
        };
        const invalid =
          element.querySelector<HTMLElement>('[aria-invalid="true"]') ??
          element.querySelector<HTMLElement>(
            "#" + (ids[first] ?? "challenge-" + first.replace(/_/g, "-")),
          );
        invalid?.focus({ preventScroll: true });
        invalid?.scrollIntoView({ block: "center" });
      });
      setErrorMessage("יש לתקן את השדות המסומנים");
      return;
    }

    if (planIssue) {
      setErrorMessage(planIssue);
      requestAnimationFrame(() => document.getElementById("task-plan-panel")?.scrollIntoView({ block: "center" }));
      return;
    }
    setLoading(true);

    try {
      const payload = buildChallengePayload(form, tasks);
      const saved = await createChallenge(payload);
      setSuccessMessage(`האתגר נשמר בהצלחה כטיוטה! נשמרו ${saved.tasks.length} משימות.`);
      setSavedChallenge(saved);
      setTasks([]);
      setEditingTaskId(null);
      setForm(initialChallengeForm);
      setErrors({});
      setSubmitted(false);
      setTaskValidationRequested(false);
      setTaskDraft({ ...initialManualTaskForm });
    } catch (error) {
      if (error instanceof ChallengeApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("אירעה שגיאה בלתי צפויה. נסי שוב.");
      }
    } finally {
      setLoading(false);
    }
  }

  if (savedChallenge) {
    return (
      <PageCard mode="create">
        <div className="ct-scroll challenge-saved-preview" role="region" aria-label="תוכנית המשימות שנשמרה">
          <p className="challenge-success" role="status">{successMessage}</p>
          <h2>{savedChallenge.name}</h2>
          <TaskPlanPreview tasks={savedChallenge.tasks.map(fromSavedTask)} duration={savedChallenge.duration_days} startDate={savedChallenge.start_date ?? undefined} />
          <PublishChallengeSection key={savedChallenge.id}
            challengeId={savedChallenge.id} challengeStatus={savedChallenge.status}
            taskCount={savedChallenge.tasks.length}
            onChallengePublished={challenge => setSavedChallenge(previous => previous ? { ...previous, status: challenge.status } : null)} />
        </div>
        <footer className="ct-actions">
          <Button type="button" variant="ghost" onClick={() => { setSavedChallenge(null); setSuccessMessage(""); }}>יצירת אתגר נוסף</Button>
        </footer>
      </PageCard>
    );
  }

  return (
    <PageCard mode="create">
      <form className="create-challenge" onSubmit={handleSubmit} noValidate>
        <div
          className="ct-scroll"
          role="region"
          aria-label="פרטי האתגר"
          tabIndex={0}
        >
          <fieldset disabled={loading}>
            <div className="challenge-form-grid">
              <div className="challenge-section-title">
                <h3>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="5" y="4" width="14" height="17" rx="3" />
                    <path d="M9 4V2h6v2" />
                    <path d="M9 9h6M9 13h6M9 17h4" />
                  </svg>
                  פרטים כלליים
                </h3>
              </div>
              <Input
                id="challenge-name"
                label="שם האתגר"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                required
                error={errors.name}
                fullWidth
              />

              <Select
                id="challenge-category"
                label="קטגוריה"
                options={challengeCategoryOptions}
                placeholder="בחרי קטגוריה"
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                required
                error={errors.category}
                fullWidth
              />

              <Input
                id="challenge-duration"
                label="משך האתגר בימים"
                type="number"
                min="1"
                step="1"
                value={form.duration_days}
                onChange={(event) =>
                  updateField("duration_days", event.target.value)
                }
                required
                error={errors.duration_days}
                fullWidth
              />

              <Input
                id="challenge-goal"
                label="מטרת האתגר"
                multiline
                rows={3}
                value={form.goal}
                onChange={(event) => updateField("goal", event.target.value)}
                required
                error={errors.goal}
                fullWidth
              />

              <Input
                id="challenge-description"
                label="תיאור האתגר"
                multiline
                rows={3}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                required
                error={errors.description}
                fullWidth
              />

              <div className="challenge-section-title">
                <h3>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 5h18v16H3z M3 10h18M7 3v4m10-4v4" />
                  </svg>
                  תכנון האתגר
                </h3>
              </div>

              <Select
                id="challenge-frequency"
                label="תדירות משימות"
                value={form.task_frequency}
                placeholder="בחרי תדירות"
                options={frequencyOptions}
                onChange={(event) =>
                  updateField("task_frequency", event.target.value)
                }
                fullWidth
              />

              <Input
                id="challenge-start-date"
                label="תאריך התחלה"
                type="date"
                required
                error={errors.start_date}
                value={form.start_date}
                onChange={(event) =>
                  updateField("start_date", event.target.value)
                }
                fullWidth
              />

              <Input
                id="challenge-end-date"
                label="תאריך סיום"
                type="date"
                value={challengeEndDate(form.start_date, form.duration_days)}
                readOnly
                fullWidth
              />

              <Input
                id="challenge-tags"
                label="תגיות"
                value={form.tags}
                placeholder="לימודים, התמדה, התפתחות אישית"
                helperText="הפרידי בין התגיות באמצעות פסיקים"
                onChange={(event) => updateField("tags", event.target.value)}
                fullWidth
              />

              <TaskPlanSection
                challengeDuration={
                  form.duration_days ? Number(form.duration_days) : undefined
                }
                tasks={tasks}
                onTasksChange={updateTasks}
                form={taskDraft}
                onFormChange={updateTaskDraft}
                editingId={editingTaskId}
                onEditingChange={setEditingTaskId}
                validationRequested={taskValidationRequested}
                issue={taskIssue}
              />

              <div className="challenge-section-title">
                <h3>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 20a7 7 0 0 1 14 0M10 4a4 4 0 1 0 .01 0M17 5q6 3 0 6M18 14q4 2 3 6" />
                  </svg>
                  הגדרות השתתפות
                </h3>
              </div>

              <Select
                id="challenge-type"
                label="סוג האתגר"
                value={form.challenge_type}
                options={challengeTypeOptions}
                onChange={(event) => {
                  const type = event.target
                    .value as ChallengeFormData["challenge_type"];
                  const updatedForm = {
                    ...form,
                    challenge_type: type,
                    min_participants:
                      type === "private" ? "" : form.min_participants,
                    max_participants:
                      type === "private" ? "" : form.max_participants,
                  };

                  setForm(updatedForm);
                  setSuccessMessage("");
                  setErrorMessage("");

                  if (submitted) {
                    setErrors(validateChallenge(updatedForm));
                  }
                }}
                fullWidth
              />

              {form.challenge_type !== "private" ? (
                <>
                  <Input
                    id="min-participants"
                    label="מינימום משתתפים"
                    type="number"
                    min="1"
                    step="1"
                    value={form.min_participants}
                    onChange={(event) =>
                      updateField("min_participants", event.target.value)
                    }
                    error={errors.min_participants}
                    fullWidth
                  />

                  <Input
                    id="max-participants"
                    label="מקסימום משתתפים"
                    type="number"
                    min={form.min_participants || "1"}
                    step="1"
                    value={form.max_participants}
                    onChange={(event) =>
                      updateField("max_participants", event.target.value)
                    }
                    error={errors.max_participants}
                    fullWidth
                  />
                </>
              ) : null}
            </div>
          </fieldset>
        </div>
        <footer className="ct-actions">
          <div className="challenge-form-status" aria-live="polite">
            {successMessage ? (
              <p className="challenge-success" role="status">
                {successMessage}
              </p>
            ) : null}
            {errorMessage ? (
              <p className="challenge-error" role="alert">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="10" cy="10" r="8.5" />
                  <path d="M10 5v6m0 2v2" />
                </svg>
                {errorMessage}
              </p>
            ) : null}
          </div>

          <Button type="button" variant="ghost" disabled={loading || tasks.length === 0}
            onClick={() => setPreviewOpen(true)}>תצוגה מקדימה</Button>
          <Button type="submit" variant="primary" loading={loading}>
            שמירת טיוטה
          </Button>
        </footer>
      </form>
      <Modal scope="content" title="תצוגה מקדימה של תוכנית המשימות" open={previewOpen} onClose={closePreview}
        footer={<Button type="button" variant="primary" onClick={closePreview}>חזרה לעריכה</Button>}>
        <TaskPlanPreview tasks={tasks} duration={Number(form.duration_days)} startDate={form.start_date} />
      </Modal>
    </PageCard>
  );
}

export default CreateChallenge;
