import { randomUUID } from "node:crypto";
import { Database } from "./database.js";
import { buildRoutePath } from "./utils/build-route-path.js";

const database = new Database();

export const routes = [
  {
    method: "POST",
    path: buildRoutePath("/tasks"),
    handler: (req, res) => {
      const { title, description } = req.body ?? {};

      if (!title) {
        return res
          .writeHead(400)
          .end(JSON.stringify({ message: "title is required" }));
      }

      if (!description) {
        return res
          .writeHead(400)
          .end(JSON.stringify({ message: "description is required" }));
      }

      const task = {
        id: randomUUID(),
        title,
        description,
        completed_at: null,
        created_at: new Date(),
        updated_at: new Date(),
      };

      database.insert("tasks", task);

      return res.writeHead(201).end(JSON.stringify(task));
    },
  },
  {
    method: "GET",
    path: buildRoutePath("/tasks"),
    handler: (req, res) => {
      const { title, description } = req.query ?? {};

      const tasks = database.select("tasks", {
        title,
        description,
      });

      return res.end(JSON.stringify(tasks));
    },
  },
  {
    method: "PUT",
    path: buildRoutePath("/tasks/:id"),
    handler: (req, res) => {
      const { id } = req.params;
      const { title, description } = req.body ?? {};

      if (!title && !description) {
        return res.writeHead(400).end(
          JSON.stringify({ message: "title or description are required" }),
        );
      }

      const data = {
        updated_at: new Date(),
      };

      if (title) {
        data.title = title;
      }

      if (description) {
        data.description = description;
      }

      const updatedTask = database.update("tasks", id, data);

      if (!updatedTask) {
        return res
          .writeHead(404)
          .end(JSON.stringify({ message: "Task not found." }));
      }

      return res.writeHead(204).end();
    },
  },
  {
    method: "PATCH",
    path: buildRoutePath("/tasks/:id/complete"),
    handler: (req, res) => {
      const { id } = req.params;

      const [task] = database
        .select("tasks", { id })
        .filter((item) => item.id === id);

      if (!task) {
        return res
          .writeHead(404)
          .end(JSON.stringify({ message: "Task not found." }));
      }

      const isTaskCompleted = Boolean(task.completed_at);
      const completed_at = isTaskCompleted ? null : new Date();

      database.update("tasks", id, {
        completed_at,
        updated_at: new Date(),
      });

      return res.writeHead(204).end();
    },
  },
  {
    method: "DELETE",
    path: buildRoutePath("/tasks/:id"),
    handler: (req, res) => {
      const { id } = req.params;
      const taskDeleted = database.delete("tasks", id);

      if (!taskDeleted) {
        return res
          .writeHead(404)
          .end(JSON.stringify({ message: "Task not found." }));
      }

      return res.writeHead(204).end();
    },
  },
];