"use client";

import React, { useEffect, useState } from "react";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  async function fetchTodos() {
    const res = await fetch('/api/todos');
    if (res.ok) setTodos(await res.json());
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  // Add with optimistic UI
  async function addTodo(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setLoading(true);

    const tempId = -Date.now();
    const temp: Todo = { id: tempId, title: trimmed, completed: false, createdAt: new Date().toISOString() };
    setTodos((s) => [temp, ...s]);
    setTitle('');

    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed })
      });
      if (res.ok) {
        const real = await res.json();
        setTodos((s) => s.map((t) => (t.id === tempId ? real : t)));
      } else {
        // remove temporary
        setTodos((s) => s.filter((t) => t.id !== tempId));
      }
    } catch (err) {
      setTodos((s) => s.filter((t) => t.id !== tempId));
    } finally {
      setLoading(false);
    }
  }

  // Toggle with optimistic update and rollback on failure
  async function toggle(todo: Todo) {
    const prev = todos;
    setTodos((s) => s.map((t) => (t.id === todo.id ? { ...t, completed: !t.completed } : t)));
    try {
      await fetch(`/api/todos/${todo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed })
      });
    } catch (err) {
      setTodos(prev);
    }
  }

  // Delete optimistic
  async function remove(id: number) {
    const prev = todos;
    setTodos((s) => s.filter((t) => t.id !== id));
    try {
      await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    } catch (err) {
      setTodos(prev);
    }
  }

  // Start editing
  function startEdit(t: Todo) {
    setEditingId(t.id);
    setEditingTitle(t.title);
  }

  // Save edit optimistic
  async function saveEdit(id: number) {
    const prev = todos;
    setTodos((s) => s.map((t) => (t.id === id ? { ...t, title: editingTitle } : t)));
    setEditingId(null);
    try {
      await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingTitle })
      });
    } catch (err) {
      setTodos(prev);
      alert('Failed to save change');
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white p-8">
      <main className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-semibold mb-4">Todos</h1>

        <form onSubmit={addTodo} className="flex gap-2 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a todo"
            className="flex-1 rounded-md border px-3 py-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-black text-white px-4 py-2 disabled:opacity-60"
          >
            Add
          </button>
        </form>

        <ul className="space-y-3">
          {todos.length === 0 && <li className="text-zinc-600">No todos yet.</li>}
          {todos.map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded-md bg-white text-black p-3 shadow-sm">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} />
                {editingId === t.id ? (
                  <input
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(t.id)}
                    className="rounded-md border px-2 py-1"
                    autoFocus
                  />
                ) : (
                  <span className={t.completed ? 'line-through text-zinc-500' : ''}>{t.title}</span>
                )}
              </div>
              <div className="flex gap-2">
                {editingId === t.id ? (
                  <>
                    <button onClick={() => saveEdit(t.id)} className="text-sm text-blue-600">Save</button>
                    <button onClick={() => setEditingId(null)} className="text-sm">Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(t)} className="text-sm text-indigo-600">Edit</button>
                    <button onClick={() => remove(t.id)} className="text-sm text-red-600">Delete</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
