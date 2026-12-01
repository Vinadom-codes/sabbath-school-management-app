import { useEffect, useState } from "react";
import {
  FaUsers,
  FaUserCheck,
  FaGraduationCap,
  FaCalendarCheck,
  FaUserGraduate,
  FaCircleXmark,
} from "react-icons/fa6";
const API_URL = "/request/api/v1";

function SummaryCards() {
    const [members, setMembers] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([])
    const [attendance, setAttendance] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");



  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        setError("");

        // Fetch classes
        const classResponse = await fetch(`${API_URL}/classes`);
        if (!classResponse.ok) throw new Error("Failed to fetch classes");

        const classResult = await classResponse.json();
        const classData = classResult.data || [];

        setClasses(classData);

        // Fetch members and teachers for each class
        const memberRequests = classData.map(async (unit) => {
          const response = await fetch(
            `${API_URL}/classes/${unit.id}/membership`
          );

          if (!response.ok) throw new Error("Failed to fetch members");

          const result = await response.json();
          return result.data || [];
        });

        const teacherRequests = classData.map(async (unit) => {
          const response = await fetch(
            `${API_URL}/classes/${unit.id}/staffs`
          );

          if (!response.ok) throw new Error("Failed to fetch teachers");

          const result = await response.json();
          return result.data || [];
        });

        // Attendance fetching will be connected to your actual endpoint.
        const attendanceRequest = classData.map(async (unit) => {
            const response = await fetch (
                `${API_URL}/classes/${unit.id}/attendance`
            );
            if (!response.ok) throw new Error ("Failed to fetch attendance");

                const result = await response.json();
                  return result.data || [];
        });

        const [memberResults, teacherResults, attendanceResults] = await Promise.all([
          Promise.all(memberRequests),
          Promise.all(teacherRequests),
          Promise.all(attendanceRequest),
        ]);

        // Combine the members from all classes
        const allMembers = memberResults.flat();
        const allTeachers = teacherResults.flat();
        const allAttendance = attendanceResults.flat();

        // fetch all the students/users
        const studentResponse = await fetch(`${API_URL}/users`);
        if (!studentResponse.ok) throw new Error("Failed to fetch students");
        const studentResult = await studentResponse.json();
        const studentData = studentResult.data || [];

        setStudents(studentData);
        setMembers(allMembers);
        setTeachers(allTeachers);
        setAttendance(allAttendance);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);


//   CALCULATE LAST ATTENDANT RATE
  const calculateAttendanceRate = () => {
  // Get the latest attendance records
  const validAttendance = attendance.filter(
    (record) => record && record.attendance_date
  );

  if (!validAttendance.length) return 0;

  // Get the most recent attendance date
  const latestDate = validAttendance
    .map((record) => record.attendance_date)
    .sort()
    .at(-1);

  // Filter records for that date
  const latestAttendance = validAttendance.filter(
    (record) => record.attendance_date === latestDate
  );

  const presentCount = latestAttendance.filter(
    (record) => record.status?.toLowerCase() === "present"
  ).length;

  const totalAttendance = latestAttendance.filter(
    (record) =>
      ["present", "absent"].includes(record.status?.toLowerCase())
  ).length;

  return totalAttendance
    ? Math.round((presentCount / totalAttendance) * 100)
    : 0;
};

// GETTING STUDENTS THAT DON'T BELONG TO ANY CLASS
const [showUnassignedModal, setShowUnassignedModal] = useState(false);
// Store the IDs of students who already belong to a class
const assignedStudentIds = new Set(
    members.map((member) => member.first_name)
);

// Find students who are not assigned to any class
const unassignedStudents = students.filter((student) => {
    return !assignedStudentIds.has(student.first_name);
});

