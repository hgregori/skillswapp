'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createTopicRequest } from '@/app/actions/topics';

export default function RequestTopicForm() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web Fundamentals');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    const result = await createTopicRequest({
      title,
      category,
      level,
      description,
    });

    if (result && !result.success) {
      setErrorMessage(result.error);
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-neutral-800 mb-1.5">
          Topic Title
        </label>
        <input
          id="title"
          type="text"
          required
          disabled={isLoading}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Understanding SQL Joins and Foreign Keys"
          className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-neutral-800 mb-1.5">
            Category
          </label>
          <select
            id="category"
            disabled={isLoading}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
          >
            <option value="Web Fundamentals">Web Fundamentals</option>
            <option value="Programming">Programming</option>
            <option value="Frameworks">Frameworks</option>
            <option value="Databases">Databases</option>
            <option value="Collaboration">Collaboration</option>
          </select>
        </div>

        <div>
          <label htmlFor="level" className="block text-sm font-medium text-neutral-800 mb-1.5">
            Difficulty Level
          </label>
          <select
            id="level"
            disabled={isLoading}
            value={level}
            onChange={(e) => setLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-neutral-800 mb-1.5">
          What do you need help with?
        </label>
        <textarea
          id="description"
          rows={4}
          required
          disabled={isLoading}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explain your doubts, current progress, or what you want to build together..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC72C] focus:border-transparent transition"
        />
      </div>

      {errorMessage && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-300 text-xs font-medium text-red-800">
          {errorMessage}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/topics"
          className="px-4 py-2.5 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isLoading}
          className="px-5 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-60"
        >
          {isLoading ? 'Submitting...' : 'Publish Topic Request'}
        </button>
      </div>
    </form>
  );
}