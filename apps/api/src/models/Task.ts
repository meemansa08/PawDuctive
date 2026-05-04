import mongoose from "mongoose";

export type TaskCategory = "Work" | "Study" | "Health" | "Personal" | "Fun";
export type TaskPriority = "low" | "medium" | "high";

export interface ITask {
  userId: mongoose.Types.ObjectId;
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  completed: boolean;
  xpReward: number;
  dueDate: Date | null;
  completedAt: Date | null;
}

const taskSchema = new mongoose.Schema<ITask>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: ["Work", "Study", "Health", "Personal", "Fun"], required: true },
    priority: { type: String, enum: ["low", "medium", "high"], required: true, default: "medium" },
    completed: { type: Boolean, default: false, index: true },
    xpReward: { type: Number, default: 10, min: 0 },
    dueDate: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Task = mongoose.model<ITask>("Task", taskSchema);

