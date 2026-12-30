import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "../ui/button";
import { useDebouncedSave } from "../../hooks/useDebouncedSave";
import { cn } from "../../lib/utils";
import type {
  ChapterItem,
  ChatMessage,
  ClassroomTab,
  Lecture,
} from "../../types/app";

interface ClassroomToolsProps {
  activeTab: ClassroomTab;
  lecture: Lecture;
  activeChapter: ChapterItem;
  chatMessages: ChatMessage[];
  onSendChatMessage: (content: string) => void;
  onNotePersist?: (content: string) => void;
  expanded: boolean;
  onToggleExpand: () => void;
}

const NOTES_STORAGE_PREFIX = "structtube_notes_";

const QUICK_PROMPTS = [
  "Summarize this chapter simply",
  "What is the key formula here?",
  "Give me an exam-ready example",
];

export function ClassroomTools({
  activeTab,
  lecture,
  activeChapter,
  chatMessages,
  onSendChatMessage,
  onNotePersist,
  expanded,
  onToggleExpand,
}: ClassroomToolsProps) {
  const shouldReduceMotion = useReducedMotion();
  const [noteText, setNoteText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Load saved notes when switching lectures
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`${NOTES_STORAGE_PREFIX}${lecture.id}`);
      if (saved !== null) {
        setNoteText(saved);
      } else {
        setNoteText(
          `[${activeChapter.startTime}] ${activeChapter.title}\n- `
        );
      }
    } catch {
      setNoteText("");
    }
    setSelectedAnswers({});
    setQuizSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lecture.id]);

  // Persist notes in localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(`${NOTES_STORAGE_PREFIX}${lecture.id}`, noteText);
    } catch {
      // Ignore storage quota errors
    }
  }, [lecture.id, noteText]);

  // Debounced backend sync so typing never spams PUT requests
  useDebouncedSave(noteText, onNotePersist, 700);

  // Scroll Ask-the-Lecture chat to latest message
  useEffect(() => {
    if (activeTab === "ask-lecture") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages.length, activeTab]);

  const wordCount = useMemo(() => {
    const trimmed = noteText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [noteText]);

  const quizScore = useMemo(() => {
    return lecture.quizzes.reduce((score, q) => {
      return selectedAnswers[q.id] === q.correctIndex ? score + 1 : score;
    }, 0);
  }, [lecture.quizzes, selectedAnswers]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Fallback ignored in unsupported environments
    }
  };

  const handleInsertTimestamp = () => {
    const stamp = `\n[${activeChapter.startTime}] ${activeChapter.title} — `;
    setNoteText((prev) => prev + stamp);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendChatMessage(trimmed);
    setChatInput("");
  };

  const containerHeight = expanded ? "min-h-[480px]" : "min-h-[300px]";

  return (
    <section
      className={cn(
        "surface-card flex flex-col overflow-hidden transition-all duration-300",
        containerHeight
      )}
    >
      {/* Workspace Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/70 px-5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
          <p className="truncate text-xs font-semibold text-foreground">
            {activeTab === "notepad" && "Live Lecture Notepad"}
            {activeTab === "ai-notes" && "AI-Powered Structured Notes"}
            {activeTab === "quizzes" && "Personalized Concept Check"}
            {activeTab === "ask-lecture" && "Ask the Lecture (Context Tutor)"}
          </p>
          <span className="hidden rounded-full bg-sky px-2.5 py-0.5 text-[11px] font-medium text-sky-deep sm:inline-flex">
            Synced · {activeChapter.startTime}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-lavender-deep hover:text-foreground"
        >
          {expanded ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Compact</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Expand</span>
            </>
          )}
        </button>
      </div>

      {/* Dynamic Panel Content */}
      <div className="flex flex-1 flex-col p-5">
        <AnimatePresence mode="wait">
          {activeTab === "notepad" && (
            <motion.div
              key="notepad"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleInsertTimestamp}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-lavender-deep px-3 py-1.5 text-xs font-semibold text-sky-deep transition-colors hover:bg-primary/30"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Insert {activeChapter.startTime}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(noteText, "notes")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {copiedId === "notes" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-mint-deep" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{wordCount} words · Auto-saved</span>
                  <button
                    type="button"
                    onClick={() => setNoteText("")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-peach-deep transition-colors hover:bg-peach"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write timestamped notes while watching the lecture..."
                className={cn(
                  "w-full flex-1 resize-y rounded-2xl border border-border bg-muted/60 p-4 font-sans text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none",
                  expanded ? "min-h-[340px]" : "min-h-[200px]"
                )}
              />
            </motion.div>
          )}

          {activeTab === "ai-notes" && (
            <motion.div
              key="ai-notes"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-sky px-3 py-1 text-xs font-semibold text-sky-deep">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generated from {lecture.chapters.length} chapters</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      lecture.aiSummaryPoints.map((p) => `• ${p}`).join("\n"),
                      "ai-notes"
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {copiedId === "ai-notes" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-mint-deep" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy summary</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {lecture.aiSummaryPoints.map((point, idx) => (
                  <div
                    key={point}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-muted/60 p-4"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender-deep text-xs font-semibold text-sky-deep">
                      {idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-foreground">
                      {point}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-auto rounded-2xl border border-border bg-peach/65 p-4 text-xs leading-relaxed text-foreground">
                <span className="font-semibold text-peach-deep">
                  Exam Tip ·{" "}
                </span>
                Focus on Chapter{" "}
                <span className="font-semibold">{activeChapter.title}</span> (
                {activeChapter.startTime}) — practice deriving the relationship
                step-by-step instead of memorizing the final expression.
              </div>
            </motion.div>
          )}

          {activeTab === "quizzes" && (
            <motion.div
              key="quizzes"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Answer all {lecture.quizzes.length} questions generated from this
                  lecture.
                </p>
                {quizSubmitted && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-mint-deep">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Score: {quizScore} / {lecture.quizzes.length}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-4">
                {lecture.quizzes.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-border bg-muted/50 p-4"
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                if (quizSubmitted) return;
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }));
                              }}
                              className={cn(
                                "flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors",
                                quizSubmitted && isCorrect
                                  ? "border-mint-deep/40 bg-mint text-mint-deep"
                                  : quizSubmitted && isSelected && !isCorrect
                                  ? "border-peach-deep/40 bg-peach text-peach-deep"
                                  : isSelected
                                  ? "border-primary bg-lavender-deep text-foreground"
                                  : "border-border bg-card text-foreground hover:bg-lavender"
                              )}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && (
                                <Check className="h-4 w-4 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <p className="mt-3 rounded-xl bg-card px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                          <span className="font-semibold text-sky-deep">
                            Why:{" "}
                          </span>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!quizSubmitted ? (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={
                      Object.keys(selectedAnswers).length < lecture.quizzes.length
                    }
                    onClick={() => setQuizSubmitted(true)}
                  >
                    Check Answers
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedAnswers({});
                      setQuizSubmitted(false);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry Quiz</span>
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "ask-lecture" && (
            <motion.div
              key="ask-lecture"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col gap-3"
            >
              {/* Quick Prompts */}
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendChatMessage(prompt)}
                    className="cursor-pointer rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-lavender-deep hover:text-foreground"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Message Thread */}
              <div
                className={cn(
                  "flex flex-1 flex-col gap-3 overflow-y-auto rounded-2xl border border-border bg-muted/40 p-4",
                  expanded ? "max-h-[340px]" : "max-h-[210px]"
                )}
              >
                {chatMessages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col gap-1",
                        isUser ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-card text-foreground"
                        )}
                      >
                        <p>{msg.content}</p>
                        {msg.timestampRef && (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-deep">
                            <Clock className="h-2.5 w-2.5" />
                            Referenced {msg.timestampRef}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Input Row */}
              <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask anything about this lecture..."
                  className="h-11 flex-1 rounded-full border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
                <Button type="submit" variant="primary" size="md">
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Ask</span>
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
