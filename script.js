// Project SparkL — simulated student records sourced from the supplied workbook
// (Milestone_2_Task_2_Subtask_1.xlsx). All records are fictional.
// familyBackground is null because the workbook has no such column.
let students = [
  {"uid": "SIM001", "name": "Aarav Kumar", "centre": "Centre 1", "motherTongue": "Kannada", "schoolGrade": "Class 4", "gender": "Male", "dateOfBirth": "2015-04-12", "schoolName": "Government Primary School", "medium": "Kannada", "enrolmentMonth": "2025-06", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM002", "name": "Ananya Rao", "centre": "Centre 1", "motherTongue": "Telugu", "schoolGrade": "Class 5", "gender": "Female", "dateOfBirth": "2014-11-03", "schoolName": "Government Primary School", "medium": "Kannada", "enrolmentMonth": "2024-07", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM003", "name": "Ishaan Patel", "centre": "Centre 1", "motherTongue": "Hindi", "schoolGrade": "Class 3", "gender": "Male", "dateOfBirth": "2016-02-21", "schoolName": "Local Public School", "medium": "English", "enrolmentMonth": "2025-08", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM004", "name": "Meera Reddy", "centre": "Centre 2", "motherTongue": "Telugu", "schoolGrade": "Class 4", "gender": "Female", "dateOfBirth": "2015-08-17", "schoolName": "Government Higher Primary School", "medium": "Telugu", "enrolmentMonth": "2025-05", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM005", "name": "Vihaan Shetty", "centre": "Centre 2", "motherTongue": "Kannada", "schoolGrade": "Class 5", "gender": "Male", "dateOfBirth": "2014-06-09", "schoolName": "Government Primary School", "medium": "Kannada", "enrolmentMonth": "2024-06", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM006", "name": "Diya Nair", "centre": "Centre 2", "motherTongue": "Malayalam", "schoolGrade": "Class 3", "gender": "Female", "dateOfBirth": "2016-01-14", "schoolName": "Community School", "medium": "English", "enrolmentMonth": "2025-07", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM007", "name": "Kabir Singh", "centre": "Centre 3", "motherTongue": "Hindi", "schoolGrade": "Class 4", "gender": "Male", "dateOfBirth": "2015-09-25", "schoolName": "Government Primary School", "medium": "Hindi", "enrolmentMonth": "2025-06", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM008", "name": "Saanvi Das", "centre": "Centre 3", "motherTongue": "Bengali", "schoolGrade": "Class 5", "gender": "Female", "dateOfBirth": "2014-03-30", "schoolName": "Local Public School", "medium": "English", "enrolmentMonth": "2024-08", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM009", "name": "Reyansh Gowda", "centre": "Centre 4", "motherTongue": "Kannada", "schoolGrade": "Class 3", "gender": "Male", "dateOfBirth": "2016-07-11", "schoolName": "Government Primary School", "medium": "Kannada", "enrolmentMonth": "2025-09", "exitMonth": null, "familyBackground": null},
  {"uid": "SIM010", "name": "Aadhya Sharma", "centre": "Centre 4", "motherTongue": "Hindi", "schoolGrade": "Class 4", "gender": "Female", "dateOfBirth": "2015-12-05", "schoolName": "Community School", "medium": "Hindi", "enrolmentMonth": "2025-07", "exitMonth": null, "familyBackground": null}
];

// Additional students created through the prototype are persisted separately from the
// original simulated workbook records. Their related records use the generated UID.
const STUDENT_STORAGE_KEY = "sparkl_registered_students_v1";
const CENTRE_CODES = {
  "Snehghar Home": "SH",
  "Shankara Build Pro Boys Home": "SB",
  "Lakshya Udaan Home": "LU",
  "Champion Boys Home": "CB",
  "Rainbow Home for Girls": "RH",
  "Free Basics Girls Home": "FB"
};
const CENTRE_NAMES = Object.keys(CENTRE_CODES);
function loadRegisteredStudents() {
  try {
    const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(s =>
      s && typeof s.uid === "string" && typeof s.name === "string" &&
      CENTRE_NAMES.includes(s.centre) && !students.some(existing => existing.uid === s.uid)
    ) : [];
  } catch { return []; }
}
function persistRegisteredStudents() {
  try { localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(students.filter(s => s.isNewStudent))); return true; }
  catch { showToast("Could not save the new student in browser storage.", true); return false; }
}
students.push(...loadRegisteredStudents());

function generateStudentUID(centre, enrolmentMonth) {
  const code = CENTRE_CODES[centre];
  const year = String(enrolmentMonth).slice(2, 4);
  const prefix = year + code;
  let max = 0;
  students.forEach(student => {
    const match = new RegExp("^" + prefix + "(\\d{3})C?$").exec(student.uid || "");
    if (match) max = Math.max(max, Number(match[1]));
  });
  return prefix + String(max + 1).padStart(3, "0");
}

// Row layouts mirror the workbook sheets. Every row is linked to a student by UID.
// My Class: [uid, academicYear, subject, startingLevel, endingLevel]
const myClassRecords = [
  ["SIM001", "2025-26", "Kannada", "Level A", "Level A"],
  ["SIM001", "2025-26", "English", "Level B", "Level C"],
  ["SIM001", "2025-26", "Mathematics", "Level C", "Level C"],
  ["SIM001", "2026-27", "Kannada", "Level B", "Level C"],
  ["SIM001", "2026-27", "English", "Level C", "Level C"],
  ["SIM001", "2026-27", "Mathematics", "Level A", "Level B"],
  ["SIM002", "2025-26", "Kannada", "Level B", "Level C"],
  ["SIM002", "2025-26", "English", "Level C", "Level C"],
  ["SIM002", "2025-26", "Mathematics", "Level A", "Level B"],
  ["SIM002", "2026-27", "Kannada", "Level C", "Level C"],
  ["SIM002", "2026-27", "English", "Level A", "Level B"],
  ["SIM002", "2026-27", "Mathematics", "Level B", "Level B"],
  ["SIM003", "2025-26", "Kannada", "Level C", "Level C"],
  ["SIM003", "2025-26", "English", "Level A", "Level B"],
  ["SIM003", "2025-26", "Mathematics", "Level B", "Level B"],
  ["SIM003", "2026-27", "Kannada", "Level A", "Level B"],
  ["SIM003", "2026-27", "English", "Level B", "Level B"],
  ["SIM003", "2026-27", "Mathematics", "Level C", "Level C"],
  ["SIM004", "2025-26", "Kannada", "Level A", "Level B"],
  ["SIM004", "2025-26", "English", "Level B", "Level B"],
  ["SIM004", "2025-26", "Mathematics", "Level C", "Level C"],
  ["SIM004", "2026-27", "Kannada", "Level B", "Level B"],
  ["SIM004", "2026-27", "English", "Level C", "Level C"],
  ["SIM004", "2026-27", "Mathematics", "Level A", "Level A"],
  ["SIM005", "2025-26", "Kannada", "Level B", "Level B"],
  ["SIM005", "2025-26", "English", "Level C", "Level C"],
  ["SIM005", "2025-26", "Mathematics", "Level A", "Level A"],
  ["SIM005", "2026-27", "Kannada", "Level C", "Level C"],
  ["SIM005", "2026-27", "English", "Level A", "Level A"],
  ["SIM005", "2026-27", "Mathematics", "Level B", "Level C"],
  ["SIM006", "2025-26", "Kannada", "Level C", "Level C"],
  ["SIM006", "2025-26", "English", "Level A", "Level A"],
  ["SIM006", "2025-26", "Mathematics", "Level B", "Level C"],
  ["SIM006", "2026-27", "Kannada", "Level A", "Level A"],
  ["SIM006", "2026-27", "English", "Level B", "Level C"],
  ["SIM006", "2026-27", "Mathematics", "Level C", "Level C"],
  ["SIM007", "2025-26", "Kannada", "Level A", "Level A"],
  ["SIM007", "2025-26", "English", "Level B", "Level C"],
  ["SIM007", "2025-26", "Mathematics", "Level C", "Level C"],
  ["SIM007", "2026-27", "Kannada", "Level B", "Level C"],
  ["SIM007", "2026-27", "English", "Level C", "Level C"],
  ["SIM007", "2026-27", "Mathematics", "Level A", "Level B"],
  ["SIM008", "2025-26", "Kannada", "Level B", "Level C"],
  ["SIM008", "2025-26", "English", "Level C", "Level C"],
  ["SIM008", "2025-26", "Mathematics", "Level A", "Level B"],
  ["SIM008", "2026-27", "Kannada", "Level C", "Level C"],
  ["SIM008", "2026-27", "English", "Level A", "Level B"],
  ["SIM008", "2026-27", "Mathematics", "Level B", "Level B"],
  ["SIM009", "2025-26", "Kannada", "Level C", "Level C"],
  ["SIM009", "2025-26", "English", "Level A", "Level B"],
  ["SIM009", "2025-26", "Mathematics", "Level B", "Level B"],
  ["SIM009", "2026-27", "Kannada", "Level A", "Level B"],
  ["SIM009", "2026-27", "English", "Level B", "Level B"],
  ["SIM009", "2026-27", "Mathematics", "Level C", "Level C"],
  ["SIM010", "2025-26", "Kannada", "Level A", "Level B"],
  ["SIM010", "2025-26", "English", "Level B", "Level B"],
  ["SIM010", "2025-26", "Mathematics", "Level C", "Level C"],
  ["SIM010", "2026-27", "Kannada", "Level B", "Level B"],
  ["SIM010", "2026-27", "English", "Level C", "Level C"],
  ["SIM010", "2026-27", "Mathematics", "Level A", "Level A"]
];