// Get the total number of unassigned students
const unassignedStudentsCount = unassignedStudents.length;
// OBJECT FOR THE OVERVIEW CARDS
  const summaryCards = [
  {
    title: "Total Registered Students",
    value: students.length,
    icon: <FaUserGraduate />,
    color: "bg-red-100 text-red-600",
    bg: "bg-[linear-gradient(110deg,#fff1f2,#fff)] border border-[#fecdd3] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow",
  },
  {
    title: "Total Class Members",
    value: members.length,
    icon: <FaUsers />,
    color: "bg-blue-100 text-blue-600",
    bg: "bg-[linear-gradient(110deg,#f1f7ff,#fff)] border border-[#dbeafe] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow",
  },
  {
    title: "Total Staff",
    value: teachers.length,
    icon: <FaUserCheck />,
    color: "bg-green-100 text-green-600",
    bg: "bg-[linear-gradient(110deg,#effcf7,#fff)] border border-[#d5f3e7] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow",
  },
  {
    title: "Total Classes",
    value: classes.length,
    icon: <FaGraduationCap />,
    color: "bg-purple-100 text-purple-600",
    bg: "bg-[linear-gradient(110deg,#f7f3ff,#fff)] border border-[#e9ddff] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow",
  },
  {
    title: "Weekly Attendance Rate",
    value: `${calculateAttendanceRate()}%`,
    trend: "↑ NA5%",
    icon: <FaCalendarCheck />,
    color: "bg-orange-100 text-orange-600",
    bg: "bg-[linear-gradient(110deg,#fff8ed,#fff)] border border-[#ffead0] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow",
  },
];

  return (
    <>
   
    <section
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-4"
      aria-label="Sabbath School overview"
    >
      {summaryCards.map((card, index) => (
        <article
          key={index}
          className={card.bg}
        >
             <p className="text-sm text-gray-500 font-medium mb-2">
                {card.title}
              </p>
          <div className="flex items-center gap-4">
            {/* Icon */}
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl shrink-0 ${card.color}`}
            >
              {card.icon}
            </div>

            {/* Card content */}
            <div className="flex-1 min-w-0">
             

              <div className="flex items-center gap-3 mt-1">
                <strong className="text-2xl center font-bold text-gray-800">
                  {card.value}
                </strong>

                <span className="text-xs font-semibold text-green-600">
                  {card.trend}
                </span>
              </div>

              {/* <small className="text-xs text-gray-400">
                vs. last month
              </small> */}
            </div>
          </div>
        </article>
      ))}

      <article title="Click to view"
       onClick={() => setShowUnassignedModal(true)}
          className="cursor-pointer text-center rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:scale-105 transition-all" 
        >
             <p className="text-sm text-gray-500 font-medium mb-2">
                Students Without Class
              </p>
          <div className="mr-30 flex  items-center justify-center   gap-20">
            <div className="text-red-500 text-xl">
              {/* <FaCircleXmark className="animate-spin [animation-duration:3s]"/> */}
              <FaCircleXmark className="animate-[flip-horizontal_2s_linear_infinite] shadow-md"/>
            </div>

              <div className=" mt-1">
                <strong className="text-2xl text-red-500 center font-bold text-gray-800">
                 {unassignedStudentsCount}
                </strong>
            </div>   
            
          </div>
                <p className="text-xs font-semibold text-green-600">
                  Click to view students
                </p>
        </article>
        
      <h1>I should be able to compare b/w previous and later weekly attendance rate to know percentage increase or decrease... and also monthly attendance rate and quarterly.</h1>
    </section>

{showUnassignedModal && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

        <div className="w-full max-w-4xl rounded-xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b p-5">

                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        Students Without a Class
                    </h2>

                    <p className="text-sm text-slate-500">
                        Total: {unassignedStudentsCount} students
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowUnassignedModal(false)}
                    className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                >
                    ✕
                </button>

            </div>

            {/* Modal Body */}
            <div className="max-h-[65vh] overflow-y-auto p-5">

                {unassignedStudents.length === 0 ? (

                    <p className="py-8 text-center text-slate-500">
                        All students have been assigned to a class.
                    </p>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">NAME</th>
                                    <th className="p-3">EMAIL</th>
                                    <th className="p-3">PHONE NUMBER</th>
                                    <th className="p-3">GENDER</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {unassignedStudents.map((student, index) => (

                                    <tr key={student.id}>

                                        <td className="p-3">
                                            {`${student.first_name} ${student.last_name}`}
                                        </td>

                                        <td className="p-3">
                                            {student.email}
                                        </td>

                                        <td className="p-3">
                                            {student.phone || "NA" }
                                        </td>

                                        <td className="p-3">
                                            {student.gender || "NA"}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t p-4">

                <button
                    type="button"
                    onClick={() => setShowUnassignedModal(false)}
                    className="rounded-lg bg-slate-800 px-5 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                    Close
                </button>

            </div>

        </div>

    </div>
)}
    </>
  );
}

export default SummaryCards;