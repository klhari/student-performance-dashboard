"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ScatterChart, Scatter,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

export default function Home() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("assessment_score");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    fetch("/students_dashboard_data.json")
      .then((res) => res.json())
      .then((json) => setData(json));
  }, []);

  if (!data) return <p className="text-center mt-10">Loading dashboard...</p>;

  // Sorting + Searching
  const filteredStudents = data.students
    .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortOrder === "asc") return a[sortKey] > b[sortKey] ? 1 : -1;
      else return a[sortKey] < b[sortKey] ? 1 : -1;
    });

  // Radar chart (first student as example)
  const studentProfile = [
    { skill: "Comprehension", value: filteredStudents[0].comprehension },
    { skill: "Attention", value: filteredStudents[0].attention },
    { skill: "Focus", value: filteredStudents[0].focus },
    { skill: "Retention", value: filteredStudents[0].retention },
  ];

  return (
    <main className="p-6 space-y-10">
      <h1 className="text-3xl font-bold mb-6 text-center">
        📊 Student Performance Dashboard
      </h1>

      {/* Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-blue-100 rounded-lg shadow text-center">
          <p className="text-sm text-gray-600">Total Students</p>
          <p className="text-2xl font-bold">{data.meta.total_students}</p>
        </div>
        <div className="p-4 bg-green-100 rounded-lg shadow text-center">
          <p className="text-sm text-gray-600">Avg Score</p>
          <p className="text-2xl font-bold">
            {data.meta.average_assessment_score}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-3 gap-8">
        {/* Bar Chart: Skill vs Score */}
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold mb-2 text-center">Skill vs Avg Score</h2>
          <BarChart width={300} height={250} data={data.cluster_summary}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="cluster" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="assessment_score" fill="#8884d8" />
          </BarChart>
        </div>

        {/* Scatter Plot: Attention vs Score */}
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold mb-2 text-center">Attention vs Score</h2>
          <ScatterChart width={300} height={250}>
            <CartesianGrid />
            <XAxis type="number" dataKey="attention" name="Attention" />
            <YAxis type="number" dataKey="assessment_score" name="Score" />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Scatter name="Students" data={data.students} fill="#82ca9d" />
          </ScatterChart>
        </div>

        {/* Radar Chart: Student Profile */}
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold mb-2 text-center">
            Profile: {filteredStudents[0].name}
          </h2>
          <RadarChart outerRadius={90} width={300} height={250} data={studentProfile}>
            <PolarGrid />
            <PolarAngleAxis dataKey="skill" />
            <PolarRadiusAxis />
            <Radar name="Skills" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
          </RadarChart>
        </div>
      </div>

      {/* Student Table */}
      <div className="p-4 bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Student Records</h2>
        <div className="flex justify-between mb-3">
          <input
            type="text"
            placeholder="Search by name..."
            className="border rounded px-3 py-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="border rounded px-3 py-1"
            onChange={(e) => setSortKey(e.target.value)}
          >
            <option value="assessment_score">Score</option>
            <option value="attention">Attention</option>
            <option value="focus">Focus</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="table-auto border-collapse border border-gray-300 w-full text-sm">
            <thead>
              <tr className="bg-gray-200">
                <th className="border px-3 py-2">ID</th>
                <th className="border px-3 py-2">Name</th>
                <th className="border px-3 py-2">Class</th>
                <th className="border px-3 py-2">Score</th>
                <th className="border px-3 py-2">Engagement</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.slice(0, 15).map((s) => (
                <tr key={s.student_id}>
                  <td className="border px-3 py-2">{s.student_id}</td>
                  <td className="border px-3 py-2">{s.name}</td>
                  <td className="border px-3 py-2">{s.class}</td>
                  <td className="border px-3 py-2">{s.assessment_score}</td>
                  <td className="border px-3 py-2">{s.engagement_time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      <div className="p-4 bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Insights</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>Clusters:</strong> Students are grouped into {data.cluster_summary.length} learning personas.
          </li>
          <li>
            <strong>Top Feature:</strong> {
              data.feature_importances.sort((a, b) => b.importance - a.importance)[0].feature
            } has the highest impact on scores.
          </li>
          <li>
            Average student score is <strong>{data.meta.average_assessment_score}</strong>.
          </li>
        </ul>
      </div>
    </main>
  );
}