// Assessments: [uid, academicYear, subject, testNumber, recordedLevel, educatorRemarks]
const assessmentRecords = [
  ["SIM001", "2025-26", "Kannada", 1, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM001", "2025-26", "Kannada", 2, "Level A", "Shows steady improvement and participates actively in class."],
  ["SIM001", "2025-26", "Kannada", 3, "Level B", "Should practise regularly to strengthen understanding."],
  ["SIM001", "2025-26", "Kannada", 4, "Level A", "Has improved accuracy compared with earlier practice."],
  ["SIM001", "2025-26", "English", 1, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM001", "2025-26", "English", 2, "Level C", "Needs additional support to build confidence in this subject."],
  ["SIM001", "2025-26", "English", 3, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM001", "2025-26", "English", 4, "Level C", "Responds well to individual guidance and examples."],
  ["SIM001", "2025-26", "Mathematics", 1, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM001", "2025-26", "Mathematics", 2, "Level C", "Shows gradual progress; continued practice is recommended."],
  ["SIM001", "2025-26", "Mathematics", 3, "Level C", "Needs more revision of the topics covered in class."],
  ["SIM001", "2025-26", "Mathematics", 4, "Level C", "Understands the basic concepts but needs more practice."],
  ["SIM001", "2026-27", "Kannada", 1, "Level C", "Shows steady improvement and participates actively in class."],
  ["SIM001", "2026-27", "Kannada", 2, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM001", "2026-27", "Kannada", 3, "Level C", "Participates well and responds positively to feedback."],
  ["SIM001", "2026-27", "Kannada", 4, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM001", "2026-27", "English", 1, "Level C", "Can explain some concepts but needs further practice."],
  ["SIM001", "2026-27", "English", 2, "Level C", "Performs well in class activities and follows instructions."],
  ["SIM001", "2026-27", "English", 3, "Level C", "Shows steady improvement and participates actively in class."],
  ["SIM001", "2026-27", "English", 4, "Level C", "Responds well to individual guidance and examples."],
  ["SIM001", "2026-27", "Mathematics", 1, "Level B", "Participates well and responds positively to feedback."],
  ["SIM001", "2026-27", "Mathematics", 2, "Level A", "Responds well to individual guidance and examples."],
  ["SIM001", "2026-27", "Mathematics", 3, "Level B", "Needs more revision of the topics covered in class."],
  ["SIM001", "2026-27", "Mathematics", 4, "Level A", "Has improved accuracy compared with earlier practice."],
  ["SIM002", "2025-26", "Kannada", 1, "Level B", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM002", "2025-26", "Kannada", 2, "Level C", "Shows gradual progress; continued practice is recommended."],
  ["SIM002", "2025-26", "Kannada", 3, "Level B", "Should practise regularly to strengthen understanding."],
  ["SIM002", "2025-26", "Kannada", 4, "Level C", "Shows steady improvement and participates actively in class."],
  ["SIM002", "2025-26", "English", 1, "Level C", "Can solve familiar problems independently."],
  ["SIM002", "2025-26", "English", 2, "Level C", "Needs more revision of the topics covered in class."],
  ["SIM002", "2025-26", "English", 3, "Level C", "Understands the lesson but needs to work on consistency."],
  ["SIM002", "2025-26", "English", 4, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM002", "2025-26", "Mathematics", 1, "Level A", "Needs additional support to build confidence in this subject."],
  ["SIM002", "2025-26", "Mathematics", 2, "Level B", "Participates well and responds positively to feedback."],
  ["SIM002", "2025-26", "Mathematics", 3, "Level A", "Understands the lesson but needs to work on consistency."],
  ["SIM002", "2025-26", "Mathematics", 4, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM002", "2026-27", "Kannada", 1, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM002", "2026-27", "Kannada", 2, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM002", "2026-27", "Kannada", 3, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM002", "2026-27", "Kannada", 4, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM002", "2026-27", "English", 1, "Level B", "Completes most activities correctly with occasional help."],
  ["SIM002", "2026-27", "English", 2, "Level A", "Performs well in class activities and follows instructions."],
  ["SIM002", "2026-27", "English", 3, "Level B", "Should practise regularly to strengthen understanding."],
  ["SIM002", "2026-27", "English", 4, "Level A", "Understands the basic concepts but needs more practice."],
  ["SIM002", "2026-27", "Mathematics", 1, "Level B", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM002", "2026-27", "Mathematics", 2, "Level C", "Responds well to individual guidance and examples."],
  ["SIM002", "2026-27", "Mathematics", 3, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM002", "2026-27", "Mathematics", 4, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM003", "2025-26", "Kannada", 1, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM003", "2025-26", "Kannada", 2, "Level C", "Responds well to individual guidance and examples."],
  ["SIM003", "2025-26", "Kannada", 3, "Level C", "Shows interest in learning and asks relevant questions."],
  ["SIM003", "2025-26", "Kannada", 4, "Level C", "Performs well in class activities and follows instructions."],
  ["SIM003", "2025-26", "English", 1, "Level A", "Completes most activities correctly with occasional help."],
  ["SIM003", "2025-26", "English", 2, "Level B", "Shows gradual progress; continued practice is recommended."],
  ["SIM003", "2025-26", "English", 3, "Level A", "Participates well and responds positively to feedback."],
  ["SIM003", "2025-26", "English", 4, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM003", "2025-26", "Mathematics", 1, "Level C", "Understands the basic concepts but needs more practice."],
  ["SIM003", "2025-26", "Mathematics", 2, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM003", "2025-26", "Mathematics", 3, "Level C", "Shows interest in learning and asks relevant questions."],
  ["SIM003", "2025-26", "Mathematics", 4, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM003", "2026-27", "Kannada", 1, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM003", "2026-27", "Kannada", 2, "Level A", "Demonstrates good progress in this assessment."],
  ["SIM003", "2026-27", "Kannada", 3, "Level B", "Is developing a better understanding of the concepts."],
  ["SIM003", "2026-27", "Kannada", 4, "Level A", "Should practise regularly to strengthen understanding."],
  ["SIM003", "2026-27", "English", 1, "Level B", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM003", "2026-27", "English", 2, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM003", "2026-27", "English", 3, "Level B", "Can solve familiar problems independently."],
  ["SIM003", "2026-27", "English", 4, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM003", "2026-27", "Mathematics", 1, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM003", "2026-27", "Mathematics", 2, "Level C", "Participates well and responds positively to feedback."],
  ["SIM003", "2026-27", "Mathematics", 3, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM003", "2026-27", "Mathematics", 4, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM004", "2025-26", "Kannada", 1, "Level A", "Performs well in class activities and follows instructions."],
  ["SIM004", "2025-26", "Kannada", 2, "Level B", "Can solve familiar problems independently."],
  ["SIM004", "2025-26", "Kannada", 3, "Level A", "Responds well to individual guidance and examples."],
  ["SIM004", "2025-26", "Kannada", 4, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM004", "2025-26", "English", 1, "Level C", "Can solve familiar problems independently."],
  ["SIM004", "2025-26", "English", 2, "Level B", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM004", "2025-26", "English", 3, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM004", "2025-26", "English", 4, "Level B", "Should practise regularly to strengthen understanding."],
  ["SIM004", "2025-26", "Mathematics", 1, "Level C", "Responds well to individual guidance and examples."],
  ["SIM004", "2025-26", "Mathematics", 2, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM004", "2025-26", "Mathematics", 3, "Level C", "Understands the lesson but needs to work on consistency."],
  ["SIM004", "2025-26", "Mathematics", 4, "Level C", "Understands the basic concepts but needs more practice."],
  ["SIM004", "2026-27", "Kannada", 1, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM004", "2026-27", "Kannada", 2, "Level C", "Understands the basic concepts but needs more practice."],
  ["SIM004", "2026-27", "Kannada", 3, "Level B", "Understands the lesson but needs to work on consistency."],
  ["SIM004", "2026-27", "Kannada", 4, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM004", "2026-27", "English", 1, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM004", "2026-27", "English", 2, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM004", "2026-27", "English", 3, "Level C", "Participates well and responds positively to feedback."],
  ["SIM004", "2026-27", "English", 4, "Level C", "Shows gradual progress; continued practice is recommended."],
  ["SIM004", "2026-27", "Mathematics", 1, "Level A", "Understands the lesson but needs to work on consistency."],
  ["SIM004", "2026-27", "Mathematics", 2, "Level B", "Participates well and responds positively to feedback."],
  ["SIM004", "2026-27", "Mathematics", 3, "Level A", "Makes an effort to complete activities and improve."],
  ["SIM004", "2026-27", "Mathematics", 4, "Level B", "Is developing a better understanding of the concepts."],
  ["SIM005", "2025-26", "Kannada", 1, "Level C", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM005", "2025-26", "Kannada", 2, "Level B", "Needs additional support to build confidence in this subject."],
  ["SIM005", "2025-26", "Kannada", 3, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM005", "2025-26", "Kannada", 4, "Level B", "Needs additional support to build confidence in this subject."],
  ["SIM005", "2025-26", "English", 1, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM005", "2025-26", "English", 2, "Level C", "Responds well to individual guidance and examples."],
  ["SIM005", "2025-26", "English", 3, "Level C", "Responds well to individual guidance and examples."],
  ["SIM005", "2025-26", "English", 4, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM005", "2025-26", "Mathematics", 1, "Level B", "Shows gradual progress; continued practice is recommended."],
  ["SIM005", "2025-26", "Mathematics", 2, "Level A", "Needs more revision of the topics covered in class."],
  ["SIM005", "2025-26", "Mathematics", 3, "Level B", "Shows gradual progress; continued practice is recommended."],
  ["SIM005", "2025-26", "Mathematics", 4, "Level A", "Is developing a better understanding of the concepts."],
  ["SIM005", "2026-27", "Kannada", 1, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM005", "2026-27", "Kannada", 2, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM005", "2026-27", "Kannada", 3, "Level C", "Needs additional support to build confidence in this subject."],
  ["SIM005", "2026-27", "Kannada", 4, "Level C", "Can explain some concepts but needs further practice."],
  ["SIM005", "2026-27", "English", 1, "Level A", "Makes an effort to complete activities and improve."],
  ["SIM005", "2026-27", "English", 2, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM005", "2026-27", "English", 3, "Level A", "Understands the basic concepts but needs more practice."],
  ["SIM005", "2026-27", "English", 4, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM005", "2026-27", "Mathematics", 1, "Level C", "Needs additional support to build confidence in this subject."],
  ["SIM005", "2026-27", "Mathematics", 2, "Level B", "Can solve familiar problems independently."],
  ["SIM005", "2026-27", "Mathematics", 3, "Level C", "Needs more revision of the topics covered in class."],
  ["SIM005", "2026-27", "Mathematics", 4, "Level B", "Performs well in class activities and follows instructions."],
  ["SIM006", "2025-26", "Kannada", 1, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM006", "2025-26", "Kannada", 2, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM006", "2025-26", "Kannada", 3, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM006", "2025-26", "Kannada", 4, "Level C", "Performs well in class activities and follows instructions."],
  ["SIM006", "2025-26", "English", 1, "Level B", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM006", "2025-26", "English", 2, "Level A", "Can explain some concepts but needs further practice."],
  ["SIM006", "2025-26", "English", 3, "Level B", "Should practise regularly to strengthen understanding."],
  ["SIM006", "2025-26", "English", 4, "Level A", "Responds well to individual guidance and examples."],
  ["SIM006", "2025-26", "Mathematics", 1, "Level B", "Shows steady improvement and participates actively in class."],
  ["SIM006", "2025-26", "Mathematics", 2, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM006", "2025-26", "Mathematics", 3, "Level B", "Responds well to individual guidance and examples."],
  ["SIM006", "2025-26", "Mathematics", 4, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM006", "2026-27", "Kannada", 1, "Level A", "Understands the lesson but needs to work on consistency."],
  ["SIM006", "2026-27", "Kannada", 2, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM006", "2026-27", "Kannada", 3, "Level A", "Shows interest in learning and asks relevant questions."],
  ["SIM006", "2026-27", "Kannada", 4, "Level B", "Needs more revision of the topics covered in class."],
  ["SIM006", "2026-27", "English", 1, "Level C", "Can solve familiar problems independently."],
  ["SIM006", "2026-27", "English", 2, "Level B", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM006", "2026-27", "English", 3, "Level C", "Shows steady improvement and participates actively in class."],
  ["SIM006", "2026-27", "English", 4, "Level B", "Should practise regularly to strengthen understanding."],
  ["SIM006", "2026-27", "Mathematics", 1, "Level C", "Can explain some concepts but needs further practice."],
  ["SIM006", "2026-27", "Mathematics", 2, "Level C", "Can solve familiar problems independently."],
  ["SIM006", "2026-27", "Mathematics", 3, "Level C", "Can explain some concepts but needs further practice."],
  ["SIM006", "2026-27", "Mathematics", 4, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM007", "2025-26", "Kannada", 1, "Level B", "Shows interest in learning and asks relevant questions."],
  ["SIM007", "2025-26", "Kannada", 2, "Level A", "Can explain some concepts but needs further practice."],
  ["SIM007", "2025-26", "Kannada", 3, "Level B", "Performs well in class activities and follows instructions."],
  ["SIM007", "2025-26", "Kannada", 4, "Level A", "Participates well and responds positively to feedback."],
  ["SIM007", "2025-26", "English", 1, "Level B", "Needs additional support to build confidence in this subject."],
  ["SIM007", "2025-26", "English", 2, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM007", "2025-26", "English", 3, "Level B", "Can solve familiar problems independently."],
  ["SIM007", "2025-26", "English", 4, "Level C", "Responds well to individual guidance and examples."],
  ["SIM007", "2025-26", "Mathematics", 1, "Level C", "Can explain some concepts but needs further practice."],
  ["SIM007", "2025-26", "Mathematics", 2, "Level C", "Shows steady improvement and participates actively in class."],
  ["SIM007", "2025-26", "Mathematics", 3, "Level C", "Performs well in class activities and follows instructions."],
  ["SIM007", "2025-26", "Mathematics", 4, "Level C", "Understands the lesson but needs to work on consistency."],
  ["SIM007", "2026-27", "Kannada", 1, "Level C", "Makes an effort to complete activities and improve."],
  ["SIM007", "2026-27", "Kannada", 2, "Level B", "Shows steady improvement and participates actively in class."],
  ["SIM007", "2026-27", "Kannada", 3, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM007", "2026-27", "Kannada", 4, "Level B", "Completes most activities correctly with occasional help."],
  ["SIM007", "2026-27", "English", 1, "Level C", "Shows interest in learning and asks relevant questions."],
  ["SIM007", "2026-27", "English", 2, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM007", "2026-27", "English", 3, "Level C", "Understands the basic concepts but needs more practice."],
  ["SIM007", "2026-27", "English", 4, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM007", "2026-27", "Mathematics", 1, "Level B", "Shows gradual progress; continued practice is recommended."],
  ["SIM007", "2026-27", "Mathematics", 2, "Level A", "Completes tasks with some guidance from the educator."],
  ["SIM007", "2026-27", "Mathematics", 3, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM007", "2026-27", "Mathematics", 4, "Level A", "Makes an effort to complete activities and improve."],
  ["SIM008", "2025-26", "Kannada", 1, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM008", "2025-26", "Kannada", 2, "Level C", "Responds well to individual guidance and examples."],
  ["SIM008", "2025-26", "Kannada", 3, "Level B", "Needs additional support to build confidence in this subject."],
  ["SIM008", "2025-26", "Kannada", 4, "Level C", "Needs additional support to build confidence in this subject."],
  ["SIM008", "2025-26", "English", 1, "Level C", "Makes an effort to complete activities and improve."],
  ["SIM008", "2025-26", "English", 2, "Level C", "Responds well to individual guidance and examples."],
  ["SIM008", "2025-26", "English", 3, "Level C", "Can solve familiar problems independently."],
  ["SIM008", "2025-26", "English", 4, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM008", "2025-26", "Mathematics", 1, "Level A", "Can explain some concepts but needs further practice."],
  ["SIM008", "2025-26", "Mathematics", 2, "Level B", "Performs well in class activities and follows instructions."],
  ["SIM008", "2025-26", "Mathematics", 3, "Level A", "Needs more revision of the topics covered in class."],
  ["SIM008", "2025-26", "Mathematics", 4, "Level B", "Participates well and responds positively to feedback."],
  ["SIM008", "2026-27", "Kannada", 1, "Level C", "Responds well to individual guidance and examples."],
  ["SIM008", "2026-27", "Kannada", 2, "Level C", "Participates well and responds positively to feedback."],
  ["SIM008", "2026-27", "Kannada", 3, "Level C", "Shows interest in learning and asks relevant questions."],
  ["SIM008", "2026-27", "Kannada", 4, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM008", "2026-27", "English", 1, "Level B", "Completes most activities correctly with occasional help."],
  ["SIM008", "2026-27", "English", 2, "Level A", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM008", "2026-27", "English", 3, "Level B", "Can explain some concepts but needs further practice."],
  ["SIM008", "2026-27", "English", 4, "Level A", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM008", "2026-27", "Mathematics", 1, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM008", "2026-27", "Mathematics", 2, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM008", "2026-27", "Mathematics", 3, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM008", "2026-27", "Mathematics", 4, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM009", "2025-26", "Kannada", 1, "Level C", "Understands the lesson but needs to work on consistency."],
  ["SIM009", "2025-26", "Kannada", 2, "Level C", "Shows steady improvement and participates actively in class."],
  ["SIM009", "2025-26", "Kannada", 3, "Level C", "Shows gradual progress; continued practice is recommended."],
  ["SIM009", "2025-26", "Kannada", 4, "Level C", "Responds well to individual guidance and examples."],
  ["SIM009", "2025-26", "English", 1, "Level A", "Has improved accuracy compared with earlier practice."],
  ["SIM009", "2025-26", "English", 2, "Level B", "Shows gradual progress; continued practice is recommended."],
  ["SIM009", "2025-26", "English", 3, "Level A", "Has improved accuracy compared with earlier practice."],
  ["SIM009", "2025-26", "English", 4, "Level B", "Shows steady improvement and participates actively in class."],
  ["SIM009", "2025-26", "Mathematics", 1, "Level C", "Completes tasks with some guidance from the educator."],
  ["SIM009", "2025-26", "Mathematics", 2, "Level B", "Understands the basic concepts but needs more practice."],
  ["SIM009", "2025-26", "Mathematics", 3, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM009", "2025-26", "Mathematics", 4, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM009", "2026-27", "Kannada", 1, "Level B", "Understands the basic concepts but needs more practice."],
  ["SIM009", "2026-27", "Kannada", 2, "Level A", "Understands the lesson but needs to work on consistency."],
  ["SIM009", "2026-27", "Kannada", 3, "Level B", "Completes tasks with some guidance from the educator."],
  ["SIM009", "2026-27", "Kannada", 4, "Level A", "Can explain some concepts but needs further practice."],
  ["SIM009", "2026-27", "English", 1, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM009", "2026-27", "English", 2, "Level C", "Should practise regularly to strengthen understanding."],
  ["SIM009", "2026-27", "English", 3, "Level B", "Makes an effort to complete activities and improve."],
  ["SIM009", "2026-27", "English", 4, "Level C", "Participates well and responds positively to feedback."],
  ["SIM009", "2026-27", "Mathematics", 1, "Level C", "Responds well to individual guidance and examples."],
  ["SIM009", "2026-27", "Mathematics", 2, "Level C", "Needs additional support to build confidence in this subject."],
  ["SIM009", "2026-27", "Mathematics", 3, "Level C", "Shows gradual progress; continued practice is recommended."],
  ["SIM009", "2026-27", "Mathematics", 4, "Level C", "Shows gradual progress; continued practice is recommended."],
  ["SIM010", "2025-26", "Kannada", 1, "Level A", "Makes an effort to complete activities and improve."],
  ["SIM010", "2025-26", "Kannada", 2, "Level B", "Has improved accuracy compared with earlier practice."],
  ["SIM010", "2025-26", "Kannada", 3, "Level A", "Makes an effort to complete activities and improve."],
  ["SIM010", "2025-26", "Kannada", 4, "Level B", "Needs more revision of the topics covered in class."],
  ["SIM010", "2025-26", "English", 1, "Level C", "Participates well and responds positively to feedback."],
  ["SIM010", "2025-26", "English", 2, "Level B", "Demonstrates good progress in this assessment."],
  ["SIM010", "2025-26", "English", 3, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM010", "2025-26", "English", 4, "Level B", "Needs more revision of the topics covered in class."],
  ["SIM010", "2025-26", "Mathematics", 1, "Level C", "Completes most activities correctly with occasional help."],
  ["SIM010", "2025-26", "Mathematics", 2, "Level C", "Needs more revision of the topics covered in class."],
  ["SIM010", "2025-26", "Mathematics", 3, "Level C", "Needs more revision of the topics covered in class."],
  ["SIM010", "2025-26", "Mathematics", 4, "Level C", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM010", "2026-27", "Kannada", 1, "Level B", "Understands the basic concepts but needs more practice."],
  ["SIM010", "2026-27", "Kannada", 2, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM010", "2026-27", "Kannada", 3, "Level B", "Understands the basic concepts but needs more practice."],
  ["SIM010", "2026-27", "Kannada", 4, "Level C", "Is developing a better understanding of the concepts."],
  ["SIM010", "2026-27", "English", 1, "Level C", "Understands the lesson but needs to work on consistency."],
  ["SIM010", "2026-27", "English", 2, "Level C", "Demonstrates good progress in this assessment."],
  ["SIM010", "2026-27", "English", 3, "Level C", "Has improved accuracy compared with earlier practice."],
  ["SIM010", "2026-27", "English", 4, "Level C", "Participates well and responds positively to feedback."],
  ["SIM010", "2026-27", "Mathematics", 1, "Level A", "Participates well and responds positively to feedback."],
  ["SIM010", "2026-27", "Mathematics", 2, "Level B", "Responds well to individual guidance and examples."],
  ["SIM010", "2026-27", "Mathematics", 3, "Level A", "Demonstrates confidence while attempting familiar tasks."],
  ["SIM010", "2026-27", "Mathematics", 4, "Level B", "Needs additional support to build confidence in this subject."]
];

// FICTIONAL date-wise attendance, generated for this prototype from the sample monthly counts.
// uid -> "YYYY-MM" -> "<day><P|A> ...". Only listed dates are attendance days.
// No dates after 16 December 2026 or before a student's enrolment month.
const attendanceDates = {
 "SIM001": {
  "2026-01": "1P 2P 9A 16P 20P 22P 26P 29P 30P",
  "2026-02": "2P 3A 9P 11P 13P 16P 18P 19P 20P 25A",
  "2026-03": "4P 5P 6A 9A 12P 13P 17P 19A 21P 25P 28P",
  "2026-04": "3P 8P 9P 11P 16P 21P 22P 23P 25P 27P 28P 30P",
  "2026-05": "5P 6P 14A 15P 16P 19P 21P 27P",
  "2025-06": "3P 7P 9P 11P 12P 17P 18A 25A 30P",
  "2025-07": "2P 4P 11P 14P 18P 19A 25P 28A 30P 31A",
  "2025-08": "2P 4P 9P 11P 12P 15P 21P 22P 23P 28P 29P",
  "2025-09": "2P 3P 6P 11P 13P 16P 23P 24P 25P 27P 29P 30A",
  "2025-10": "2P 3P 4P 7P 17A 25A 28P 30P",
  "2025-11": "3A 5P 12P 13A 18A 20P 25P 26P 27P",
  "2025-12": "1P 3P 4P 8P 9P 11P 12P 16P 25P 27P",
  "2026-06": "1P 4P 5P 13P 15A 16A 19P 20P 27P 29P",
  "2026-07": "1P 2P 4P 10A 17P 18P 21P 24A 28P 29A 30P",
  "2026-08": "6P 8P 10P 14P 15P 17P 24P 26P 27P 28P 29P 31P",
  "2026-09": "5P 8P 9P 19P 22A 23P 29P 30P",
  "2026-10": "2P 8P 12A 14P 19P 20P 23P 24P 31A",
  "2026-11": "3P 4P 5P 6P 7A 17A 23P 25A 28P 30P",
  "2026-12": "1P 2P 3P 5P 7P 8P 10P 11P 12P 14P 15P"
 },
 "SIM002": {
  "2026-01": "1P 2A 3A 9P 16P 20P 22P 26P 29P 30P",
  "2026-02": "2A 3P 9P 11A 13P 16P 18P 19P 20A 23P 25P",
  "2026-03": "2P 4P 5P 6P 9P 12P 13P 17P 19P 21P 25P 28P",
  "2026-04": "3P 8P 11P 16P 25P 27P 28A 30P",
  "2026-05": "5P 6P 14P 15P 16A 19P 21A 23P 27P",
  "2025-06": "3P 7P 9P 11P 12P 16P 17A 18A 25A 30P",
  "2025-07": "2P 4P 11P 14P 17P 18P 19P 25P 28P 30P 31P",
  "2025-08": "2P 4P 9P 11P 12P 15P 21A 22P 23P 26P 28P 29P",
  "2025-09": "6P 13P 16A 23P 24P 27A 29P 30P",
  "2025-10": "2P 3P 4P 7P 16P 17P 25A 28A 30A",
  "2025-11": "3P 5P 11P 12P 13P 18P 20P 25P 26P 27P",
  "2025-12": "1P 3P 4P 8P 9P 11A 12P 16P 17P 25P 27P",
  "2026-06": "1P 4A 5P 13P 15P 16A 19P 20P 25P 27A 29P",
  "2026-07": "1P 2P 4P 7P 10P 17P 18P 21P 24P 28P 29P 30P",
  "2026-08": "8P 10P 14P 15P 17P 26P 27P 31A",
  "2026-09": "5P 8P 9P 19P 22P 23A 25P 29P 30A",
  "2026-10": "2A 8P 12P 14A 17P 19P 20P 23A 24P 31P",
  "2026-11": "3P 4P 5P 6P 7P 17P 20P 23P 25P 28P 30P",
  "2026-12": "1P 2P 3P 5P 7P 8P 10P 11P 12P 14P 15P 16A"
 },
 "SIM003": {
  "2026-01": "1P 2P 3P 9P 16A 20P 22P 26P 27A 29P 30A",
  "2026-02": "2P 3P 9P 11P 13P 16P 18P 19P 20P 23P 25P 28P",
  "2026-03": "4P 6P 12P 13P 19A 21P 25P 28P",
  "2026-04": "3P 8P 9P 11A 16P 25P 27P 28A 30P",
  "2026-05": "5P 6P 14A 15A 16P 18P 19P 21P 23P 27A",
  "2025-08": "9P 11P 12A 15P 22P 23P 28P 29A",
  "2025-09": "2P 6A 13P 16A 23P 24P 27A 29P 30P",
  "2025-10": "2P 3P 4P 6P 7P 16P 17P 25P 28P 30P",
  "2025-11": "3P 5A 11P 12P 13P 18P 19P 20P 25P 26P 27P",
  "2025-12": "1P 3P 4P 5P 8P 9P 11P 12A 16P 17P 25A 27P",
  "2026-06": "1P 4P 5P 13P 15P 16P 19P 20P 24P 25P 27P 29P",
  "2026-07": "1P 2P 4P 10A 18P 24P 29P 30P",
  "2026-08": "6P 8A 10P 14P 15P 17P 26P 27P 31A",
  "2026-09": "5P 7A 8P 9P 19P 22P 23A 25A 29P 30P",
  "2026-10": "2P 8P 12P 14P 15P 17P 19P 20P 23P 24P 31P",
  "2026-11": "2P 3P 4P 5P 6P 7P 17P 20P 23P 25A 28P 30P",
  "2026-12": "2P 5A 7P 8P 10P 11A 12P 14P"
 },
 "SIM004": {
  "2026-01": "2P 5P 7P 12P 15P 16P 17P 22P 23P 26P 27P 28P",
  "2026-02": "3P 5A 7P 11P 16P 23P 27P 28P",
  "2026-03": "2P 3P 4P 11P 13A 14A 19P 24P 25P",
  "2026-04": "1A 2P 3A 8A 21P 22P 23P 24P 28P 30P",
  "2026-05": "1P 7P 8P 9P 11P 12P 14P 15P 18P 20P 26P",
  "2025-06": "2P 6P 9P 11P 16P 17P 19A 23P 24P 25P 27P 28P",
  "2025-07": "1P 4P 5A 9P 16P 23P 29A 30P",
  "2025-08": "1A 2A 8P 11P 18P 19A 22P 25P 30P",
  "2025-09": "4P 8P 9P 11P 12P 13P 18P 20P 25P 29P",
  "2025-10": "3P 7P 9P 13P 14P 15P 17P 18P 21P 24A 30P",
  "2025-11": "7A 8P 10P 11P 13A 15P 18P 19P 21P 25P 26P 28P",
  "2025-12": "5P 11P 12A 16P 18P 20A 29P 30A",
  "2026-06": "2A 6P 11P 18P 23P 25P 26P 27P",
  "2026-07": "1P 2A 6P 8P 14P 18P 20P 22A 28P",
  "2026-08": "1A 4P 8P 10P 12P 13P 25A 26A 28P 29P",
  "2026-09": "2P 3P 9P 10P 12P 17P 18P 21P 23P 24P 28P",
  "2026-10": "1A 5P 6P 7P 9P 12P 15P 22P 24P 27P 28P 31P",
  "2026-11": "3P 4P 5A 10P 12A 13P 20P 21P",
  "2026-12": "1A 5A 7A 8P 11P 12P 14P 15P 16P"
 },
 "SIM005": {
  "2026-01": "2P 5P 7P 12A 15P 16P 17P 22P",
  "2026-02": "3A 5A 7P 11P 16P 18P 23P 27P 28P",
  "2026-03": "2P 3P 4P 11P 12A 13P 14A 19A 24P 25P",
  "2026-04": "1P 2P 3P 8P 15P 21P 22P 23P 24P 28P 30P",
  "2026-05": "1P 7P 8P 9P 11P 12P 14P 15P 18P 20P 23P 26A",
  "2025-06": "6P 9P 11P 17A 19P 24P 25P 27A",
  "2025-07": "1P 4P 5P 9A 16P 23P 26A 29A 30P",
  "2025-08": "1P 2P 6P 8P 11P 18P 19P 22P 25P 30P",
  "2025-09": "4P 8P 9A 11P 12P 13P 17P 18P 20P 25P 29P",
  "2025-10": "3P 7P 9P 13P 14P 15P 17P 18P 21A 24P 27A 30P",
  "2025-11": "7A 11A 15A 18P 19P 21P 25P 28P",
  "2025-12": "5P 11P 12P 16P 18P 20P 25P 29P 30P",
  "2026-06": "2A 3P 6P 11P 18A 23P 25P 26P 27P",
  "2026-07": "1P 2A 6P 8A 14A 18P 20P 22P 28P 31P",
  "2026-08": "1P 4P 6P 8P 10P 12P 13P 25P 26P 28P 29P",
  "2026-09": "1P 2P 3P 9P 10P 12P 17P 18P 21P 23P 24A 28P",
  "2026-10": "1P 5P 6P 9P 15P 22A 24A 31P",
  "2026-11": "3P 4A 5A 10P 12P 13P 20P 21P 30A",
  "2026-12": "1P 5P 7P 8P 10P 11P 12P 14P 15P 16P"
 },
 "SIM006": {
  "2026-01": "2P 5P 7P 12A 15P 16A 17P 22P 28P",
  "2026-02": "2P 3P 5P 7P 11P 16P 18P 23A 27A 28A",
  "2026-03": "2P 3P 4P 11P 12P 13P 14P 19P 21P 24P 25P",
  "2026-04": "1P 2P 3P 8P 9P 15P 21P 22P 23P 24A 28P 30P",
  "2026-05": "7P 8P 9P 12P 14A 15A 18P 26P",
  "2025-07": "1P 4P 5P 9P 16P 19P 23P 26P 29P 30P",
  "2025-08": "1P 2P 6P 8P 11P 12A 18P 19P 22P 25P 30P",
  "2025-09": "4P 8P 9P 11P 12P 13P 17P 18A 20P 23A 25P 29P",
  "2025-10": "7P 9A 13P 14P 15P 17A 24A 30P",
  "2025-11": "7P 11P 13P 15P 18P 19P 21P 25P 28P",
  "2025-12": "3P 5P 11P 12P 16P 18P 20P 25P 29A 30P",
  "2026-06": "2P 3A 6P 11P 18P 23P 24P 25P 26A 27A",
  "2026-07": "1P 2P 6P 8P 14P 17P 18P 20P 22P 28P 31P",
  "2026-08": "1P 4A 6P 8P 10P 12P 13P 25P 26P 28P 29P 31P",
  "2026-09": "2P 3P 10P 12A 18P 21A 24P 28P",
  "2026-10": "1A 5P 6P 9P 15P 22A 24P 28A 31P",
  "2026-11": "2P 3P 4P 5P 10P 12P 13P 20P 21P 30P",
  "2026-12": "1P 5P 7P 8P 9P 10P 11A 12P 14P 15P 16P"
 },
 "SIM007": {
  "2026-01": "3P 5P 7A 10A 12P 14P 16P 17P 23P 27A",
  "2026-02": "6P 7P 9P 12P 13P 14P 19P 24P 25P 26P 27P",
  "2026-03": "2P 3P 4P 7P 16P 17P 18A 19P 21P 23P 26P 31P",
  "2026-04": "3A 9P 10P 13P 15P 23P 27P 28A",
  "2026-05": "4A 5P 6A 9P 16P 18A 27P 28P 29P",
  "2025-06": "4P 7P 9P 11P 14P 16P 17P 21P 23P 24P",
  "2025-07": "1P 4P 9P 17P 18P 21P 23A 24P 26P 28P 30P",
  "2025-08": "5P 7P 16P 18P 19P 20A 22P 23P 25P 27P 28A 29P",
  "2025-09": "1P 4P 8A 17A 20P 24P 25A 26P",
  "2025-10": "2P 4P 10P 11P 13P 15P 17P 18P 29P",
  "2025-11": "1A 3P 6P 10P 13P 20P 21P 27P 28P 29P",
  "2025-12": "3P 6P 8P 9P 13P 16P 18P 19P 20A 23A 25P",
  "2026-06": "1P 3P 9P 10P 13P 16P 18P 20P 23P 25P 30P",
  "2026-07": "1P 2P 3P 8P 14P 17P 21P 22P 24P 25P 27P 28A",
  "2026-08": "1P 3A 4P 13P 14P 24A 29P 31P",
  "2026-09": "5P 7A 8P 12P 17A 21A 24P 26P 28P",
  "2026-10": "3P 15P 17P 19P 20P 23P 26P 27P 30P 31P",
  "2026-11": "5P 7P 10P 11P 12P 13P 16P 19P 24P 26A 28P",
  "2026-12": "1P 2P 3P 4P 5P 7P 8P 9A 10P 11A 14P 15P"
 },
 "SIM008": {
  "2026-01": "3P 5P 7P 10P 12P 14P 16P 17P 23P 26P 27P",
  "2026-02": "6P 7P 9P 12P 13P 14P 19P 21P 24P 25A 26P 27P",
  "2026-03": "2P 3P 7P 16P 21A 23P 26P 31A",
  "2026-04": "3A 9P 10P 13P 15A 21P 23A 27P 28P",
  "2026-05": "4P 5P 6P 9P 11P 16P 18P 27P 28P 29P",
  "2025-06": "4P 7P 9P 11P 14P 16P 17P 21P 23A 24P 25P",
  "2025-07": "1P 2P 4P 9P 17P 18P 21P 23P 24A 26P 28A 30P",
  "2025-08": "5A 7P 18P 20P 23P 25A 28P 29A",
  "2025-09": "1P 4P 8P 17P 20P 22P 24P 25P 26P",
  "2025-10": "2P 4P 10P 11P 13P 15P 17P 18A 20P 29P",
  "2025-11": "1A 3P 6P 10P 13A 15P 20P 21P 27P 28P 29P",
  "2025-12": "3P 6A 8P 9P 13A 16P 18P 19P 20P 22P 23A 25P",
  "2026-06": "1P 3P 9P 10P 13A 16P 18P 20P 22P 23P 25P 30P",
  "2026-07": "2P 3A 8P 17P 22P 24P 25P 28A",
  "2026-08": "1A 3P 4P 13P 14A 24P 28A 29P 31P",
  "2026-09": "1P 5P 7P 8P 12P 17P 21P 24P 26P 28P",
  "2026-10": "3P 15P 17P 19P 20A 23P 24P 26P 27P 30P 31P",
  "2026-11": "2P 5P 7P 10P 11A 12P 13P 16P 19P 24A 26P 28P",
  "2026-12": "1P 2A 4A 7P 8P 9A 11P 15P"
 },
 "SIM009": {
  "2026-01": "2P 5P 8P 10A 12P 14P 19P 21P 22P 23P 27P 28P",
  "2026-02": "2A 3P 10A 11P 16P 18P 20P 21P",
  "2026-03": "10A 11A 14P 17P 23A 24P 26P 28P 30P",
  "2026-04": "2P 3P 6P 7P 8P 11P 15P 24P 29P 30P",
  "2026-05": "1P 4A 8P 12P 13P 15P 16P 20P 23P 25P 30P",
  "2025-09": "1P 2P 8P 9P 10P 15P 16A 18P 22P 26P",
  "2025-10": "1P 4A 6P 7P 8P 14P 20P 21P 23A 24P 25P",
  "2025-11": "1P 3A 5A 6P 12A 13P 14P 17P 21P 22P 24P 27P",
  "2025-12": "4P 6P 13P 22P 23P 24P 25P 31P",
  "2026-06": "4P 8P 9P 11A 18P 22P 23A 25P",
  "2026-07": "2A 3P 10A 13A 14P 16P 17P 22P 28P",
  "2026-08": "1P 5P 6P 11P 12P 13P 18P 22P 25P 31P",
  "2026-09": "1P 2P 3P 4P 8P 11P 14P 18P 23A 26P 28P",
  "2026-10": "3P 5P 7P 8P 9P 13P 14P 15P 16A 24P 30A 31P",
  "2026-11": "2A 3A 13P 17P 19P 25P 27A 30P",
  "2026-12": "2P 4P 5P 7P 8P 9P 10P 15P 16P"
 },
 "SIM010": {
  "2026-01": "2A 8P 10P 14P 19A 21P 23P 27P",
  "2026-02": "2A 3P 6P 10P 11A 16A 18P 20P 21P",
  "2026-03": "10P 11P 13P 14P 17P 23P 24P 26P 28P 30P",
  "2026-04": "2P 3P 6P 7P 8A 11P 14P 15P 24P 29P 30P",
  "2026-05": "1P 4P 8P 12P 13A 15P 16P 19P 20P 23A 25P 30P",
  "2025-07": "5P 8P 12P 14P 22P 23P 24P 30P 31P",
  "2025-08": "4P 8P 9P 11P 18P 19P 20P 22P 28A 30P",
  "2025-09": "1P 2P 8P 9A 10P 15P 16P 18P 22A 26P 29P",
  "2025-10": "1A 4P 6P 7P 8A 11A 14P 20P 21P 23P 24P 25P",
  "2025-11": "1P 5P 12P 13P 14P 21P 22P 24P",
  "2025-12": "4P 6P 13P 16P 22P 23A 24P 25P 31P",
  "2026-06": "4P 8A 9A 11P 16A 18P 22P 23P 25P",
  "2026-07": "2P 3P 10P 13P 14P 16P 17P 20P 22P 28P",
  "2026-08": "1P 5P 6P 8P 11P 12A 13P 18P 22P 25P 31P",
  "2026-09": "1A 2P 3P 4P 8P 10P 11P 14P 18P 23A 26P 28P",
  "2026-10": "3P 5P 7A 13P 14A 24P 30P 31A",
  "2026-11": "2P 3P 13P 14P 17P 19P 25P 27P 30P",
  "2026-12": "2P 4P 5P 7P 8P 9P 10P 14P 15A 16P"
 }
};

// Monthly rows [uid, academicYear, month, conducted, attended, percentage] are derived from the dates.
const ACADEMIC_YEARS = ["2025-26", "2026-27"];

// June to December fall in the first calendar year, January to May in the second.
function monthKey(year, monthIndex) {
  const calendarYear = Number(year.slice(0, 4)) + (monthIndex < 5 ? 1 : 0);
  return `${calendarYear}-${String(monthIndex + 1).padStart(2, "0")}`;
}

function sessionsFor(uid, key) {
  const text = (attendanceDates[uid] || {})[key];
  return text ? text.split(" ").map(s => ({ day: Number(s.slice(0, -1)), present: s.slice(-1) === "P" })) : [];
}

const attendanceRecords = Object.keys(attendanceDates).flatMap(uid =>
  ACADEMIC_YEARS.flatMap(year => ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((month, i) => {
    const sessions = sessionsFor(uid, monthKey(year, i));
    if (!sessions.length) return [uid, year, month, null, null, null];
    const attended = sessions.filter(s => s.present).length;
    return [uid, year, month, sessions.length, attended, Math.round(attended / sessions.length * 1000) / 10];
  })));

/* ============================================================
   Directory (existing behaviour preserved)
   ============================================================ */
// Feedback observations are fictional sample data. They are not SparkL educator observations.
const FEEDBACK_CRITERIA = [
  {
    "category": "General Development",
    "criteria": [
      "Sitting Tolerance",
      "Ability to Focus in Class",
      "Working Memory",
      "Short-term Memory",
      "Long-term Memory",
      "Hygiene",
      "Behaviour"
    ]
  },
  {
    "category": "Kannada",
    "criteria": [
      "Vocabulary",
      "Comprehension",
      "Ability to Make Sentences",
      "Ability to Converse"
    ]
  },
  {
    "category": "Maths",
    "criteria": [
      "Concrete Level Understanding",
      "Semi-concrete Level Understanding",
      "Abstract Level Understanding",
      "Ability to Understand Concepts",
      "Ability to Apply Concepts"
    ]
  },
  {
    "category": "English",
    "criteria": [
      "Vocabulary",
      "Comprehension",
      "Ability to Make Sentences",
      "Ability to Converse"
    ]
  }
];

// Per student UID: observations in the same order as FEEDBACK_CRITERIA (7 + 4 + 5 + 4).
const feedbackRecords = {
  "SIM001": ["Stays seated through short tasks and benefits from a brief movement break in longer ones.", "Attends closely to picture-based explanations.", "Holds a two-step instruction and completes it in order.", "Recalls a short word list soon after hearing it.", "Remembers rhymes learnt in earlier weeks.", "Arrives neat and washes hands when reminded before snacks.", "Is polite with educators and waits for a turn with reminders.", "Names common household objects in Kannada.", "Follows a short Kannada story and answers who and what questions.", "Forms simple three-word sentences about daily activities.", "Greets and replies comfortably in Kannada.", "Counts and groups real objects accurately.", "Draws tally marks to represent a quantity.", "Solves small written sums and uses fingers for larger ones.", "Grasps place value when it is shown with bundles.", "Uses counting to solve simple shopping role-play problems.", "Names classroom items in English.", "Follows simple English instructions with gestures.", "Completes sentence frames such as I like and I have.", "Replies to greetings and simple questions in English."],
  "SIM002": ["Remains settled for most of a lesson, including independent work.", "Follows the lesson steadily and looks back to the board when distracted.", "Carries out three-step directions with occasional checking.", "Remembers new names and objects from the same lesson.", "Recalls earlier topics after a quick revision.", "Washes hands independently after activities.", "Cooperates readily and shares materials.", "Uses a growing set of classroom words in Kannada.", "Explains the main idea of a passage in own words.", "Builds complete sentences and is trying linking words.", "Carries on a short exchange about home and school.", "Uses blocks to show addition without help.", "Uses pictures to solve simple addition problems.", "Works with numerals and symbols confidently in practised topics.", "Explains why two groups are equal.", "Applies addition to new word problems after reading them twice.", "Recognises common sight words and is adding new ones.", "Answers basic questions on a short read-aloud passage.", "Forms short sentences and is practising verb endings.", "Introduces self using a few short sentences."],
  "SIM003": ["Often stands up midway and returns after a gentle reminder.", "Loses track during group discussion and rejoins when called by name.", "Needs the second step repeated while doing the first.", "Recalls the beginning of a list more readily than the end.", "Retains classroom routines well from week to week.", "Keeps books and pencils tidy with some help.", "Is quiet at first and joins group work after encouragement.", "Knows food and animal words and mixes in home-language words at times.", "Understands simple instructions and needs gestures for longer ones.", "Arranges word cards into a sentence with little help.", "Replies briefly and speaks more with a familiar partner.", "Counts objects correctly when touching each one in turn.", "Reads a number line with help in finding the starting point.", "Is beginning to read the plus and minus signs correctly.", "Understands a new idea after two or three worked examples.", "Needs help choosing whether to add or subtract in a story sum.", "Learns new words well through songs and actions.", "Understands the story when pictures are discussed first.", "Writes simple sentences from a word bank.", "Is hesitant to speak and whispers answers to the educator first."],
  "SIM004": ["Sits comfortably during story time but shifts often during written work.", "Concentrates well in one-to-one work.", "Keeps numbers in mind better when using fingers or counters.", "Recognises recently taught items when shown pictures.", "Connects a new lesson to something learnt previously.", "Uses a handkerchief appropriately and keeps the desk clean.", "Shows enthusiasm and sometimes answers before others finish.", "Picks up new Kannada words quickly from pictures.", "Answers direct questions after the story is read a second time.", "Answers in phrases and expands them after a model sentence.", "Starts conversations with classmates during play.", "Sorts items by size and shape confidently.", "Matches drawn groups to the correct numeral.", "Writes a number sentence after seeing it modelled.", "Links addition and subtraction with some prompting.", "Measures classroom objects using hand spans.", "Uses English words for colours, numbers and animals.", "Finds answers in the text with a finger-tracing prompt.", "Says single words and short phrases and is building towards sentences.", "Joins role-play using practised phrases."],
  "SIM005": ["Stays in place well when working beside a familiar classmate.", "Is easily drawn to sounds outside but resumes the task when reminded.", "Recalls the question after pausing to think, with a short cue.", "Repeats a short sentence accurately after one hearing.", "Needs regular revision to retain new spellings.", "Is learning to wash hands thoroughly without hurrying.", "Accepts correction calmly and tries again.", "Recognises words for colours and family members when spoken.", "Predicts what may happen next in a familiar story.", "Writes short sentences with a few spelling slips.", "Switches to the home language when unsure and continues with support.", "Builds numbers with bundles of sticks with some guidance.", "Draws circles to work out subtraction.", "Recalls some number facts without objects.", "Understands shape properties through handling models.", "Uses known methods on new numbers with few errors.", "Knows many words orally and fewer in print.", "Gets the general meaning and misses some details.", "Puts jumbled words in order with one or two hints.", "Asks permission in English for common classroom needs."],
  "SIM006": ["Manages seated activities better early in the session than near the end.", "Keeps attention on puzzles longer than on copying work.", "Manages spoken instructions more easily when they are shown as well.", "Needs two or three repetitions before recalling new words.", "Remembers stories in detail but finds number facts harder to retain.", "Maintains a clean appearance and tidies up after art work.", "Gets upset when a task feels hard and settles with reassurance.", "Uses varied describing words while talking about a picture.", "Identifies characters and places them in order with help.", "Speaks in full sentences more easily than writing them.", "Takes turns well in a guided conversation.", "Shares counters equally among groups through trial and adjustment.", "Moves from objects to pictures comfortably in familiar topics.", "Needs a picture alongside symbols when a topic is new.", "Follows the method and is still building the reason behind it.", "Solves familiar problem types and hesitates with changed wording.", "Uses newly taught words in the same session.", "Explains a simple passage using a mix of languages.", "Makes own sentences orally with growing confidence.", "Mixes English with another language to keep talking."],
  "SIM007": ["Remains seated during hands-on tasks with very little prompting.", "Listens attentively to the first instruction and may miss later ones.", "Repeats directions softly to remember them during a task.", "Remembers what was seen more easily than what was only heard.", "Recalls activities done with objects long after the lesson.", "Needs a reminder to put litter in the bin.", "Helps younger classmates during activities.", "Understands more Kannada words than are used in speech.", "Understands spoken text better than printed text.", "Describes a picture in two or three connected sentences.", "Listens carefully and answers after a short pause.", "Uses beads to check answers before saying them.", "Interprets a simple picture chart with prompting.", "Completes written addition and is practising carrying.", "Asks how and why questions during demonstrations.", "Relates fractions to sharing food equally.", "Links English words to home-language meanings.", "Sequences three story events correctly.", "Uses capital letters and full stops with reminders.", "Answers willingly and is learning to ask questions back."],
  "SIM008": ["Waits calmly at the desk while instructions are given.", "Stays engaged when allowed to answer aloud.", "Can reorder a short set of picture cards after hearing a sequence.", "Retells the main event of a story just read aloud.", "Retains familiar songs and uses their words in class.", "Takes care of personal belongings consistently.", "Takes part cheerfully in games and follows the rules.", "Recalls action words better when they are acted out.", "Matches sentences to pictures correctly in most tries.", "Sometimes changes word order and corrects it on hearing it repeated.", "Narrates a recent event with a few prompts.", "Compares two sets and says which has more.", "Sketches equal groups to show multiplication ideas.", "Understands the equals sign with repeated examples.", "Shows clearer understanding when explaining aloud to a partner.", "Reads a clock to the hour in daily routines.", "Needs picture cues to recall less frequent words.", "Reads words aloud and needs support to explain the meaning.", "Describes an object in two simple sentences.", "Speaks clearly in rehearsed dialogues and less freely otherwise."],
  "SIM009": ["Finds long sitting difficult and settles when given a small classroom job.", "Needs the task broken into small parts to stay with it.", "Forgets the last part of longer directions and asks for it again.", "Recalls a short number sequence with some hesitation.", "Some earlier concepts fade without practice and return with examples.", "Follows the handwashing routine by copying classmates.", "Prefers working alone and is beginning to work in pairs.", "Uses familiar words correctly and is learning names of places.", "Needs key words explained before following a new story.", "Is beginning to join two familiar words into a sentence.", "Uses gestures along with words to get the meaning across.", "Needs help keeping tens and ones separate with objects.", "Returns to counters when a diagram feels unclear.", "Solves missing-number questions by testing options.", "Confuses similar ideas at times and sorts them out with visuals.", "Draws the situation first and then finds the answer.", "Shows curiosity about words seen on signs and packets.", "Responds to familiar questions and pauses at new phrasing.", "Repeats model sentences and changes one word to make a new one.", "Talks about a favourite activity with some prompts."],
  "SIM010": ["Has begun finishing a full worksheet before leaving the seat.", "Watches demonstrations carefully before trying the activity.", "Tracks the steps of a familiar game without reminders.", "Matches hidden picture pairs correctly in memory games.", "Explains a previously learnt game to a classmate from memory.", "Keeps the work area orderly and helps others tidy up.", "Asks for help respectfully when stuck.", "Asks the meaning of unfamiliar Kannada words.", "Gives reasons for a character's action when prompted.", "Creates own questions using known sentence patterns.", "Asks follow-up questions during talk time.", "Makes patterns with shapes and continues them.", "Explains a drawing used to solve a sum.", "Attempts mental sums and checks them on paper.", "Describes a pattern and states the rule in simple words.", "Tries a second strategy when the first does not work.", "Groups words by topic such as fruits or vehicles.", "Draws a scene that matches what was read.", "Writes connected sentences on a familiar topic.", "Holds a brief exchange with a partner during pair work."]
};

const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const centreFilter = document.getElementById("centreFilter");
const resetFiltersButton = document.getElementById("resetFilters");
const showAllButton = document.getElementById("showAll");
const studentRows = document.getElementById("studentRows");
const tableWrap = document.getElementById("tableWrap");
const emptyState = document.getElementById("emptyState");
const studentCount = document.getElementById("studentCount");
const countCaption = document.getElementById("countCaption");
const recordLabel = document.getElementById("recordLabel");
const footerCount = document.getElementById("footerCount");

const directoryView = document.getElementById("directoryView");
const profileView = document.getElementById("profileView");
const profileHeader = document.getElementById("profileHeader");

function initials(name) {
  return name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function renderStudents(records) {
  // Each row is clickable/keyboard-focusable; the name is a real link to the profile.
  studentRows.innerHTML = records.map(student => `
    <tr class="student-row" tabindex="0" data-uid="${escapeHTML(student.uid)}" aria-label="Open profile for ${escapeHTML(student.name)}">
      <td>
        <div class="student-cell">
          <span class="avatar" aria-hidden="true">${initials(student.name)}</span>
          <a class="student-name student-link" href="#/student/${encodeURIComponent(student.uid)}">${escapeHTML(student.name)}</a>
        </div>
      </td>
      <td><span class="uid-pill">${escapeHTML(student.uid)}</span></td>
      <td><span class="centre-text"><span class="centre-mark"></span>${escapeHTML(student.centre)}</span></td>
      <td>${escapeHTML(student.motherTongue)}</td>
      <td><span class="grade-pill">${escapeHTML(student.schoolGrade)}</span></td>
    </tr>`).join("");

  const matchingCount = records.length;
  studentCount.textContent = matchingCount;
  countCaption.textContent = matchingCount === 1 ? "Matching student record" : "Matching student records";
  recordLabel.textContent = `${matchingCount} ${matchingCount === 1 ? "record" : "records"}`;
  footerCount.textContent = `Showing ${matchingCount} matching of ${students.length} students`;

  const hasResults = matchingCount > 0;
  tableWrap.hidden = !hasResults;
  emptyState.hidden = hasResults;
}

function filterStudents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedCentre = centreFilter.value;
  clearSearch.hidden = query.length === 0;

  // Both conditions must match. Changing one control never resets the other.
  const matches = students.filter(student => {
    const matchesQuery = !query ||
      student.name.toLocaleLowerCase().includes(query) ||
      student.uid.toLocaleLowerCase().includes(query);
    const matchesCentre = !selectedCentre || student.centre === selectedCentre;
    return matchesQuery && matchesCentre;
  });

  renderStudents(matches);
}

function clearSearchOnly() {
  searchInput.value = "";
  filterStudents();
  searchInput.focus();
}

function clearCentreOnly() {
  centreFilter.value = "";
  filterStudents();
}

function showAllStudents() {
  searchInput.value = "";
  centreFilter.value = "";
  filterStudents();
  searchInput.focus();
}

function populateCentreFilter() {
  const centres = [...new Set([...CENTRE_NAMES, ...students.map(student => student.centre)])].sort();

  centreFilter.innerHTML = '<option value="">All Centres</option>' +
    centres.map(centre => `<option value="${escapeHTML(centre)}">${escapeHTML(centre)}</option>`).join("");
}

/* ============================================================
   Student profile
   ============================================================ */
const NOT_AVAILABLE = "Not Available";
const NO_YEAR_RECORDS = "No records available for this academic year";
const SUBJECT_ORDER = ["Kannada", "English", "Mathematics"];
const LEVEL_OPTIONS = ["Level A", "Level B", "Level C"];
// Keep this list independent of FEEDBACK_LAYOUT because it is declared before the card layout.
const OBSERVATION_CATEGORIES = [
  "Sitting Tolerance",
  "Ability to Focus in Class",
  "Working Memory",
  "Short-term Memory",
  "Long-term Memory",
  "Hygiene",
  "Behaviour",
  "Vocabulary",
  "Comprehension",
  "Ability to Make Sentences",
  "Ability to Converse",
  "Concrete Level Understanding",
  "Semi-concrete Level Understanding",
  "Abstract Level Understanding",
  "Ability to Understand Concepts",
  "Ability to Apply Concepts"
];
const STORAGE_KEY_V1 = "sparkl_student_portal_crud_v1";
const STORAGE_KEY = "sparkl_student_portal_crud_v2";
const MEDIA_DB_NAME = "sparkl_journey_media_v1";
const MEDIA_STORE_NAME = "media";
const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const PHOTO_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const PHOTO_EXTS = new Set(["jpg", "jpeg", "png", "webp"]);
const VIDEO_MIMES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const VIDEO_EXTS = new Set(["mp4", "webm", "mov"]);

const MONTH_ORDER = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const SECTIONS = [
  { id: "personal",   label: "Profile", usesYear: false },
  { id: "myclass",    label: "My Class",         usesYear: true  },
  { id: "attendance", label: "Attendance",       usesYear: true  },
  { id: "results",    label: "View Result",      usesYear: true  },
  { id: "feedback",   label: "Feedback",         usesYear: true  },
  { id: "history",    label: "My Journey",       usesYear: true  }
];

// Four required feedback cards. Each listed criterion is a subcategory within its card.
const FEEDBACK_LAYOUT = [
  { heading: "Educator Feedback", cards: [
    { title: "General Development", source: "General Development", isSubject: false, categories: {
      "Sitting Tolerance": ["Sitting Tolerance"],
      "Ability to Focus in Class": ["Ability to Focus in Class"],
      "Working Memory": ["Working Memory"],
      "Short-term Memory": ["Short-term Memory"],
      "Long-term Memory": ["Long-term Memory"],
      "Hygiene": ["Hygiene"],
      "Behaviour": ["Behaviour"]
    } },
    { title: "Kannada", source: "Kannada", isSubject: true, categories: {
      "Vocabulary": ["Vocabulary"], "Comprehension": ["Comprehension"],
      "Ability to Make Sentences": ["Ability to Make Sentences"], "Ability to Converse": ["Ability to Converse"]
    } },
    { title: "Mathematics", source: "Maths", isSubject: true, categories: {
      "Concrete Level Understanding": ["Concrete Level Understanding"],
      "Semi-concrete Level Understanding": ["Semi-concrete Level Understanding"],
      "Abstract Level Understanding": ["Abstract Level Understanding"],
      "Ability to Understand Concepts": ["Ability to Understand Concepts"],
      "Ability to Apply Concepts": ["Ability to Apply Concepts"],
      "Conceptual Understanding": ["Conceptual Understanding"]
    } },
    { title: "English", source: "English", isSubject: true, categories: {
      "Vocabulary": ["Vocabulary"], "Comprehension": ["Comprehension"],
      "Ability to Make Sentences": ["Ability to Make Sentences"], "Ability to Converse": ["Ability to Converse"]
    } }
  ] }
];

// Derive valid category -> card/subject combinations directly from FEEDBACK_LAYOUT.
const OBSERVATION_TARGETS = (() => {
  const map = {};
  FEEDBACK_LAYOUT.forEach(part => {
    part.cards.forEach(card => {
      Object.keys(card.categories).forEach(category => {
        if (!map[category]) map[category] = { isSubject: card.isSubject, targets: [] };
        map[category].targets.push(card.title);
      });
    });
  });
  return map;
})();

function isValidObservationTarget(category, cardTitle) {
  const entry = OBSERVATION_TARGETS[category];
  return Boolean(entry && entry.targets.includes(cardTitle));
}

const profileState = { uid: null, section: "personal", year: null, month: null };

/* ---- Object-based storage & localStorage persistence ---- */
function generateId(prefix) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function academicYearFromDate(isoDate) {
  const y = Number(isoDate.slice(0, 4));
  const m = Number(isoDate.slice(5, 7));
  const startYear = m >= 6 ? y : y - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

function seedLearningLevels() {
  return myClassRecords.map((r, i) => ({
    id: `lvl-seed-${String(i + 1).padStart(3, "0")}`,
    uid: r[0],
    year: r[1],
    subject: r[2],
    start: r[3],
    end: r[4]
  }));
}

function seedAssessments() {
  return assessmentRecords.map((r, i) => ({
    id: `asm-seed-${String(i + 1).padStart(3, "0")}`,
    uid: r[0],
    year: r[1],
    subject: r[2],
    test: Number(r[3]),
    level: r[4],
    remarks: r[5] === null || r[5] === undefined ? "" : String(r[5])
  }));
}

function seedAttendanceEntries() {
  const entries = [];
  let seq = 1;
  Object.keys(attendanceDates).forEach(uid => {
    const byMonth = attendanceDates[uid] || {};
    Object.keys(byMonth).sort().forEach(ym => {
      const text = byMonth[ym];
      if (!text) return;
      text.split(/\s+/).filter(Boolean).forEach(token => {
        const day = Number(token.slice(0, -1));
        const code = token.slice(-1);
        const isoDate = `${ym}-${String(day).padStart(2, "0")}`;
        if (!isValidISODate(isoDate)) return;
        entries.push({
          id: `att-seed-${String(seq++).padStart(4, "0")}`,
          uid,
          date: isoDate,
          status: code === "P" ? "Present" : "Absent"
        });
      });
    });
  });
  return entries;
}

function isValidAcademicYear(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) return false;
  const startYear = Number(match[1]);
  const endShort = Number(match[2]);
  return (startYear + 1) % 100 === endShort;
}

function isValidISODate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function isValidLearningLevel(item) {
  return Boolean(
    item && typeof item === "object" &&
    typeof item.id === "string" && item.id.trim() &&
    typeof item.uid === "string" && item.uid.trim() &&
    isValidAcademicYear(item.year) &&
    SUBJECT_ORDER.includes(item.subject) &&
    LEVEL_OPTIONS.includes(item.start) &&
    LEVEL_OPTIONS.includes(item.end)
  );
}

function isValidAssessment(item) {
  return Boolean(
    item && typeof item === "object" &&
    typeof item.id === "string" && item.id.trim() &&
    typeof item.uid === "string" && item.uid.trim() &&
    isValidAcademicYear(item.year) &&
    SUBJECT_ORDER.includes(item.subject) &&
    Number.isInteger(Number(item.test)) && Number(item.test) >= 1 && Number(item.test) <= 99 &&
    LEVEL_OPTIONS.includes(item.level) &&
    (item.remarks === undefined || item.remarks === null || typeof item.remarks === "string")
  );
}

function normalizeObservation(item) {
  if (!item || typeof item !== "object") return null;
  if (typeof item.id !== "string" || !item.id.trim()) return null;
  if (typeof item.uid !== "string" || !item.uid.trim()) return null;
  if (!isValidISODate(item.date)) return null;
  if (!OBSERVATION_CATEGORIES.includes(item.category)) return null;
  if (typeof item.text !== "string" || !item.text.trim()) return null;
  let cardTitle = typeof item.cardTitle === "string" ? item.cardTitle : "";
  if (!cardTitle) {
    const info = OBSERVATION_TARGETS[item.category];
    if (info && info.targets.length === 1) cardTitle = info.targets[0];
  }
  if (!isValidObservationTarget(item.category, cardTitle)) return null;
  return {
    id: item.id,
    uid: item.uid,
    cardTitle,
    category: item.category,
    date: item.date,
    text: item.text.trim()
  };
}

function isValidAttendanceEntry(item) {
  return Boolean(
    item && typeof item === "object" &&
    typeof item.id === "string" && item.id.trim() &&
    typeof item.uid === "string" && item.uid.trim() &&
    isValidISODate(item.date) &&
    (item.status === "Present" || item.status === "Absent")
  );
}

function isValidJourneyEntry(item) {
  return Boolean(
    item && typeof item === "object" &&
    typeof item.id === "string" && item.id.trim() &&
    typeof item.uid === "string" && item.uid.trim() &&
    (item.mediaType === "photo" || item.mediaType === "video") &&
    isValidISODate(item.date) &&
    isValidAcademicYear(item.year) &&
    typeof item.caption === "string" && item.caption.trim().length > 0
  );
}

function ensureUniqueIds(items, prefix) {
  const seen = new Set();
  return items.map(item => {
    let id = item.id;
    if (seen.has(id)) id = generateId(prefix);
    seen.add(id);
    return { ...item, id };
  });
}

function deduplicateAttendance(items) {
  const seen = new Set();
  return items.filter(item => {
    const key = `${item.uid}|${item.date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function remapStoredUIDs(list) {
  return Array.isArray(list) ? list.map(item => ({ ...item, uid: remapUID(item.uid) })) : list;
}

function loadAppData() {
  const defaults = {
    learningLevels: seedLearningLevels(),
    assessments: seedAssessments(),
    attendance: seedAttendanceEntries(),
    observations: [],
    journeyEntries: []
  };
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (!parsed || typeof parsed !== "object") return defaults;
      return {
        learningLevels: Array.isArray(parsed.learningLevels)
          ? ensureUniqueIds(remapStoredUIDs(parsed.learningLevels).filter(isValidLearningLevel), "lvl")
          : defaults.learningLevels,
        assessments: Array.isArray(parsed.assessments)
          ? ensureUniqueIds(remapStoredUIDs(parsed.assessments).filter(isValidAssessment).map(a => ({
              ...a,
              test: Number(a.test),
              remarks: a.remarks === null || a.remarks === undefined ? "" : String(a.remarks)
            })), "asm")
          : defaults.assessments,
        attendance: Array.isArray(parsed.attendance)
          ? deduplicateAttendance(ensureUniqueIds(remapStoredUIDs(parsed.attendance).filter(isValidAttendanceEntry), "att"))
          : defaults.attendance,
        observations: Array.isArray(parsed.observations)
          ? ensureUniqueIds(remapStoredUIDs(parsed.observations).map(normalizeObservation).filter(Boolean), "obs")
          : defaults.observations,
        journeyEntries: Array.isArray(parsed.journeyEntries)
          ? ensureUniqueIds(remapStoredUIDs(parsed.journeyEntries).filter(isValidJourneyEntry), "jrn")
          : defaults.journeyEntries
      };
    }
    // One-time migration from v1 storage if present (non-destructive).
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1);
      if (parsed && typeof parsed === "object") {
        return {
          learningLevels: Array.isArray(parsed.learningLevels)
            ? ensureUniqueIds(parsed.learningLevels.filter(isValidLearningLevel), "lvl")
            : defaults.learningLevels,
          assessments: Array.isArray(parsed.assessments)
            ? ensureUniqueIds(parsed.assessments.filter(isValidAssessment).map(a => ({
                ...a,
                test: Number(a.test),
                remarks: a.remarks === null || a.remarks === undefined ? "" : String(a.remarks)
              })), "asm")
            : defaults.assessments,
          attendance: defaults.attendance,
          observations: Array.isArray(parsed.observations)
            ? ensureUniqueIds(parsed.observations.map(normalizeObservation).filter(Boolean), "obs")
            : [],
          journeyEntries: []
        };
      }
    }
    return defaults;
  } catch {
    return defaults;
  }
}

function saveAppData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    return true;
  } catch {
    showToast("Could not save changes to browser storage.", true);
    return false;
  }
}

// Migrate the original SIM### sample identities to the agreed centre/year UID format.
// All linked static records and browser-stored records are remapped together.
const LEGACY_CENTRE_MAP = {
  "Centre 1": "Snehghar Home",
  "Centre 2": "Shankara Build Pro Boys Home",
  "Centre 3": "Lakshya Udaan Home",
  "Centre 4": "Champion Boys Home"
};
const LEGACY_UID_MAP = {};
const legacySequences = {};
students.forEach(student => {
  if (!/^SIM\d+$/.test(student.uid)) return;
  const centre = LEGACY_CENTRE_MAP[student.centre] || CENTRE_NAMES[0];
  const year = String(student.enrolmentMonth || "2025-06").slice(2, 4);
  const prefix = year + CENTRE_CODES[centre];
  legacySequences[prefix] = (legacySequences[prefix] || 0) + 1;
  LEGACY_UID_MAP[student.uid] = prefix + String(legacySequences[prefix]).padStart(3, "0");
  student.uid = LEGACY_UID_MAP[student.uid];
  student.centre = centre;
});
function remapUID(uid) { return LEGACY_UID_MAP[uid] || uid; }
myClassRecords.forEach(row => { row[0] = remapUID(row[0]); });
assessmentRecords.forEach(row => { row[0] = remapUID(row[0]); });
const migratedAttendanceDates = {};
Object.entries(attendanceDates).forEach(([uid, dates]) => { migratedAttendanceDates[remapUID(uid)] = dates; });
Object.keys(attendanceDates).forEach(key => delete attendanceDates[key]);
Object.assign(attendanceDates, migratedAttendanceDates);
Object.keys(feedbackRecords).forEach(uid => {
  const next = remapUID(uid);
  if (next !== uid) { feedbackRecords[next] = feedbackRecords[uid]; delete feedbackRecords[uid]; }
});
const TRANSFER_STORAGE_KEY = "sparkl_student_centre_transfers_v1";
try {
  const savedTransfers = JSON.parse(localStorage.getItem(TRANSFER_STORAGE_KEY) || "[]");
  if (Array.isArray(savedTransfers)) savedTransfers.forEach(t => {
    const student = students.find(st => st.uid === t.uid);
    if (student && CENTRE_NAMES.includes(t.currentCentre)) {
      student.centre = t.currentCentre;
      student.uid = t.currentUid || (student.uid.endsWith("C") ? student.uid : student.uid + "C");
      student.transferHistory = Array.isArray(t.history) ? t.history : [];
    }
  });
} catch { /* Ignore malformed optional transfer cache; core student records remain available. */ }
const appData = loadAppData();

/* ---- IndexedDB helper for My Journey media blobs ---- */
let mediaDBPromise = null;
const journeyObjectURLs = new Map();
let journeyRenderToken = 0;

function isIndexedDBAvailable() {
  return typeof indexedDB !== "undefined" && indexedDB !== null;
}

function openMediaDB() {
  if (!isIndexedDBAvailable()) {
    return Promise.reject(new Error("IndexedDB is not available in this browser environment."));
  }
  if (!mediaDBPromise) {
    mediaDBPromise = new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open(MEDIA_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
            db.createObjectStore(MEDIA_STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          mediaDBPromise = null;
          reject(req.error || new Error("Could not open browser media database."));
        };
      } catch (err) {
        mediaDBPromise = null;
        reject(err);
      }
    });
  }
  return mediaDBPromise;
}

function putMediaBlob(id, blob) {
  return openMediaDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE_NAME, "readwrite");
    tx.objectStore(MEDIA_STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error("Could not store media file."));
    tx.onabort = () => reject(tx.error || new Error("Browser media storage quota exceeded or aborted."));
  }));
}

function getMediaBlob(id) {
  return openMediaDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE_NAME, "readonly");
    const req = tx.objectStore(MEDIA_STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error("Could not read media file."));
  }));
}

function deleteMediaBlob(id) {
  if (!isIndexedDBAvailable()) return Promise.resolve();
  return openMediaDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE_NAME, "readwrite");
    tx.objectStore(MEDIA_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Could not remove media file."));
  }));
}

function revokeObjectURL(id) {
  const url = journeyObjectURLs.get(id);
  if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    URL.revokeObjectURL(url);
  }
  journeyObjectURLs.delete(id);
}

function revokeAllJourneyObjectURLs() {
  if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    journeyObjectURLs.forEach(url => URL.revokeObjectURL(url));
  }
  journeyObjectURLs.clear();
}

function formatFileSize(bytes) {
  if (!bytes || isNaN(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(name) {
  const parts = String(name || "").toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() : "";
}

function validateMediaFile(mediaType, file) {
  if (!file) return "Please choose a photo or video file to upload.";
  const mime = String(file.type || "").toLowerCase();
  const ext = getFileExtension(file.name);
  if (mediaType === "photo") {
    const validType = PHOTO_MIMES.has(mime) || PHOTO_EXTS.has(ext);
    if (!validType) return "Unsupported photo format. Use JPG, JPEG, PNG or WEBP.";
    if (file.size > MAX_PHOTO_BYTES) return `Photo is too large (${formatFileSize(file.size)}). Maximum allowed size is 10 MB.`;
  } else if (mediaType === "video") {
    const validType = VIDEO_MIMES.has(mime) || VIDEO_EXTS.has(ext);
    if (!validType) return "Unsupported video format. Use MP4, WEBM or MOV.";
    if (file.size > MAX_VIDEO_BYTES) return `Video is too large (${formatFileSize(file.size)}). Maximum allowed size is 50 MB.`;
  } else {
    return "Select a valid media type (Photo or Video).";
  }
  if (file.size === 0) return "The selected file is empty.";
  return null;
}

/* ---- Live data selectors ---- */
function getObservationsForCardCategory(uid, cardTitle, category) {
  return appData.observations
    .filter(o => o.uid === uid && o.cardTitle === cardTitle && o.category === category)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function getAttendanceEntriesForMonth(uid, year, month) {
  const index = MONTH_ORDER.indexOf(month);
  if (index < 0) return [];
  const key = monthKey(year, index);
  return appData.attendance
    .filter(r => r.uid === uid && r.date.startsWith(`${key}-`))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function buildMonthlyAttendance(uid, years) {
  const rows = [];
  years.forEach(year => {
    MONTH_ORDER.forEach((month, i) => {
      const key = monthKey(year, i);
      const list = appData.attendance.filter(r => r.uid === uid && r.date.startsWith(`${key}-`));
      if (!list.length) {
        rows.push({ year, month, conducted: null, attended: null, percentage: null });
      } else {
        const attended = list.filter(r => r.status === "Present").length;
        const conducted = list.length;
        rows.push({
          year,
          month,
          conducted,
          attended,
          percentage: Math.round((attended / conducted) * 1000) / 10
        });
      }
    });
  });
  return rows;
}

function getJourneyEntriesForStudent(uid, year) {
  return appData.journeyEntries
    .filter(e => e.uid === uid && (!year || e.year === year))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function getAllKnownYears() {
  const years = new Set(ACADEMIC_YEARS);
  appData.learningLevels.forEach(r => years.add(r.year));
  appData.assessments.forEach(r => years.add(r.year));
  appData.attendance.forEach(r => years.add(academicYearFromDate(r.date)));
  appData.journeyEntries.forEach(r => years.add(r.year));
  return [...years].sort();
}

// Select one student's records from the live object-based store by UID.
function getStudentRecords(uid) {
  const myClass = appData.learningLevels.filter(r => r.uid === uid);
  const assessments = appData.assessments.filter(r => r.uid === uid);
  const attEntries = appData.attendance.filter(r => r.uid === uid);
  const journey = appData.journeyEntries.filter(r => r.uid === uid);
  const yearSet = new Set(ACADEMIC_YEARS);
  myClass.forEach(r => yearSet.add(r.year));
  assessments.forEach(r => yearSet.add(r.year));
  attEntries.forEach(r => yearSet.add(academicYearFromDate(r.date)));
  journey.forEach(r => yearSet.add(r.year));
  const years = [...yearSet].sort();
  return {
    myClass,
    assessments,
    attendance: buildMonthlyAttendance(uid, years),
    attendanceEntries: attEntries,
    journey,
    years
  };
}

function getAcademicYears(records) {
  if (records && Array.isArray(records.years)) return records.years;
  const years = new Set();
  [...records.myClass, ...records.assessments, ...records.attendance].forEach(r => years.add(r.year));
  return [...years].sort();
}

function isBlank(value) {
  return value === null || value === undefined || String(value).trim() === "";
}

// Show "Not Available" instead of an empty cell. Never invents a value.
function valueOrNA(value) {
  return isBlank(value) ? `<span class="na">${NOT_AVAILABLE}</span>` : escapeHTML(value);
}

function formatMonthYear(value) {
  // Workbook stores "YYYY-MM"; display as "June 2025".
  const match = /^(\d{4})-(\d{2})$/.exec(value || "");
  if (!match || !MONTH_ORDER[Number(match[2]) - 1]) return value;
  return `${MONTH_ORDER[Number(match[2]) - 1]} ${match[1]}`;
}

function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match || !MONTH_ORDER[Number(match[2]) - 1]) return value;
  return `${Number(match[3])} ${MONTH_ORDER[Number(match[2]) - 1]} ${match[1]}`;
}

function levelPill(level) {
  if (isBlank(level)) return `<span class="na">${NOT_AVAILABLE}</span>`;
  const key = String(level).slice(-1).toLowerCase();
  return `<span class="level-pill level-${/^[abc]$/.test(key) ? key : "x"}">${escapeHTML(level)}</span>`;
}

function bySubject(a, b) {
  return SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject);
}

function emptyYearMessage() {
  return `<div class="year-empty" role="status">${NO_YEAR_RECORDS}</div>`;
}

const LEVEL_NOTE = `<p class="scale-note">Level A/B/C are illustrative placeholders in the simulated dataset. They are not an officially confirmed SparkL grading scale.</p>`;

/* ---- Section renderers ---- */
function renderPersonal(student) {
  const fields = [
    ["Student UID", student.uid],
    ["Student Name", student.name],
    ["Date of Birth", isBlank(student.dateOfBirth) ? null : formatDate(student.dateOfBirth)],
    ["Gender", student.gender],
    ["Centre", student.centre],
    ["Mother Tongue", student.motherTongue],
    ["School Name", student.schoolName],
    ["School Grade", student.schoolGrade],
    ["Medium", student.medium],
    ["Enrolment Month", isBlank(student.enrolmentMonth) ? null : formatMonthYear(student.enrolmentMonth)],
    ["Exit Month", isBlank(student.exitMonth) ? null : formatMonthYear(student.exitMonth)],
    ["Family Background", student.familyBackground]
  ];
  return `
    <div class="panel-card">
      <h3 class="panel-title">Profile</h3>
      <dl class="field-grid">
        ${fields.map(([label, value]) => `
          <div class="field"><dt>${label}</dt><dd>${valueOrNA(value)}</dd></div>`).join("")}
      </dl>
      <p class="scale-note">School Grade is the student's class at school. It is separate from the subject learning levels shown under My Class and View Result. Exit Month is blank when no exit is recorded in the sample data; Family Background is not part of the supplied dataset.</p>
    </div>`;
}

// Year total = all sessions attended / all sessions conducted (not a mean of monthly %).
// A month missing either figure is left out of both totals.
function summarizeAttendance(rows) {
  const usable = rows.filter(r => !isBlank(r.conducted) && !isBlank(r.attended));
  const conducted = usable.reduce((sum, r) => sum + Number(r.conducted), 0);
  const attended = usable.reduce((sum, r) => sum + Number(r.attended), 0);
  const percentage = conducted > 0 ? (attended / conducted * 100).toFixed(2) : null;
  return { conducted, attended, percentage };
}

function renderYearSummary(rows) {
  const total = summarizeAttendance(rows);
  return `
    <div class="year-summary">
      <p class="year-summary-main">Overall Yearly Attendance: <strong>${total.percentage === null ? NOT_AVAILABLE : `${total.percentage}%`}</strong></p>
      <dl class="year-summary-totals">
        <div><dt>Total sessions conducted</dt><dd>${total.conducted}</dd></div>
        <div><dt>Total sessions attended</dt><dd>${total.attended}</dd></div>
      </dl>
    </div>`;
}

function renderMonthDetail(uid, year, month) {
  const index = MONTH_ORDER.indexOf(month);
  const key = monthKey(year, index);
  const calendarYear = Number(key.slice(0, 4));
  const entries = getAttendanceEntriesForMonth(uid, year, month);
  const attended = entries.filter(e => e.status === "Present").length;
  const pct = entries.length ? Math.round((attended / entries.length) * 1000) / 10 : null;
  const body = !entries.length
    ? `<div class="year-empty" role="status">No attendance records for ${escapeHTML(month)} ${calendarYear}.</div>`
    : `<p class="month-total">Present ${attended} of ${entries.length} recorded sessions (${pct}%)</p>
      <div class="table-scroll">
        <table class="data-table date-table">
          <thead><tr><th scope="col">Date</th><th scope="col">Day</th><th scope="col">Attendance</th><th scope="col" class="actions-col">Actions</th></tr></thead>
          <tbody>${entries.map(e => {
            const day = Number(e.date.slice(8, 10));
            const weekday = new Date(calendarYear, index, day).toLocaleDateString("en-GB", { weekday: "long" });
            const displayDate = `${String(day).padStart(2, "0")} ${month.slice(0, 3)} ${calendarYear}`;
            const isPresent = e.status === "Present";
            const safeId = escapeHTML(e.id);
            const safeLabel = escapeHTML(`${displayDate} attendance`);
            return `<tr>
              <td>${escapeHTML(displayDate)}</td>
              <td>${escapeHTML(weekday)}</td>
              <td><span class="status ${isPresent ? "present" : "absent"}">${isPresent ? "Present" : "Absent"}</span></td>
              <td class="actions-col">
                <div class="action-group">
                  <button type="button" class="row-action row-action-edit" data-action="edit-attendance" data-id="${safeId}" aria-label="Edit ${safeLabel}">Edit</button>
                  <button type="button" class="row-action row-action-delete" data-action="delete-attendance" data-id="${safeId}" aria-label="Delete ${safeLabel}">Delete</button>
                </div>
              </td>
            </tr>`;
          }).join("")}</tbody>
        </table>
      </div>`;
  return `
    <div class="month-toolbar">
      <button type="button" class="back-button" data-month-back>← Back to monthly view</button>
    </div>
    <h4 class="month-title" tabindex="-1">${escapeHTML(month)} ${calendarYear} – Attendance Details</h4>
    ${body}
    <p class="scale-note">Initial seeded dates and statuses are fictional SIMULATED DATA. Any additions, edits or deletions persist in this browser via localStorage and automatically recalculate monthly and yearly totals.</p>`;
}

function renderAttendance(records, year) {
  const rows = year
    ? records.attendance
        .filter(r => r.year === year)
        .sort((a, b) => MONTH_ORDER.indexOf(a.month) - MONTH_ORDER.indexOf(b.month))
    : [];
  return `
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">Attendance ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
        ${addButtonHTML("add-attendance", "Add Attendance Record")}
      </div>
      ${!rows.length ? emptyYearMessage() : `
      ${renderYearSummary(rows)}
      ${profileState.month ? renderMonthDetail(profileState.uid, year, profileState.month) : `
      <p class="month-hint">Select a month to view, edit or delete date-wise records.</p>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Month</th><th scope="col" class="num">Sessions conducted</th><th scope="col" class="num">Sessions attended</th><th scope="col">Attendance %</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const pct = isBlank(r.percentage) ? null : Number(r.percentage);
              return `<tr>
                <td><button type="button" class="month-button" data-month="${escapeHTML(r.month)}">${escapeHTML(r.month)} <span aria-hidden="true">›</span></button></td>
                <td class="num">${valueOrNA(r.conducted)}</td>
                <td class="num">${valueOrNA(r.attended)}</td>
                <td>${pct === null || isNaN(pct) ? `<span class="na">${NOT_AVAILABLE}</span>` :
                  `<div class="pct-cell"><span class="pct-bar" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></span><span class="pct-text">${pct}%</span></div>`}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
      <p class="scale-note">Formula: (Sessions Attended / Sessions Conducted) × 100. Academic year runs June to May. Initial figures are calculated from fictional SIMULATED DATA; “Not Available” means no records for that month.</p>`}`}
    </div>`;
}

function addButtonHTML(action, label) {
  return `<button type="button" class="crud-add-btn" data-action="${escapeHTML(action)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
    <span>${escapeHTML(label)}</span>
  </button>`;
}

function rowActionsHTML(entity, id, itemLabel) {
  const safeId = escapeHTML(id);
  const safeLabel = escapeHTML(itemLabel);
  return `<div class="action-group">
    <button type="button" class="row-action row-action-view" data-action="view-${entity}" data-id="${safeId}" aria-label="View ${safeLabel}">View</button>
    <button type="button" class="row-action row-action-edit" data-action="edit-${entity}" data-id="${safeId}" aria-label="Edit ${safeLabel}">Edit</button>
    <button type="button" class="row-action row-action-delete" data-action="delete-${entity}" data-id="${safeId}" aria-label="Delete ${safeLabel}">Delete</button>
  </div>`;
}

function renderResults(records, year) {
  const rows = year ? records.assessments.filter(r => r.year === year) : [];
  const subjects = [...new Set(rows.map(r => r.subject))]
    .sort((a, b) => SUBJECT_ORDER.indexOf(a) - SUBJECT_ORDER.indexOf(b));
  const toolbar = `
    <div class="section-toolbar">
      <div class="section-toolbar-copy">
        <h3>Periodic Assessments ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
        <p>Add, view, edit or delete subject-wise periodic assessment records.</p>
      </div>
      ${addButtonHTML("add-assessment", "Add Assessment")}
    </div>`;
  if (!rows.length) {
    return `${toolbar}${emptyYearMessage()}`;
  }
  return `
    ${toolbar}
    <div class="subject-stack">
      ${subjects.map(subject => `
        <div class="panel-card">
          <h3 class="panel-title">${escapeHTML(subject)} <span class="year-badge">${escapeHTML(year)}</span></h3>
          <div class="table-scroll">
            <table class="data-table remarks-table">
              <thead><tr><th scope="col">Test</th><th scope="col">Recorded level</th><th scope="col">Educator remarks</th><th scope="col" class="actions-col">Actions</th></tr></thead>
              <tbody>
                ${rows.filter(r => r.subject === subject).sort((a, b) => a.test - b.test).map(r => `
                  <tr>
                    <td>Test ${valueOrNA(r.test)}</td>
                    <td>${levelPill(r.level)}</td>
                    <td class="remarks">${valueOrNA(r.remarks)}</td>
                    <td class="actions-col">${rowActionsHTML("assessment", r.id, `${r.subject} Test ${r.test} (${r.year})`)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>`).join("")}
      <p class="scale-note">${LEVEL_NOTE.replace(/<\/?p[^>]*>/g, "")} Remarks for initial seeded records are generic placeholders; user-added entries persist in this browser via localStorage.</p>
    </div>`;
}

function renderMyClass(records, year) {
  const rows = year ? records.myClass.filter(r => r.year === year).sort(bySubject) : [];
  return `
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">My Class ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
        ${addButtonHTML("add-level", "Add Learning Level")}
      </div>
      ${!rows.length ? emptyYearMessage() : `
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Subject</th><th scope="col">Starting level</th><th scope="col">Ending level</th><th scope="col" class="actions-col">Actions</th></tr></thead>
          <tbody>
            ${rows.map(r => `<tr>
              <td><strong>${valueOrNA(r.subject)}</strong></td>
              <td>${levelPill(r.start)}</td>
              <td>${levelPill(r.end)}</td>
              <td class="actions-col">${rowActionsHTML("level", r.id, `${r.subject} learning level (${r.year})`)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`}
      ${LEVEL_NOTE}
    </div>`;
}

function renderJourney(records, year) {
  const entries = getJourneyEntriesForStudent(profileState.uid, year);
  const cls = year ? records.myClass.filter(r => r.year === year).sort(bySubject) : [];
  const tests = year ? records.assessments.filter(r => r.year === year) : [];
  const att = year ? records.attendance.filter(r => r.year === year && !isBlank(r.conducted) && !isBlank(r.attended)) : [];
  const attSummary = summarizeAttendance(att);
  const hasHistory = cls.length || tests.length || att.length;

  const historyHTML = !year
    ? `<div class="year-empty" role="status">Select an academic year to view the student's history.</div>`
    : !hasHistory
      ? `<div class="year-empty" role="status">No student history records are available for ${escapeHTML(year)}.</div>`
      : `<div class="panel-card journey-history-card">
          <div class="panel-header-row">
            <h3 class="panel-title">Student History <span class="year-badge">${escapeHTML(year)}</span></h3>
            <span class="simulated-label">SIMULATED DATA</span>
          </div>
          <h4 class="mini-heading">Learning Levels (Starting → Ending)</h4>
          ${cls.length ? `<div class="table-scroll"><table class="data-table">
            <thead><tr><th scope="col">Subject</th><th scope="col">Starting level</th><th scope="col">Ending level</th></tr></thead>
            <tbody>${cls.map(r => `<tr><td><strong>${valueOrNA(r.subject)}</strong></td><td>${levelPill(r.start)}</td><td>${levelPill(r.end)}</td></tr>`).join("")}</tbody>
          </table></div>` : `<p class="na-line">${NO_YEAR_RECORDS}</p>`}
          <h4 class="mini-heading">Academic Year Summary</h4>
          <ul class="history-list">
            <li><span>Periodic assessment records</span><strong>${tests.length}</strong></li>
            <li><span>Attendance months recorded</span><strong>${att.length}</strong></li>
            <li><span>Sessions attended / conducted</span><strong>${attSummary.attended} / ${attSummary.conducted}</strong></li>
            <li><span>Attendance percentage</span><strong>${attSummary.percentage === null ? NOT_AVAILABLE : `${attSummary.percentage}%`}</strong></li>
          </ul>
          <div class="journey-snapshot-links">
            <button type="button" class="link-button" data-goto="myclass" data-year="${escapeHTML(year)}">View learning levels</button>
            <button type="button" class="link-button" data-goto="results" data-year="${escapeHTML(year)}">View assessments</button>
            <button type="button" class="link-button" data-goto="attendance" data-year="${escapeHTML(year)}">View attendance</button>
          </div>
          ${LEVEL_NOTE}
        </div>`;

  const timelineHTML = !entries.length
    ? `<div class="year-empty" role="status">No photo or video journey entries recorded for ${year ? escapeHTML(year) : "this academic year"} yet. Click <strong>+ Add Journey Entry</strong> to upload a learning milestone.</div>`
    : `<div class="journey-timeline" aria-label="Learning journey timeline">
        ${entries.map(e => {
          const isVideo = e.mediaType === "video";
          const safeId = escapeHTML(e.id);
          const safeCaption = escapeHTML(e.caption);
          const safeDate = escapeHTML(formatDate(e.date));
          const safeYear = escapeHTML(e.year);
          const sizeLabel = formatFileSize(e.fileSize);
          const metaLabel = [e.fileName, sizeLabel].filter(Boolean).join(" · ");
          return `
          <article class="journey-card${isVideo ? " is-video" : ""}" data-journey-id="${safeId}">
            <div class="journey-media" data-media-slot="${safeId}">
              <div class="journey-media-fallback">Loading ${isVideo ? "video" : "photo"}…</div>
            </div>
            <div class="journey-body">
              <div class="journey-meta">
                <div class="journey-meta-left">
                  <span class="journey-media-type ${isVideo ? "journey-type-video" : "journey-type-photo"}">${isVideo ? "Video" : "Photo"}</span>
                  <span class="journey-date">${safeDate}</span>
                  <span class="year-badge">${safeYear}</span>
                </div>
              </div>
              <p class="journey-caption">${safeCaption}</p>
              ${metaLabel ? `<p class="journey-file-info">${escapeHTML(metaLabel)}</p>` : ""}
              <div class="journey-footer">
                ${rowActionsHTML("journey", e.id, `${e.mediaType} entry from ${formatDate(e.date)}`)}
              </div>
            </div>
          </article>`;
        }).join("")}
      </div>`;

  return `
    <section class="journey-year-history" aria-labelledby="journeyHistoryHeading">
      ${historyHTML}
    </section>
    <section class="journey-media-section" aria-labelledby="journeyMediaHeading">
      <div class="journey-toolbar">
        <div class="section-toolbar-copy">
          <h3 id="journeyMediaHeading">Photos &amp; Videos ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
          <p>Photos and videos documenting the student's learning activities for the selected academic year.</p>
        </div>
        ${addButtonHTML("add-journey", "Add Journey Entry")}
      </div>
      <div class="journey-filter-row">
        <span class="journey-count">${entries.length} ${entries.length === 1 ? "entry" : "entries"} shown (newest first)</span>
      </div>
      ${timelineHTML}
      <p class="scale-note">Uploaded photos (up to 10 MB) and videos (up to 50 MB) are stored locally in this browser via IndexedDB; metadata is saved in localStorage. Nothing is sent to external servers.</p>
    </section>`;
}

function hydrateJourneyMedia(uid, year) {
  const token = ++journeyRenderToken;
  const entries = getJourneyEntriesForStudent(uid, year);
  if (!entries.length) return;
  if (!isIndexedDBAvailable()) {
    entries.forEach(e => {
      const slot = profilePanel.querySelector(`[data-media-slot="${e.id}"]`);
      if (slot) slot.innerHTML = `<div class="journey-media-fallback">Media playback is unavailable because IndexedDB is not supported in this browser environment.</div>`;
    });
    return;
  }
  entries.forEach(e => {
    getMediaBlob(e.id).then(blob => {
      if (token !== journeyRenderToken || profileState.uid !== uid || profileState.section !== "history") return;
      const slot = profilePanel.querySelector(`[data-media-slot="${e.id}"]`);
      if (!slot) return;
      if (!blob) {
        slot.innerHTML = `<div class="journey-media-fallback">Media file not found in browser storage. Use Edit to upload it again.</div>`;
        return;
      }
      revokeObjectURL(e.id);
      const url = URL.createObjectURL(blob);
      journeyObjectURLs.set(e.id, url);
      if (e.mediaType === "video") {
        slot.innerHTML = `<video class="journey-video" src="${escapeHTML(url)}" controls preload="metadata" aria-label="${escapeHTML(e.caption)}"></video>`;
      } else {
        slot.innerHTML = `<button type="button" class="journey-img-btn" data-action="view-journey" data-id="${escapeHTML(e.id)}" aria-label="View full photo: ${escapeHTML(e.caption)}"><img class="journey-img" src="${escapeHTML(url)}" alt="${escapeHTML(e.caption)}"></button>`;
      }
    }).catch(() => {
      if (token !== journeyRenderToken) return;
      const slot = profilePanel.querySelector(`[data-media-slot="${e.id}"]`);
      if (slot) slot.innerHTML = `<div class="journey-media-fallback">Could not load stored media from browser storage.</div>`;
    });
  });
}

// One record per student criterion: { category, subject, criterion, observation, date }.
function getFeedback(uid) {
  const stored = feedbackRecords[uid] || [];
  const found = new Map();
  let index = 0;
  FEEDBACK_CRITERIA.forEach(group => group.criteria.forEach(name => found.set(`${group.category}|${name}`, stored[index++])));
  return FEEDBACK_LAYOUT.flatMap(part => part.cards.flatMap(card =>
    Object.entries(card.categories).flatMap(([category, criteria]) => criteria.map(criterion => ({
      category, subject: card.title, criterion,
      observation: found.get(`${card.source}|${criterion}`) || null,
      date: null // the supplied records hold no observation dates
    })))));
}

function renderCardObservations(uid, cardTitle, category, year) {
  const entries = getObservationsForCardCategory(uid, cardTitle, category)
    .filter(o => !year || academicYearFromDate(o.date) === year);
  if (!entries.length) return "";
  return `
    <div class="card-obs-wrap">
      <div class="card-obs-header">
        <span class="card-obs-label">Educator Observations</span>
        <span class="card-obs-badge">${entries.length}</span>
      </div>
      <ul class="card-obs-list">
        ${entries.map(o => {
          const safeId = escapeHTML(o.id);
          const safeDate = escapeHTML(formatDate(o.date));
          const safeLabel = escapeHTML(`${cardTitle} ${category} observation on ${formatDate(o.date)}`);
          return `
          <li class="card-obs-item">
            <div class="card-obs-head">
              <span class="card-obs-date">${safeDate}</span>
              <div class="action-group">
                <button type="button" class="row-action row-action-sm row-action-edit" data-action="edit-observation" data-id="${safeId}" aria-label="Edit ${safeLabel}">Edit</button>
                <button type="button" class="row-action row-action-sm row-action-delete" data-action="delete-observation" data-id="${safeId}" aria-label="Delete ${safeLabel}">Delete</button>
              </div>
            </div>
            <p class="card-obs-text">${escapeHTML(o.text)}</p>
          </li>`;
        }).join("")}
      </ul>
    </div>`;
}

function renderFeedback(uid, year) {
  const records = getFeedback(uid);
  const item = r => `<div><dt>${escapeHTML(r.criterion)}</dt><dd>${r.observation
    ? escapeHTML(r.observation)
    : `<span class="na">Placeholder – no observation recorded</span>`}${r.date ? `<small>${escapeHTML(r.date)}</small>` : ""}</dd></div>`;
  return `
    <div class="feedback-top-bar">
      <div class="feedback-disclaimer" role="note">
        <strong>SIMULATED FEEDBACK – NOT ACTUAL SPARKL OBSERVATIONS</strong>
        <p>The baseline criteria below are fictional sample data for prototype demonstration. Dated educator observations are filtered by the selected academic year and appear inside their matching card and subcategory. New entries persist in this browser via localStorage.</p>
      </div>
      ${addButtonHTML("add-observation", "Add Observation")}
    </div>
    <p class="feedback-year-note">Showing educator observations for <strong>${escapeHTML(year || "all academic years")}</strong>. Academic years run from June to May.</p>
    ${FEEDBACK_LAYOUT.map(part => `
      <h3 class="feedback-heading">${part.heading}</h3>
      <div class="feedback-grid">${part.cards.map(card => `
        <section class="panel-card feedback-card">
          <h4 class="panel-title">${card.title}</h4>
          ${Object.keys(card.categories).map(category => `
            ${category === card.title ? "" : `<h5 class="feedback-category">${category}</h5>`}
            <dl class="feedback-list">${records.filter(r => r.subject === card.title && r.category === category).map(item).join("")}</dl>
            ${renderCardObservations(uid, card.title, category, year)}`).join("")}
        </section>`).join("")}
      </div>`).join("")}`;
}

/* ---- Profile shell ---- */
function renderProfile() {
  if (profileState.section !== "attendance") profileState.month = null;
  const student = students.find(s => s.uid === profileState.uid);
  if (!student) return;
  const records = getStudentRecords(student.uid);
  const years = getAcademicYears(records);
  if (!years.includes(profileState.year)) profileState.year = years[years.length - 1] || null;
  const section = SECTIONS.find(s => s.id === profileState.section);

  document.getElementById("profileHeader").innerHTML = `
    <span class="avatar avatar-lg" aria-hidden="true">${initials(student.name)}</span>
    <div class="profile-id">
      <h1>${escapeHTML(student.name)}</h1>
      <div class="profile-meta">
        <span class="uid-pill">${escapeHTML(student.uid)}</span>
        <span class="centre-text"><span class="centre-mark"></span>${escapeHTML(student.centre)}</span>
        <span class="grade-pill">School grade: ${escapeHTML(student.schoolGrade)}</span>
        <button type="button" class="row-action row-action-edit" data-profile-action="change-centre">Change Centre</button>
      </div>
    </div>
    <div class="data-tag"><span class="data-tag-dot"></span> Simulated data</div>`;

  document.getElementById("sectionTabs").innerHTML = SECTIONS.map(s => `
    <button type="button" role="tab" class="tab${s.id === profileState.section ? " active" : ""}" data-section="${s.id}" aria-selected="${s.id === profileState.section}">${s.label}</button>`).join("");

  const yearBar = document.getElementById("yearBar");
  yearBar.hidden = !section.usesYear;
  document.getElementById("yearTabs").innerHTML = years.map(y => `
    <button type="button" class="year-tab${y === profileState.year ? " active" : ""}" data-year="${escapeHTML(y)}" aria-pressed="${y === profileState.year}">${escapeHTML(y)}</button>`).join("");

  const panel = document.getElementById("profilePanel");
  switch (section.id) {
    case "personal":   panel.innerHTML = renderPersonal(student); break;
    case "attendance": panel.innerHTML = renderAttendance(records, profileState.year); break;
    case "results":    panel.innerHTML = renderResults(records, profileState.year); break;
    case "myclass":    panel.innerHTML = renderMyClass(records, profileState.year); break;
    case "feedback":   panel.innerHTML = renderFeedback(student.uid, profileState.year); break;
    case "history":
      panel.innerHTML = renderJourney(records, profileState.year);
      hydrateJourneyMedia(student.uid, profileState.year);
      break;
  }
}

const homeView = document.getElementById("homeView");
const placeholderView = document.getElementById("placeholderView");
const appShell = document.querySelector(".app-shell");
const PLACEHOLDERS = { educator: "Educator Portal", donor: "Donor Portal" };
let directoryScroll = 0; // restored when the user returns to the directory

function showOnly(view) {
  [homeView, placeholderView, appShell].forEach(el => { el.hidden = el !== view; });
}

function showPortal() {
  showOnly(appShell);
}

function showHome() {
  showOnly(homeView);
  document.title = "Project SparkL";
  window.scrollTo(0, 0);
}

function showPlaceholder(key) {
  showOnly(placeholderView);
  document.getElementById("placeholderTitle").textContent = PLACEHOLDERS[key];
  document.title = `${PLACEHOLDERS[key]} | Project SparkL`;
  window.scrollTo(0, 0);
}

function showDirectory() {
  showPortal();
  profileView.hidden = true;
  directoryView.hidden = false;
  document.title = "Student Directory | Project SparkL";
  window.scrollTo(0, directoryScroll);
}

function showProfile(uid) {
  const student = students.find(s => s.uid === uid);
  if (!student) { location.hash = "#/students"; return; }
  if (profileState.uid !== uid) {
    revokeAllJourneyObjectURLs();
    profileState.uid = uid;
    profileState.section = "personal";
    profileState.year = null;
    profileState.month = null;
  }
  showPortal();
  directoryView.hidden = true;
  profileView.hidden = false;
  document.title = `${student.name} | Project SparkL`;
  renderProfile();
  window.scrollTo(0, 0);
}

// Hash routing: #/ home, #/students directory, #/student/SIM001 profile.
function route() {
  if (!appShell.hidden && !directoryView.hidden) directoryScroll = window.scrollY;
  const match = /^#\/student\/([^/]+)$/.exec(location.hash);
  const page = location.hash.replace(/^#\//, "");
  if (match) showProfile(decodeURIComponent(match[1]));
  else if (page === "students") showDirectory();
  else if (Object.prototype.hasOwnProperty.call(PLACEHOLDERS, page)) showPlaceholder(page);
  else showHome();
}

function openStudent(uid) {
  location.hash = `#/student/${encodeURIComponent(uid)}`;
}

/* ---- Toast & Modal helpers ---- */
const crudModal = document.getElementById("crudModal");
const crudModalDialog = crudModal ? crudModal.querySelector(".modal-dialog") : null;
const crudModalTitle = document.getElementById("crudModalTitle");
const crudModalBody = document.getElementById("crudModalBody");
const crudModalClose = document.getElementById("crudModalClose");
const toastEl = document.getElementById("toast");

let toastTimer = null;
let lastFocusedElement = null;
let modalState = null;
let isSavingModal = false;

function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.toggle("toast-error", Boolean(isError));
  toastEl.hidden = false;
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3400);
}

function openModal(title, bodyHTML, state, wide = false) {
  lastFocusedElement = typeof HTMLElement !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modalState = state || null;
  if (crudModalDialog && crudModalDialog.classList) {
    crudModalDialog.classList.toggle("modal-wide", Boolean(wide));
  }
  crudModalTitle.textContent = title;
  crudModalBody.innerHTML = bodyHTML;
  crudModal.hidden = false;
  document.body.classList.add("modal-open");
  const focusTarget = crudModalBody.querySelector("input, select, textarea, button");
  if (focusTarget) focusTarget.focus();
  else crudModalClose.focus();
}

function closeModal() {
  if (crudModal.hidden) return;
  if (modalState && modalState.previewUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    URL.revokeObjectURL(modalState.previewUrl);
  }
  crudModal.hidden = true;
  crudModalBody.innerHTML = "";
  modalState = null;
  isSavingModal = false;
  if (crudModalDialog && crudModalDialog.classList) crudModalDialog.classList.remove("modal-wide");
  document.body.classList.remove("modal-open");
  if (lastFocusedElement && document.contains(lastFocusedElement)) {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
}

function showFormError(message) {
  const errEl = crudModalBody.querySelector("#crudFormError");
  if (!errEl) return;
  errEl.textContent = message;
  errEl.hidden = !message;
}

function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function currentStudent() {
  return students.find(s => s.uid === profileState.uid) || null;
}

function yearSelectHTML(selectedYear) {
  const years = getAllKnownYears();
  const useCustom = selectedYear && !years.includes(selectedYear);
  return `
    <div class="form-group">
      <label for="fieldYear">Academic Year</label>
      <select id="fieldYear" name="year" required>
        ${years.map(y => `<option value="${escapeHTML(y)}"${y === selectedYear ? " selected" : ""}>${escapeHTML(y)}</option>`).join("")}
        <option value="__custom__"${useCustom ? " selected" : ""}>Other academic year…</option>
      </select>
    </div>
    <div class="form-group" id="customYearGroup"${useCustom ? "" : " hidden"}>
      <label for="fieldCustomYear">New Academic Year (YYYY-YY)</label>
      <input id="fieldCustomYear" name="customYear" type="text" placeholder="e.g. 2027-28" value="${useCustom ? escapeHTML(selectedYear) : ""}" maxlength="7" autocomplete="off">
    </div>`;
}

function readYearFromForm(form) {
  const selected = form.elements.year.value;
  if (selected === "__custom__") {
    return form.elements.customYear.value.trim();
  }
  return selected;
}

function subjectOptionsHTML(selected) {
  return SUBJECT_ORDER.map(s => `<option value="${escapeHTML(s)}"${s === selected ? " selected" : ""}>${escapeHTML(s)}</option>`).join("");
}

function levelOptionsHTML(selected) {
  return LEVEL_OPTIONS.map(l => `<option value="${escapeHTML(l)}"${l === selected ? " selected" : ""}>${escapeHTML(l)}</option>`).join("");
}

function categoryOptionsHTML(selected) {
  return OBSERVATION_CATEGORIES.map(c => `<option value="${escapeHTML(c)}"${c === selected ? " selected" : ""}>${escapeHTML(c)}</option>`).join("");
}

function observationSubjectControlHTML(category, selectedCardTitle) {
  const info = OBSERVATION_TARGETS[category] || { isSubject: false, targets: [] };
  const hidden = !info.isSubject;
  const chosen = info.targets.includes(selectedCardTitle) ? selectedCardTitle : (info.targets[0] || "");
  return `
    <div class="form-group" id="obsSubjectGroup"${hidden ? " hidden" : ""}>
      <label for="fieldObsSubject">Subject</label>
      <select id="fieldObsSubject" name="subject"${hidden ? "" : " required"}>
        ${info.targets.map(t => `<option value="${escapeHTML(t)}"${t === chosen ? " selected" : ""}>${escapeHTML(t)}</option>`).join("")}
      </select>
    </div>`;
}

function updateObservationSubjectSelect(category, preferredSubject) {
  const group = crudModalBody.querySelector("#obsSubjectGroup");
  const select = crudModalBody.querySelector("#fieldObsSubject");
  if (!group || !select) return;
  const info = OBSERVATION_TARGETS[category] || { isSubject: false, targets: [] };
  group.hidden = !info.isSubject;
  select.required = info.isSubject;
  const chosen = info.targets.includes(preferredSubject) ? preferredSubject : (info.targets[0] || "");
  select.innerHTML = info.targets.map(t => `<option value="${escapeHTML(t)}"${t === chosen ? " selected" : ""}>${escapeHTML(t)}</option>`).join("");
  const hint = crudModalBody.querySelector("#obsTargetHint");
  if (hint) {
    hint.textContent = info.isSubject
      ? `Valid subjects for ${category}: ${info.targets.join(", ")}.`
      : `Will be added inside the ${category} card.`;
  }
}

function acceptAttrForMediaType(mediaType) {
  return mediaType === "video"
    ? "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
    : "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
}

function nextTestNumber(uid, year, subject) {
  const used = appData.assessments
    .filter(a => a.uid === uid && a.year === year && a.subject === subject)
    .map(a => Number(a.test));
  return used.length ? Math.min(99, Math.max(...used) + 1) : 1;
}

/* ---- CRUD modal builders ---- */
function openLevelForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const year = existing ? existing.year : (profileState.year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1]);
  const subject = existing ? existing.subject : SUBJECT_ORDER[0];
  const start = existing ? existing.start : LEVEL_OPTIONS[0];
  const end = existing ? existing.end : LEVEL_OPTIONS[0];
  openModal(
    mode === "edit" ? "Edit Learning Level" : "Add Learning Level",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}). Each student can have one learning level entry per subject and academic year.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        ${yearSelectHTML(year)}
      </div>
      <div class="form-group">
        <label for="fieldSubject">Subject</label>
        <select id="fieldSubject" name="subject" required>${subjectOptionsHTML(subject)}</select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="fieldStart">Starting Level</label>
          <select id="fieldStart" name="start" required>${levelOptionsHTML(start)}</select>
        </div>
        <div class="form-group">
          <label for="fieldEnd">Ending Level</label>
          <select id="fieldEnd" name="end" required>${levelOptionsHTML(end)}</select>
        </div>
      </div>
      <p class="form-hint">Level A, B and C are illustrative placeholders, not an official SparkL grading scale.</p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
        <button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Learning Level"}</button>
      </div>
    </form>`,
    { entity: "level", mode, id: existing ? existing.id : null }
  );
}

function openLevelView(record) {
  const student = currentStudent();
  if (!student || !record) return;
  openModal(
    "Learning Level Details",
    `<dl class="detail-list">
      <div><dt>Student</dt><dd>${escapeHTML(student.name)} (${escapeHTML(student.uid)})</dd></div>
      <div><dt>Academic Year</dt><dd>${escapeHTML(record.year)}</dd></div>
      <div><dt>Subject</dt><dd>${escapeHTML(record.subject)}</dd></div>
      <div><dt>Starting Level</dt><dd>${levelPill(record.start)}</dd></div>
      <div><dt>Ending Level</dt><dd>${levelPill(record.end)}</dd></div>
      <div><dt>Record ID</dt><dd><code>${escapeHTML(record.id)}</code></dd></div>
    </dl>
    <div class="modal-actions">
      <button type="button" class="row-action row-action-edit" data-modal-switch="edit-level" data-id="${escapeHTML(record.id)}">Edit</button>
      <button type="button" class="row-action row-action-delete" data-modal-switch="delete-level" data-id="${escapeHTML(record.id)}">Delete</button>
      <button type="button" class="secondary-button" data-modal-cancel>Close</button>
    </div>`,
    { entity: "level", mode: "view", id: record.id }
  );
}

function openAssessmentForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const year = existing ? existing.year : (profileState.year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1]);
  const subject = existing ? existing.subject : SUBJECT_ORDER[0];
  const test = existing ? existing.test : nextTestNumber(student.uid, year, subject);
  const level = existing ? existing.level : LEVEL_OPTIONS[0];
  const remarks = existing ? existing.remarks : "";
  openModal(
    mode === "edit" ? "Edit Periodic Assessment" : "Add Periodic Assessment",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}).</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        ${yearSelectHTML(year)}
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="fieldSubject">Subject</label>
          <select id="fieldSubject" name="subject" required>${subjectOptionsHTML(subject)}</select>
        </div>
        <div class="form-group">
          <label for="fieldTest">Test Number (1–99)</label>
          <input id="fieldTest" name="test" type="number" min="1" max="99" step="1" required value="${escapeHTML(test)}">
        </div>
      </div>
      <div class="form-group">
        <label for="fieldLevel">Recorded Level</label>
        <select id="fieldLevel" name="level" required>${levelOptionsHTML(level)}</select>
      </div>
      <div class="form-group">
        <label for="fieldRemarks">Educator Remarks (optional)</label>
        <textarea id="fieldRemarks" name="remarks" maxlength="1000" placeholder="Enter assessment remarks...">${escapeHTML(remarks)}</textarea>
      </div>
      <p class="form-hint">Level A, B and C are illustrative placeholders, not an official SparkL grading scale.</p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
        <button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Assessment"}</button>
      </div>
    </form>`,
    { entity: "assessment", mode, id: existing ? existing.id : null }
  );
}

function openAssessmentView(record) {
  const student = currentStudent();
  if (!student || !record) return;
  openModal(
    "Periodic Assessment Details",
    `<dl class="detail-list">
      <div><dt>Student</dt><dd>${escapeHTML(student.name)} (${escapeHTML(student.uid)})</dd></div>
      <div><dt>Academic Year</dt><dd>${escapeHTML(record.year)}</dd></div>
      <div><dt>Subject</dt><dd>${escapeHTML(record.subject)}</dd></div>
      <div><dt>Test Number</dt><dd>Test ${escapeHTML(record.test)}</dd></div>
      <div><dt>Recorded Level</dt><dd>${levelPill(record.level)}</dd></div>
      <div><dt>Educator Remarks</dt><dd>${valueOrNA(record.remarks)}</dd></div>
      <div><dt>Record ID</dt><dd><code>${escapeHTML(record.id)}</code></dd></div>
    </dl>
    <div class="modal-actions">
      <button type="button" class="row-action row-action-edit" data-modal-switch="edit-assessment" data-id="${escapeHTML(record.id)}">Edit</button>
      <button type="button" class="row-action row-action-delete" data-modal-switch="delete-assessment" data-id="${escapeHTML(record.id)}">Delete</button>
      <button type="button" class="secondary-button" data-modal-cancel>Close</button>
    </div>`,
    { entity: "assessment", mode: "view", id: record.id }
  );
}

function openObservationForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const category = existing ? existing.category : OBSERVATION_CATEGORIES[0];
  const cardTitle = existing ? existing.cardTitle : OBSERVATION_TARGETS[category].targets[0];
  const date = existing ? existing.date : todayISO();
  const text = existing ? existing.text : "";
  const info = OBSERVATION_TARGETS[category];
  openModal(
    mode === "edit" ? "Edit Educator Observation" : "Add Observation",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}). Observations appear directly inside their matching Feedback category card.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        <div class="form-group">
          <label for="fieldObsCategory">Category</label>
          <select id="fieldObsCategory" name="category" required>${categoryOptionsHTML(category)}</select>
        </div>
        ${observationSubjectControlHTML(category, cardTitle)}
      </div>
      <p id="obsTargetHint" class="form-hint">${info.isSubject ? `Valid subjects for ${escapeHTML(category)}: ${escapeHTML(info.targets.join(", "))}.` : `Will be added inside the ${escapeHTML(category)} card.`}</p>
      <div class="form-group">
        <label for="fieldDate">Observation Date</label>
        <input id="fieldDate" name="date" type="date" required value="${escapeHTML(date)}">
      </div>
      <div class="form-group">
        <label for="fieldText">Observation</label>
        <textarea id="fieldText" name="text" required maxlength="2000" placeholder="Write educator observation...">${escapeHTML(text)}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
        <button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Observation"}</button>
      </div>
    </form>`,
    { entity: "observation", mode, id: existing ? existing.id : null }
  );
}

function openAttendanceForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const date = existing ? existing.date : todayISO();
  const status = existing ? existing.status : "Present";
  openModal(
    mode === "edit" ? "Edit Attendance Record" : "Add Attendance Record",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}). Academic year is determined automatically using June to May.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        <div class="form-group">
          <label for="fieldDate">Attendance Date</label>
          <input id="fieldDate" name="date" type="date" required value="${escapeHTML(date)}">
        </div>
        <div class="form-group">
          <label for="fieldStatus">Attendance Status</label>
          <select id="fieldStatus" name="status" required>
            <option value="Present"${status === "Present" ? " selected" : ""}>Present</option>
            <option value="Absent"${status === "Absent" ? " selected" : ""}>Absent</option>
          </select>
        </div>
      </div>
      <p class="form-hint">Monthly and yearly totals recalculate automatically using (Sessions Attended / Sessions Conducted) × 100.</p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
        <button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Attendance Record"}</button>
      </div>
    </form>`,
    { entity: "attendance", mode, id: existing ? existing.id : null }
  );
}

function openJourneyForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const mediaType = existing ? existing.mediaType : "photo";
  const date = existing ? existing.date : todayISO();
  const year = existing ? existing.year : (profileState.year || academicYearFromDate(date));
  const caption = existing ? existing.caption : "";
  const currentFileHTML = existing
    ? `<div class="file-current-box">Current ${escapeHTML(existing.mediaType)}: <strong>${escapeHTML(existing.fileName || "Uploaded file")}</strong>${existing.fileSize ? ` (${escapeHTML(formatFileSize(existing.fileSize))})` : ""}. Leave file empty to keep it.</div>`
    : "";
  openModal(
    mode === "edit" ? "Edit Journey Entry" : "Add Journey Entry",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}). Media stays locally in this browser via IndexedDB (no external uploads).</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        <div class="form-group">
          <label for="fieldMediaType">Media Type</label>
          <select id="fieldMediaType" name="mediaType" required>
            <option value="photo"${mediaType === "photo" ? " selected" : ""}>Photo</option>
            <option value="video"${mediaType === "video" ? " selected" : ""}>Video</option>
          </select>
        </div>
        <div class="form-group">
          <label for="fieldDate">Date</label>
          <input id="fieldDate" name="date" type="date" required value="${escapeHTML(date)}">
        </div>
      </div>
      <div class="form-row">
        ${yearSelectHTML(year)}
      </div>
      <div class="form-group">
        <label for="fieldMediaFile">${mode === "edit" ? "Replace Media File (optional)" : "Upload Photo or Video"}</label>
        ${currentFileHTML}
        <input id="fieldMediaFile" class="file-input" name="mediaFile" type="file" accept="${acceptAttrForMediaType(mediaType)}"${mode === "edit" ? "" : " required"}>
        <p id="mediaFormatHint" class="form-hint">${mediaType === "video"
          ? "Supported: MP4, WEBM, MOV (where browser playback is supported). Max size: 50 MB."
          : "Supported: JPG, JPEG, PNG, WEBP. Max size: 10 MB."}</p>
      </div>
      <div class="form-group">
        <label for="fieldCaption">Caption / Description</label>
        <textarea id="fieldCaption" name="caption" required maxlength="1000" placeholder="Describe this learning milestone...">${escapeHTML(caption)}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
        <button type="submit" class="primary-button" id="crudSubmitBtn">${mode === "edit" ? "Save Changes" : "Add Journey Entry"}</button>
      </div>
    </form>`,
    { entity: "journey", mode, id: existing ? existing.id : null }
  );
}

function openJourneyView(record) {
  const student = currentStudent();
  if (!student || !record) return;
  const isVideo = record.mediaType === "video";
  openModal(
    isVideo ? "Video Journey Entry" : "Photo Journey Entry",
    `<div id="modalMediaSlot" class="journey-media" style="margin-bottom:14px">
      <div class="journey-media-fallback">Loading ${isVideo ? "video" : "photo"}…</div>
    </div>
    <dl class="detail-list">
      <div><dt>Student</dt><dd>${escapeHTML(student.name)} (${escapeHTML(student.uid)})</dd></div>
      <div><dt>Date &amp; Academic Year</dt><dd>${escapeHTML(formatDate(record.date))} · <span class="year-badge">${escapeHTML(record.year)}</span></dd></div>
      <div><dt>Caption</dt><dd>${escapeHTML(record.caption)}</dd></div>
      ${record.fileName ? `<div><dt>File</dt><dd>${escapeHTML(record.fileName)}${record.fileSize ? ` (${escapeHTML(formatFileSize(record.fileSize))})` : ""}</dd></div>` : ""}
      <div><dt>Record ID</dt><dd><code>${escapeHTML(record.id)}</code></dd></div>
    </dl>
    <div class="modal-actions">
      <button type="button" class="row-action row-action-edit" data-modal-switch="edit-journey" data-id="${escapeHTML(record.id)}">Edit</button>
      <button type="button" class="row-action row-action-delete" data-modal-switch="delete-journey" data-id="${escapeHTML(record.id)}">Delete</button>
      <button type="button" class="secondary-button" data-modal-cancel>Close</button>
    </div>`,
    { entity: "journey", mode: "view", id: record.id },
    true
  );
  getMediaBlob(record.id).then(blob => {
    if (!modalState || modalState.entity !== "journey" || modalState.mode !== "view" || modalState.id !== record.id) return;
    const slot = crudModalBody.querySelector("#modalMediaSlot");
    if (!slot) return;
    if (!blob) {
      slot.innerHTML = `<div class="journey-media-fallback">Media file not found in browser storage.</div>`;
      return;
    }
    const url = URL.createObjectURL(blob);
    modalState.previewUrl = url;
    if (isVideo) {
      slot.outerHTML = `<video class="modal-media" src="${escapeHTML(url)}" controls preload="metadata" aria-label="${escapeHTML(record.caption)}"></video>`;
    } else {
      slot.outerHTML = `<img class="modal-img" src="${escapeHTML(url)}" alt="${escapeHTML(record.caption)}">`;
    }
  }).catch(() => {
    const slot = crudModalBody.querySelector("#modalMediaSlot");
    if (slot) slot.innerHTML = `<div class="journey-media-fallback">Could not load stored media from browser storage.</div>`;
  });
}

function openDeleteConfirm(entity, record) {
  const student = currentStudent();
  if (!student || !record) return;
  let title = "Confirm Deletion";
  let summary = "";
  if (entity === "level") {
    title = "Delete Learning Level";
    summary = `<strong>${escapeHTML(record.subject)}</strong> learning level for <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(record.year)}: ${escapeHTML(record.start)} → ${escapeHTML(record.end)}).`;
  } else if (entity === "assessment") {
    title = "Delete Periodic Assessment";
    summary = `<strong>${escapeHTML(record.subject)} — Test ${escapeHTML(record.test)}</strong> for <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(record.year)}, ${escapeHTML(record.level)}).`;
  } else if (entity === "observation") {
    title = "Delete Observation";
    const preview = record.text.length > 140 ? `${record.text.slice(0, 140)}…` : record.text;
    const cardNote = record.cardTitle !== record.category ? `${record.cardTitle} · ${record.category}` : record.category;
    summary = `<strong>${escapeHTML(cardNote)}</strong> observation dated <strong>${escapeHTML(formatDate(record.date))}</strong> for <strong>${escapeHTML(student.name)}</strong>:<br>${escapeHTML(preview)}`;
  } else if (entity === "attendance") {
    title = "Delete Attendance Record";
    summary = `Attendance entry on <strong>${escapeHTML(formatDate(record.date))}</strong> (<strong>${escapeHTML(record.status)}</strong>) for <strong>${escapeHTML(student.name)}</strong>. Monthly and yearly totals will recalculate immediately.`;
  } else if (entity === "journey") {
    title = "Delete Journey Entry";
    const preview = record.caption.length > 140 ? `${record.caption.slice(0, 140)}…` : record.caption;
    summary = `<strong>${record.mediaType === "video" ? "Video" : "Photo"}</strong> entry dated <strong>${escapeHTML(formatDate(record.date))}</strong> (${escapeHTML(record.year)}) for <strong>${escapeHTML(student.name)}</strong>:<br>${escapeHTML(preview)}`;
  }
  openModal(
    title,
    `<div class="form-summary-box">${summary}</div>
    <p class="form-hint" style="margin-top:12px">This will permanently remove this record from browser storage.</p>
    <div class="modal-actions">
      <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
      <button type="button" class="danger-button" data-confirm-delete>Delete Record</button>
    </div>`,
    { entity, mode: "delete", id: record.id }
  );
}

function findStudentRecord(entity, id) {
  const uid = profileState.uid;
  if (!uid || !id) return null;
  if (entity === "level") return appData.learningLevels.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "assessment") return appData.assessments.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "observation") return appData.observations.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "attendance") return appData.attendance.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "journey") return appData.journeyEntries.find(r => r.id === id && r.uid === uid) || null;
  return null;
}

function handleAction(action, id) {
  if (!action) return;
  if (action === "add-level") return openLevelForm("add");
  if (action === "add-assessment") return openAssessmentForm("add");
  if (action === "add-observation") return openObservationForm("add");
  if (action === "add-attendance") return openAttendanceForm("add");
  if (action === "add-journey") return openJourneyForm("add");
  const match = /^(view|edit|delete)-(level|assessment|observation|attendance|journey)$/.exec(action);
  if (!match) return;
  const [, verb, entity] = match;
  const record = findStudentRecord(entity, id);
  if (!record) {
    showToast("Record not found for this student.", true);
    return;
  }
  if (verb === "view") {
    if (entity === "level") return openLevelView(record);
    if (entity === "assessment") return openAssessmentView(record);
    if (entity === "journey") return openJourneyView(record);
  } else if (verb === "edit") {
    if (entity === "level") return openLevelForm("edit", record);
    if (entity === "assessment") return openAssessmentForm("edit", record);
    if (entity === "observation") return openObservationForm("edit", record);
    if (entity === "attendance") return openAttendanceForm("edit", record);
    if (entity === "journey") return openJourneyForm("edit", record);
  } else if (verb === "delete") {
    return openDeleteConfirm(entity, record);
  }
}

function openAddStudentForm() {
  const centreOptions = CENTRE_NAMES.map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  const today = todayISO();
  const month = today.slice(0, 7);
  openModal("Register New Student", `
    <form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">All required student details must be entered. A unique UID is generated automatically from enrolment year and centre.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <h3 class="form-section-title">Basic Information</h3>
      <div class="form-row">
        <div class="form-group"><label for="newStudentName">Student Name *</label><input id="newStudentName" name="studentName" required maxlength="120"></div>
        <div class="form-group"><label for="newStudentDOB">Date of Birth *</label><input id="newStudentDOB" name="dateOfBirth" type="date" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label for="newStudentGender">Gender *</label><select id="newStudentGender" name="gender" required><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></div>
        <div class="form-group"><label for="newStudentMotherTongue">Mother Tongue *</label><input id="newStudentMotherTongue" name="motherTongue" required maxlength="60"></div>
      </div>
      <h3 class="form-section-title">Centre &amp; Enrolment Details</h3>
      <div class="form-row">
        <div class="form-group"><label for="newStudentCentre">Centre *</label><select id="newStudentCentre" name="centre" required><option value="">Select centre</option>${centreOptions}</select></div>
        <div class="form-group"><label for="newStudentEnrolment">Enrolment Month *</label><input id="newStudentEnrolment" name="enrolmentMonth" type="month" required value="${month}"></div>
      </div>
      <div class="form-group"><label for="newStudentExit">Exit Month (optional)</label><input id="newStudentExit" name="exitMonth" type="month"></div>
      <h3 class="form-section-title">School Information</h3>
      <div class="form-row">
        <div class="form-group"><label for="newStudentSchool">School Name *</label><input id="newStudentSchool" name="schoolName" required maxlength="160"></div>
        <div class="form-group"><label for="newStudentGrade">School Grade *</label><input id="newStudentGrade" name="schoolGrade" required maxlength="40" placeholder="e.g. Class 5"></div>
      </div>
      <div class="form-group"><label for="newStudentMedium">Medium of Instruction *</label><input id="newStudentMedium" name="medium" required maxlength="60"></div>
      <h3 class="form-section-title">Additional Information</h3>
      <div class="form-group"><label for="newStudentFamily">Family Background (optional)</label><textarea id="newStudentFamily" name="familyBackground" maxlength="2000"></textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">Register Student</button></div>
    </form>`, { entity: "student", mode: "add" }, true);
}

function openChangeCentreForm() {
  const student = currentStudent();
  if (!student) return;
  const options = CENTRE_NAMES.map(c => `<option value="${escapeHTML(c)}"${c === student.centre ? " selected" : ""}>${escapeHTML(c)}</option>`).join("");
  openModal("Change Student Centre", `
    <form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> · Current centre: ${escapeHTML(student.centre)} · UID: ${escapeHTML(student.uid)}</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-group"><label for="transferCentre">New Centre</label><select id="transferCentre" name="newCentre" required>${options}</select></div>
      <div class="form-group"><label for="transferDate">Transfer Date</label><input id="transferDate" name="transferDate" type="date" value="${todayISO()}" required></div>
      <p class="form-hint">The UID will receive a C suffix on the first centre transfer. Existing attendance, assessments, feedback and journey records will remain linked to this student.</p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">Confirm Centre Change</button></div>
    </form>`, { entity: "transfer", mode: "add" });
}

function handleModalSubmit(form) {
  if (!modalState || isSavingModal) return;
  const { entity, mode, id } = modalState;
  if (entity === "transfer") {
    const student = currentStudent();
    const newCentre = form.elements.newCentre.value;
    const date = form.elements.transferDate.value;
    if (!student || !CENTRE_NAMES.includes(newCentre)) return showFormError("Select a valid centre.");
    if (!isValidISODate(date)) return showFormError("Select a valid transfer date.");
    if (newCentre === student.centre) return showFormError("Choose a different centre.");
    const previousCentre = student.centre;
    const previousUid = student.uid;
    const originalUid = student.originalUid || previousUid;
    const nextUid = previousUid.endsWith("C") ? previousUid : previousUid + "C";
    // Keep every linked record attached after the UID changes.
    ["learningLevels", "assessments", "attendance", "observations", "journeyEntries"].forEach(key => {
      appData[key].forEach(record => { if (record.uid === previousUid) record.uid = nextUid; });
    });
    if (feedbackRecords[previousUid]) {
      feedbackRecords[nextUid] = feedbackRecords[previousUid];
      delete feedbackRecords[previousUid];
    }
    student.originalUid = originalUid;
    student.uid = nextUid;
    student.centre = newCentre;
    student.transferHistory = [...(student.transferHistory || []), { date, previousCentre, newCentre }];
    if (!saveAppData()) {
      ["learningLevels", "assessments", "attendance", "observations", "journeyEntries"].forEach(key => {
        appData[key].forEach(record => { if (record.uid === nextUid) record.uid = previousUid; });
      });
      student.uid = previousUid;
      student.centre = previousCentre;
      return;
    }
    try {
      const current = JSON.parse(localStorage.getItem(TRANSFER_STORAGE_KEY) || "[]");
      const next = Array.isArray(current) ? current.filter(t => t.uid !== originalUid) : [];
      next.push({ uid: originalUid, currentUid: student.uid, currentCentre: student.centre, history: student.transferHistory });
      localStorage.setItem(TRANSFER_STORAGE_KEY, JSON.stringify(next));
    } catch { showToast("Centre updated, but transfer history could not be saved.", true); }
    profileState.uid = student.uid;
    closeModal(); populateCentreFilter(); renderProfile(); filterStudents();
    showToast("Centre updated. Previous student records have been retained.");
    return;
  }
  if (entity === "student") {
    const name = form.elements.studentName.value.trim();
    const dateOfBirth = form.elements.dateOfBirth.value;
    const gender = form.elements.gender.value;
    const motherTongue = form.elements.motherTongue.value.trim();
    const centre = form.elements.centre.value;
    const enrolmentMonth = form.elements.enrolmentMonth.value;
    const exitMonth = form.elements.exitMonth.value || null;
    const schoolName = form.elements.schoolName.value.trim();
    const schoolGrade = form.elements.schoolGrade.value.trim();
    const medium = form.elements.medium.value.trim();
    const familyBackground = form.elements.familyBackground.value.trim() || null;
    if (!name || !isValidISODate(dateOfBirth) || !gender || !motherTongue || !CENTRE_NAMES.includes(centre) ||
        !/^\\d{4}-\\d{2}$/.test(enrolmentMonth) || !schoolName || !schoolGrade || !medium) {
      return showFormError("Complete all required fields with valid values.");
    }
    if (exitMonth && !/^\\d{4}-\\d{2}$/.test(exitMonth)) return showFormError("Enter a valid exit month.");
    const uid = generateStudentUID(centre, enrolmentMonth);
    if (students.some(st => st.uid === uid)) return showFormError("A student with this generated UID already exists. Check the enrolment details.");
    const student = { uid, name, centre, motherTongue, schoolGrade, gender, dateOfBirth, schoolName, medium, enrolmentMonth, exitMonth, familyBackground, isNewStudent: true };
    students.push(student);
    if (!persistRegisteredStudents()) { students = students.filter(st => st !== student); return; }
    closeModal();
    populateCentreFilter();
    filterStudents();
    showToast(`Student registered. UID: ${uid}`);
    return;
  }
  const uid = profileState.uid;
  if (!uid) return;

  if (entity === "level") {
    const year = readYearFromForm(form);
    const subject = form.elements.subject.value;
    const start = form.elements.start.value;
    const end = form.elements.end.value;
    if (!isValidAcademicYear(year)) return showFormError("Enter a valid consecutive academic year (for example, 2026-27 or 2027-28).");
    if (!SUBJECT_ORDER.includes(subject)) return showFormError("Select a valid subject: Kannada, English, or Mathematics.");
    if (!LEVEL_OPTIONS.includes(start) || !LEVEL_OPTIONS.includes(end)) return showFormError("Select valid starting and ending levels (Level A, B, or C).");
    const duplicate = appData.learningLevels.find(r =>
      r.uid === uid && r.year === year && r.subject === subject && (mode !== "edit" || r.id !== id)
    );
    if (duplicate) return showFormError(`${subject} already has a learning level record for ${year}. Edit the existing entry instead.`);
    if (mode === "edit") {
      const target = findStudentRecord("level", id);
      if (!target) return showFormError("Could not find the record to update.");
      target.year = year;
      target.subject = subject;
      target.start = start;
      target.end = end;
    } else {
      appData.learningLevels.push({ id: generateId("lvl"), uid, year, subject, start, end });
    }
    if (!saveAppData()) return;
    profileState.year = year;
    closeModal();
    renderProfile();
    showToast(mode === "edit" ? "Learning level updated." : "Learning level added.");
    return;
  }

  if (entity === "assessment") {
    const year = readYearFromForm(form);
    const subject = form.elements.subject.value;
    const rawTest = form.elements.test.value.trim();
    const test = Number(rawTest);
    const level = form.elements.level.value;
    const remarks = form.elements.remarks.value.trim();
    if (!isValidAcademicYear(year)) return showFormError("Enter a valid consecutive academic year (for example, 2026-27 or 2027-28).");
    if (!SUBJECT_ORDER.includes(subject)) return showFormError("Select a valid subject: Kannada, English, or Mathematics.");
    if (!rawTest || !Number.isInteger(test) || test < 1 || test > 99) return showFormError("Enter a whole test number between 1 and 99.");
    if (!LEVEL_OPTIONS.includes(level)) return showFormError("Select a valid recorded level (Level A, B, or C).");
    if (remarks.length > 1000) return showFormError("Educator remarks must be 1000 characters or fewer.");
    const duplicate = appData.assessments.find(r =>
      r.uid === uid && r.year === year && r.subject === subject && r.test === test && (mode !== "edit" || r.id !== id)
    );
    if (duplicate) return showFormError(`${subject} Test ${test} already exists for ${year}. Choose another test number or edit the existing entry.`);
    if (mode === "edit") {
      const target = findStudentRecord("assessment", id);
      if (!target) return showFormError("Could not find the record to update.");
      target.year = year;
      target.subject = subject;
      target.test = test;
      target.level = level;
      target.remarks = remarks;
    } else {
      appData.assessments.push({ id: generateId("asm"), uid, year, subject, test, level, remarks });
    }
    if (!saveAppData()) return;
    profileState.year = year;
    closeModal();
    renderProfile();
    showToast(mode === "edit" ? "Assessment updated." : "Assessment added.");
    return;
  }

  if (entity === "observation") {
    const category = form.elements.category.value;
    const info = OBSERVATION_TARGETS[category];
    if (!info) return showFormError("Select a valid feedback category.");
    const cardTitle = info.isSubject ? (form.elements.subject ? form.elements.subject.value : "") : info.targets[0];
    if (!isValidObservationTarget(category, cardTitle)) {
      return showFormError(`Invalid subject combination for ${category}. Allowed: ${info.targets.join(", ")}.`);
    }
    const date = form.elements.date.value.trim();
    const text = form.elements.text.value.trim();
    if (!isValidISODate(date)) return showFormError("Select a valid observation date.");
    if (!text) return showFormError("Observation text cannot be empty.");
    if (text.length > 2000) return showFormError("Observation text must be 2000 characters or fewer.");
    if (mode === "edit") {
      const target = findStudentRecord("observation", id);
      if (!target) return showFormError("Could not find the observation to update.");
      target.category = category;
      target.cardTitle = cardTitle;
      target.date = date;
      target.text = text;
    } else {
      appData.observations.push({ id: generateId("obs"), uid, cardTitle, category, date, text });
    }
    if (!saveAppData()) return;
    closeModal();
    renderProfile();
    const dest = cardTitle === category ? category : `${cardTitle} → ${category}`;
    showToast(mode === "edit" ? `Observation updated in ${dest}.` : `Observation added to ${dest}.`);
    return;
  }

  if (entity === "attendance") {
    const date = form.elements.date.value.trim();
    const status = form.elements.status.value;
    if (!isValidISODate(date)) return showFormError("Select a valid calendar date.");
    if (status !== "Present" && status !== "Absent") return showFormError("Select Present or Absent.");
    const duplicate = appData.attendance.find(r =>
      r.uid === uid && r.date === date && (mode !== "edit" || r.id !== id)
    );
    if (duplicate) return showFormError(`An attendance record already exists for ${formatDate(date)}. Edit the existing entry instead.`);
    if (mode === "edit") {
      const target = findStudentRecord("attendance", id);
      if (!target) return showFormError("Could not find the attendance record to update.");
      target.date = date;
      target.status = status;
    } else {
      appData.attendance.push({ id: generateId("att"), uid, date, status });
    }
    if (!saveAppData()) return;
    const targetYear = academicYearFromDate(date);
    const targetMonth = MONTH_ORDER[Number(date.slice(5, 7)) - 1];
    profileState.year = targetYear;
    profileState.month = targetMonth;
    closeModal();
    renderProfile();
    showToast(mode === "edit" ? "Attendance updated and totals recalculated." : "Attendance record added and totals recalculated.");
    return;
  }

  if (entity === "journey") {
    const mediaType = form.elements.mediaType.value;
    const date = form.elements.date.value.trim();
    const year = readYearFromForm(form);
    const caption = form.elements.caption.value.trim();
    const fileInput = form.elements.mediaFile;
    const file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
    if (mediaType !== "photo" && mediaType !== "video") return showFormError("Select Photo or Video.");
    if (!isValidISODate(date)) return showFormError("Select a valid date for this journey entry.");
    if (!isValidAcademicYear(year)) return showFormError("Enter a valid consecutive academic year (for example, 2026-27 or 2027-28).");
    if (!caption) return showFormError("Caption / Description cannot be empty.");
    if (caption.length > 1000) return showFormError("Caption must be 1000 characters or fewer.");

    const existing = mode === "edit" ? findStudentRecord("journey", id) : null;
    if (mode === "edit" && !existing) return showFormError("Could not find the journey entry to update.");
    if (mode === "add" && !file) return showFormError("Please upload a photo or video file.");
    if (mode === "edit" && !file && existing.mediaType !== mediaType) {
      return showFormError("Upload a replacement file when changing media type between Photo and Video.");
    }
    if (file) {
      const fileError = validateMediaFile(mediaType, file);
      if (fileError) return showFormError(fileError);
    }

    const submitBtn = crudModalBody.querySelector("#crudSubmitBtn");
    const finalizeSave = (entryId, metaPatch, storedNewBlob) => {
      if (mode === "edit") {
        Object.assign(existing, metaPatch);
      } else {
        appData.journeyEntries.push({ id: entryId, uid, ...metaPatch });
      }
      if (!saveAppData()) {
        if (storedNewBlob && mode === "add") {
          deleteMediaBlob(entryId).catch(() => {});
        }
        isSavingModal = false;
        if (submitBtn) submitBtn.disabled = false;
        return;
      }
      if (storedNewBlob) revokeObjectURL(entryId);
      profileState.year = year;
      closeModal();
      renderProfile();
      showToast(mode === "edit" ? "Journey entry updated." : "Journey entry added.");
    };

    if (!file) {
      finalizeSave(existing.id, { date, year, caption }, false);
      return;
    }

    if (!isIndexedDBAvailable()) {
      return showFormError("IndexedDB is unavailable in this browser, so photos/videos cannot be persisted locally.");
    }

    const entryId = existing ? existing.id : generateId("jrn");
    isSavingModal = true;
    if (submitBtn) submitBtn.disabled = true;
    putMediaBlob(entryId, file).then(() => {
      finalizeSave(entryId, {
        mediaType,
        mimeType: file.type || (mediaType === "video" ? "video/mp4" : "image/jpeg"),
        fileName: file.name,
        fileSize: file.size,
        date,
        year,
        caption
      }, true);
    }).catch(err => {
      isSavingModal = false;
      if (submitBtn) submitBtn.disabled = false;
      showFormError(`Could not store media file in browser IndexedDB: ${err && err.message ? err.message : "storage unavailable or quota exceeded."}`);
    });
  }
}

function handleConfirmedDelete() {
  if (!modalState || modalState.mode !== "delete") return;
  const uid = profileState.uid;
  const { entity, id } = modalState;
  const record = findStudentRecord(entity, id);
  if (!record) {
    closeModal();
    showToast("Record not found.", true);
    return;
  }
  if (entity === "level") {
    appData.learningLevels = appData.learningLevels.filter(r => !(r.id === id && r.uid === uid));
  } else if (entity === "assessment") {
    appData.assessments = appData.assessments.filter(r => !(r.id === id && r.uid === uid));
  } else if (entity === "observation") {
    appData.observations = appData.observations.filter(r => !(r.id === id && r.uid === uid));
  } else if (entity === "attendance") {
    appData.attendance = appData.attendance.filter(r => !(r.id === id && r.uid === uid));
  } else if (entity === "journey") {
    appData.journeyEntries = appData.journeyEntries.filter(r => !(r.id === id && r.uid === uid));
    revokeObjectURL(id);
    deleteMediaBlob(id).catch(() => {});
  }
  if (!saveAppData()) return;
  closeModal();
  renderProfile();
  const labels = {
    level: "Learning level",
    assessment: "Assessment",
    observation: "Observation",
    attendance: "Attendance record",
    journey: "Journey entry"
  };
  showToast(`${labels[entity] || "Record"} deleted.`);
}

/* ---- Events ---- */
document.getElementById("addStudentButton").addEventListener("click", openAddStudentForm);
profileHeader.addEventListener("click", event => {
  if (event.target.closest('[data-profile-action="change-centre"]')) openChangeCentreForm();
});

studentRows.addEventListener("click", event => {
  if (event.target.closest("a")) return; // the link's own hash change handles navigation
  const row = event.target.closest("tr[data-uid]");
  if (row) openStudent(row.dataset.uid);
});
studentRows.addEventListener("keydown", event => {
  if (event.target.closest("a")) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  const row = event.target.closest("tr[data-uid]");
  if (row) { event.preventDefault(); openStudent(row.dataset.uid); }
});

document.getElementById("backToDirectory").addEventListener("click", () => { location.hash = "#/students"; });

document.getElementById("sectionTabs").addEventListener("click", event => {
  const tab = event.target.closest("[data-section]");
  if (!tab) return;
  profileState.section = tab.dataset.section;
  renderProfile();
});
document.getElementById("yearTabs").addEventListener("click", event => {
  const tab = event.target.closest("[data-year]");
  if (!tab) return;
  profileState.month = null;
  profileState.year = tab.dataset.year;
  renderProfile();
});

const profilePanel = document.getElementById("profilePanel");
profilePanel.addEventListener("click", event => {
  const gotoBtn = event.target.closest("[data-goto]");
  if (gotoBtn) {
    profileState.section = gotoBtn.dataset.goto;
    profileState.year = gotoBtn.dataset.year;
    renderProfile();
    window.scrollTo(0, 0);
    return;
  }
  const openMonth = event.target.closest("[data-month]");
  if (openMonth || event.target.closest("[data-month-back]")) {
    const previous = profileState.month;
    profileState.month = openMonth ? openMonth.dataset.month : null;
    renderProfile();
    const target = document.querySelector(openMonth ? ".month-title" : `[data-month="${previous}"]`);
    if (target) target.focus();
    return;
  }
  const actionBtn = event.target.closest("[data-action]");
  if (actionBtn) {
    handleAction(actionBtn.dataset.action, actionBtn.dataset.id);
  }
});

crudModalClose.addEventListener("click", closeModal);
crudModal.addEventListener("click", event => {
  if (event.target === crudModal) closeModal();
});
crudModalBody.addEventListener("click", event => {
  if (event.target.closest("[data-modal-cancel]")) {
    closeModal();
    return;
  }
  if (event.target.closest("[data-confirm-delete]")) {
    handleConfirmedDelete();
    return;
  }
  const switchBtn = event.target.closest("[data-modal-switch]");
  if (switchBtn) {
    handleAction(switchBtn.dataset.modalSwitch, switchBtn.dataset.id);
  }
});
crudModalBody.addEventListener("change", event => {
  if (event.target.id === "fieldYear") {
    const customGroup = crudModalBody.querySelector("#customYearGroup");
    const customInput = crudModalBody.querySelector("#fieldCustomYear");
    const showCustom = event.target.value === "__custom__";
    if (customGroup) customGroup.hidden = !showCustom;
    if (customInput) {
      customInput.required = showCustom;
      if (showCustom) customInput.focus();
    }
    return;
  }
  if (event.target.id === "fieldObsCategory") {
    updateObservationSubjectSelect(event.target.value);
    return;
  }
  if (event.target.id === "fieldMediaType") {
    const fileInput = crudModalBody.querySelector("#fieldMediaFile");
    const hint = crudModalBody.querySelector("#mediaFormatHint");
    const isVideo = event.target.value === "video";
    if (fileInput) fileInput.accept = acceptAttrForMediaType(event.target.value);
    if (hint) {
      hint.textContent = isVideo
        ? "Supported: MP4, WEBM, MOV (where browser playback is supported). Max size: 50 MB."
        : "Supported: JPG, JPEG, PNG, WEBP. Max size: 10 MB.";
    }
  }
});
crudModalBody.addEventListener("submit", event => {
  const form = event.target.closest("#crudForm");
  if (!form) return;
  event.preventDefault();
  handleModalSubmit(form);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !crudModal.hidden) {
    closeModal();
  }
});

populateCentreFilter();
searchInput.addEventListener("input", filterStudents);
clearSearch.addEventListener("click", clearSearchOnly);
centreFilter.addEventListener("change", filterStudents);
resetFiltersButton.addEventListener("click", clearCentreOnly);
showAllButton.addEventListener("click", showAllStudents);
window.addEventListener("hashchange", route);

// Initial render: directory with all ten records, or a profile if opened via link.
filterStudents();
route();
