import "dotenv/config";
import { connectDB, disconnectDB } from "../src/lib/db";
import StudentModel from "../src/models/Student";
import TeacherModel from "../src/models/Teacher";

const STUDENT_TARGET = 100;
const TEACHER_TARGET = 20;

const FIRST_NAMES = [
  "Adeel",
  "Bilal",
  "Farhan",
  "Hassan",
  "Imran",
  "Junaid",
  "Kamran",
  "Laiba",
  "Maria",
  "Nadia",
  "Osama",
  "Parvez",
  "Rida",
  "Saad",
  "Talha",
  "Usman",
  "Waleed",
  "Yasmin",
  "Zara",
  "Zeeshan",
];

const LAST_NAMES = [
  "Ahmed",
  "Ali",
  "Anwar",
  "Bhatti",
  "Chaudhry",
  "Farooq",
  "Habib",
  "Iqbal",
  "Javed",
  "Khan",
  "Mughal",
  "Nasir",
  "Qureshi",
  "Rashid",
  "Saeed",
  "Shaikh",
  "Tariq",
  "Yousaf",
  "Zaman",
];

const CLASS_GROUPS = [
  "Arts",
  "Science",
  "ICS",
  "Pre-Engineering",
  "Pre-Medical",
];

const CLASS_LABELS = ["XI-A", "XI-B", "XI-C", "XII-A", "XII-B", "XII-C"];

const QUALIFICATIONS = [
  "MSc Physics",
  "MSc Mathematics",
  "MSc Chemistry",
  "BS Computer Science",
  "MA English",
  "MBA",
];

const SUBJECT_POOL = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "English",
  "Urdu",
  "Pakistan Studies",
  "Islamiat",
  "Statistics",
];

const randomFrom = <T,>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)];

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomDigits = (length: number) =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");

const randomDateBetween = (start: Date, end: Date) =>
  new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

const uniqueAdmissionNo = (index: number) =>
  `VA-${(index + 1).toString().padStart(3, "0")}`;

const makeStudent = (index: number) => {
  const status = Math.random() > 0.92 ? "left" : "active";
  const admissionFee = randomInt(3000, 9000);
  const monthlyFee = randomInt(2500, 6000);
  const admissionDate = randomDateBetween(
    new Date(new Date().getFullYear() - 1, 0, 1),
    new Date()
  );
  return {
    admissionNo: uniqueAdmissionNo(index),
    name: `${randomFrom(FIRST_NAMES)} ${randomFrom(LAST_NAMES)}`,
    classGroup: randomFrom(CLASS_GROUPS),
    className: randomFrom(CLASS_LABELS),
    dob: randomDateBetween(new Date(2004, 0, 1), new Date(2009, 11, 31)),
    cellNo: `03${randomDigits(9)}`,
    bFormNo: `${randomDigits(5)}-${randomDigits(7)}-${randomDigits(1)}`,
    fatherName: `${randomFrom(FIRST_NAMES)} ${randomFrom(LAST_NAMES)}`,
    fatherCnic: `${randomDigits(5)}-${randomDigits(7)}-${randomDigits(1)}`,
    fatherCellNo: `03${randomDigits(9)}`,
    admissionFee,
    monthlyFee,
    admissionDate,
    status,
    notes:
      status === "left"
        ? "Student moved to another city."
        : "Admitted through Autumn campaign.",
    lastFeePaidOn:
      status === "active"
        ? randomDateBetween(
            new Date(new Date().getFullYear(), new Date().getMonth() - 2, 1),
            new Date()
          )
        : undefined,
  };
};

const makeTeacher = (index: number) => {
  const subjects = SUBJECT_POOL.sort(() => 0.5 - Math.random()).slice(
    0,
    randomInt(1, 3)
  );
  const status = Math.random() > 0.9 ? "left" : "active";
  return {
    name: `${randomFrom(FIRST_NAMES)} ${randomFrom(LAST_NAMES)}`,
    cnic: `${randomDigits(5)}-${randomDigits(7)}-${randomDigits(1)}${index}`,
    qualification: randomFrom(QUALIFICATIONS),
    experience: `${randomInt(2, 12)} years classroom experience`,
    salary: randomInt(30000, 90000),
    subjects,
    status,
    joinedOn: randomDateBetween(new Date(2018, 0, 1), new Date()),
    leftOn:
      status === "left"
        ? randomDateBetween(new Date(2022, 0, 1), new Date())
        : undefined,
  };
};

async function seed() {
  await connectDB();

  const [existingStudents, existingTeachers] = await Promise.all([
    StudentModel.countDocuments(),
    TeacherModel.countDocuments(),
  ]);

  const studentsNeeded = Math.max(0, STUDENT_TARGET - existingStudents);
  const teachersNeeded = Math.max(0, TEACHER_TARGET - existingTeachers);

  if (studentsNeeded === 0 && teachersNeeded === 0) {
    console.log(
      `No seed required. Already have ${existingStudents} students and ${existingTeachers} teachers.`
    );
    await disconnectDB();
    return;
  }

  if (studentsNeeded > 0) {
    const studentPayload = Array.from({ length: studentsNeeded }, (_, idx) =>
      makeStudent(existingStudents + idx)
    );
    await StudentModel.insertMany(studentPayload);
    console.log(`Added ${studentsNeeded} demo students.`);
  }

  if (teachersNeeded > 0) {
    const teacherPayload = Array.from({ length: teachersNeeded }, (_, idx) =>
      makeTeacher(existingTeachers + idx)
    );
    await TeacherModel.insertMany(teacherPayload);
    console.log(`Added ${teachersNeeded} demo teachers.`);
  }

  await disconnectDB();
}

seed()
  .then(() => {
    console.log("Seeding completed.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });


