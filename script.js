// Project SparkL — simulated student records sourced from the supplied workbook
// (Milestone_2_Task_2_Subtask_1.xlsx). All records are fictional.
// familyBackground is null because the workbook has no such column.
const students = [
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

// Attendance: [uid, academicYear, month, sessionsConducted, sessionsAttended, attendancePercentage]
const attendanceRecords = [
  ["SIM001", "2025-26", "January", 9, 8, 88.9],
  ["SIM001", "2025-26", "February", 10, 8, 80],
  ["SIM001", "2025-26", "March", 11, 8, 72.7],
  ["SIM001", "2025-26", "April", 12, 12, 100],
  ["SIM001", "2025-26", "May", 8, 7, 87.5],
  ["SIM001", "2025-26", "June", 9, 7, 77.8],
  ["SIM001", "2025-26", "July", 10, 7, 70],
  ["SIM001", "2025-26", "August", 11, 11, 100],
  ["SIM001", "2025-26", "September", 12, 11, 91.7],
  ["SIM001", "2025-26", "October", 8, 6, 75],
  ["SIM001", "2025-26", "November", 9, 6, 66.7],
  ["SIM001", "2025-26", "December", 10, 10, 100],
  ["SIM001", "2026-27", "January", 10, 9, 90],
  ["SIM001", "2026-27", "February", 11, 9, 81.8],
  ["SIM001", "2026-27", "March", 12, 9, 75],
  ["SIM001", "2026-27", "April", 8, 8, 100],
  ["SIM001", "2026-27", "May", 9, 8, 88.9],
  ["SIM001", "2026-27", "June", 10, 8, 80],
  ["SIM001", "2026-27", "July", 11, 8, 72.7],
  ["SIM001", "2026-27", "August", 12, 12, 100],
  ["SIM001", "2026-27", "September", 8, 7, 87.5],
  ["SIM001", "2026-27", "October", 9, 7, 77.8],
  ["SIM001", "2026-27", "November", 10, 7, 70],
  ["SIM001", "2026-27", "December", 11, 11, 100],
  ["SIM002", "2025-26", "January", 10, 8, 80],
  ["SIM002", "2025-26", "February", 11, 8, 72.7],
  ["SIM002", "2025-26", "March", 12, 12, 100],
  ["SIM002", "2025-26", "April", 8, 7, 87.5],
  ["SIM002", "2025-26", "May", 9, 7, 77.8],
  ["SIM002", "2025-26", "June", 10, 7, 70],
  ["SIM002", "2025-26", "July", 11, 11, 100],
  ["SIM002", "2025-26", "August", 12, 11, 91.7],
  ["SIM002", "2025-26", "September", 8, 6, 75],
  ["SIM002", "2025-26", "October", 9, 6, 66.7],
  ["SIM002", "2025-26", "November", 10, 10, 100],
  ["SIM002", "2025-26", "December", 11, 10, 90.9],
  ["SIM002", "2026-27", "January", 11, 9, 81.8],
  ["SIM002", "2026-27", "February", 12, 9, 75],
  ["SIM002", "2026-27", "March", 8, 8, 100],
  ["SIM002", "2026-27", "April", 9, 8, 88.9],
  ["SIM002", "2026-27", "May", 10, 8, 80],
  ["SIM002", "2026-27", "June", 11, 8, 72.7],
  ["SIM002", "2026-27", "July", 12, 12, 100],
  ["SIM002", "2026-27", "August", 8, 7, 87.5],
  ["SIM002", "2026-27", "September", 9, 7, 77.8],
  ["SIM002", "2026-27", "October", 10, 7, 70],
  ["SIM002", "2026-27", "November", 11, 11, 100],
  ["SIM002", "2026-27", "December", 12, 11, 91.7],
  ["SIM003", "2025-26", "January", 11, 8, 72.7],
  ["SIM003", "2025-26", "February", 12, 12, 100],
  ["SIM003", "2025-26", "March", 8, 7, 87.5],
  ["SIM003", "2025-26", "April", 9, 7, 77.8],
  ["SIM003", "2025-26", "May", 10, 7, 70],
  ["SIM003", "2025-26", "June", 11, 11, 100],
  ["SIM003", "2025-26", "July", 12, 11, 91.7],
  ["SIM003", "2025-26", "August", 8, 6, 75],
  ["SIM003", "2025-26", "September", 9, 6, 66.7],
  ["SIM003", "2025-26", "October", 10, 10, 100],
  ["SIM003", "2025-26", "November", 11, 10, 90.9],
  ["SIM003", "2025-26", "December", 12, 10, 83.3],
  ["SIM003", "2026-27", "January", 12, 9, 75],
  ["SIM003", "2026-27", "February", 8, 8, 100],
  ["SIM003", "2026-27", "March", 9, 8, 88.9],
  ["SIM003", "2026-27", "April", 10, 8, 80],
  ["SIM003", "2026-27", "May", 11, 8, 72.7],
  ["SIM003", "2026-27", "June", 12, 12, 100],
  ["SIM003", "2026-27", "July", 8, 7, 87.5],
  ["SIM003", "2026-27", "August", 9, 7, 77.8],
  ["SIM003", "2026-27", "September", 10, 7, 70],
  ["SIM003", "2026-27", "October", 11, 11, 100],
  ["SIM003", "2026-27", "November", 12, 11, 91.7],
  ["SIM003", "2026-27", "December", 8, 6, 75],
  ["SIM004", "2025-26", "January", 12, 12, 100],
  ["SIM004", "2025-26", "February", 8, 7, 87.5],
  ["SIM004", "2025-26", "March", 9, 7, 77.8],
  ["SIM004", "2025-26", "April", 10, 7, 70],
  ["SIM004", "2025-26", "May", 11, 11, 100],
  ["SIM004", "2025-26", "June", 12, 11, 91.7],
  ["SIM004", "2025-26", "July", 8, 6, 75],
  ["SIM004", "2025-26", "August", 9, 6, 66.7],
  ["SIM004", "2025-26", "September", 10, 10, 100],
  ["SIM004", "2025-26", "October", 11, 10, 90.9],
  ["SIM004", "2025-26", "November", 12, 10, 83.3],
  ["SIM004", "2025-26", "December", 8, 5, 62.5],
  ["SIM004", "2026-27", "January", 8, 8, 100],
  ["SIM004", "2026-27", "February", 9, 8, 88.9],
  ["SIM004", "2026-27", "March", 10, 8, 80],
  ["SIM004", "2026-27", "April", 11, 8, 72.7],
  ["SIM004", "2026-27", "May", 12, 12, 100],
  ["SIM004", "2026-27", "June", 8, 7, 87.5],
  ["SIM004", "2026-27", "July", 9, 7, 77.8],
  ["SIM004", "2026-27", "August", 10, 7, 70],
  ["SIM004", "2026-27", "September", 11, 11, 100],
  ["SIM004", "2026-27", "October", 12, 11, 91.7],
  ["SIM004", "2026-27", "November", 8, 6, 75],
  ["SIM004", "2026-27", "December", 9, 6, 66.7],
  ["SIM005", "2025-26", "January", 8, 7, 87.5],
  ["SIM005", "2025-26", "February", 9, 7, 77.8],
  ["SIM005", "2025-26", "March", 10, 7, 70],
  ["SIM005", "2025-26", "April", 11, 11, 100],
  ["SIM005", "2025-26", "May", 12, 11, 91.7],
  ["SIM005", "2025-26", "June", 8, 6, 75],
  ["SIM005", "2025-26", "July", 9, 6, 66.7],
  ["SIM005", "2025-26", "August", 10, 10, 100],
  ["SIM005", "2025-26", "September", 11, 10, 90.9],
  ["SIM005", "2025-26", "October", 12, 10, 83.3],
  ["SIM005", "2025-26", "November", 8, 5, 62.5],
  ["SIM005", "2025-26", "December", 9, 9, 100],
  ["SIM005", "2026-27", "January", 9, 8, 88.9],
  ["SIM005", "2026-27", "February", 10, 8, 80],
  ["SIM005", "2026-27", "March", 11, 8, 72.7],
  ["SIM005", "2026-27", "April", 12, 12, 100],
  ["SIM005", "2026-27", "May", 8, 7, 87.5],
  ["SIM005", "2026-27", "June", 9, 7, 77.8],
  ["SIM005", "2026-27", "July", 10, 7, 70],
  ["SIM005", "2026-27", "August", 11, 11, 100],
  ["SIM005", "2026-27", "September", 12, 11, 91.7],
  ["SIM005", "2026-27", "October", 8, 6, 75],
  ["SIM005", "2026-27", "November", 9, 6, 66.7],
  ["SIM005", "2026-27", "December", 10, 10, 100],
  ["SIM006", "2025-26", "January", 9, 7, 77.8],
  ["SIM006", "2025-26", "February", 10, 7, 70],
  ["SIM006", "2025-26", "March", 11, 11, 100],
  ["SIM006", "2025-26", "April", 12, 11, 91.7],
  ["SIM006", "2025-26", "May", 8, 6, 75],
  ["SIM006", "2025-26", "June", 9, 6, 66.7],
  ["SIM006", "2025-26", "July", 10, 10, 100],
  ["SIM006", "2025-26", "August", 11, 10, 90.9],
  ["SIM006", "2025-26", "September", 12, 10, 83.3],
  ["SIM006", "2025-26", "October", 8, 5, 62.5],
  ["SIM006", "2025-26", "November", 9, 9, 100],
  ["SIM006", "2025-26", "December", 10, 9, 90],
  ["SIM006", "2026-27", "January", 10, 8, 80],
  ["SIM006", "2026-27", "February", 11, 8, 72.7],
  ["SIM006", "2026-27", "March", 12, 12, 100],
  ["SIM006", "2026-27", "April", 8, 7, 87.5],
  ["SIM006", "2026-27", "May", 9, 7, 77.8],
  ["SIM006", "2026-27", "June", 10, 7, 70],
  ["SIM006", "2026-27", "July", 11, 11, 100],
  ["SIM006", "2026-27", "August", 12, 11, 91.7],
  ["SIM006", "2026-27", "September", 8, 6, 75],
  ["SIM006", "2026-27", "October", 9, 6, 66.7],
  ["SIM006", "2026-27", "November", 10, 10, 100],
  ["SIM006", "2026-27", "December", 11, 10, 90.9],
  ["SIM007", "2025-26", "January", 10, 7, 70],
  ["SIM007", "2025-26", "February", 11, 11, 100],
  ["SIM007", "2025-26", "March", 12, 11, 91.7],
  ["SIM007", "2025-26", "April", 8, 6, 75],
  ["SIM007", "2025-26", "May", 9, 6, 66.7],
  ["SIM007", "2025-26", "June", 10, 10, 100],
  ["SIM007", "2025-26", "July", 11, 10, 90.9],
  ["SIM007", "2025-26", "August", 12, 10, 83.3],
  ["SIM007", "2025-26", "September", 8, 5, 62.5],
  ["SIM007", "2025-26", "October", 9, 9, 100],
  ["SIM007", "2025-26", "November", 10, 9, 90],
  ["SIM007", "2025-26", "December", 11, 9, 81.8],
  ["SIM007", "2026-27", "January", 11, 8, 72.7],
  ["SIM007", "2026-27", "February", 12, 12, 100],
  ["SIM007", "2026-27", "March", 8, 7, 87.5],
  ["SIM007", "2026-27", "April", 9, 7, 77.8],
  ["SIM007", "2026-27", "May", 10, 7, 70],
  ["SIM007", "2026-27", "June", 11, 11, 100],
  ["SIM007", "2026-27", "July", 12, 11, 91.7],
  ["SIM007", "2026-27", "August", 8, 6, 75],
  ["SIM007", "2026-27", "September", 9, 6, 66.7],
  ["SIM007", "2026-27", "October", 10, 10, 100],
  ["SIM007", "2026-27", "November", 11, 10, 90.9],
  ["SIM007", "2026-27", "December", 12, 10, 83.3],
  ["SIM008", "2025-26", "January", 11, 11, 100],
  ["SIM008", "2025-26", "February", 12, 11, 91.7],
  ["SIM008", "2025-26", "March", 8, 6, 75],
  ["SIM008", "2025-26", "April", 9, 6, 66.7],
  ["SIM008", "2025-26", "May", 10, 10, 100],
  ["SIM008", "2025-26", "June", 11, 10, 90.9],
  ["SIM008", "2025-26", "July", 12, 10, 83.3],
  ["SIM008", "2025-26", "August", 8, 5, 62.5],
  ["SIM008", "2025-26", "September", 9, 9, 100],
  ["SIM008", "2025-26", "October", 10, 9, 90],
  ["SIM008", "2025-26", "November", 11, 9, 81.8],
  ["SIM008", "2025-26", "December", 12, 9, 75],
  ["SIM008", "2026-27", "January", 12, 12, 100],
  ["SIM008", "2026-27", "February", 8, 7, 87.5],
  ["SIM008", "2026-27", "March", 9, 7, 77.8],
  ["SIM008", "2026-27", "April", 10, 7, 70],
  ["SIM008", "2026-27", "May", 11, 11, 100],
  ["SIM008", "2026-27", "June", 12, 11, 91.7],
  ["SIM008", "2026-27", "July", 8, 6, 75],
  ["SIM008", "2026-27", "August", 9, 6, 66.7],
  ["SIM008", "2026-27", "September", 10, 10, 100],
  ["SIM008", "2026-27", "October", 11, 10, 90.9],
  ["SIM008", "2026-27", "November", 12, 10, 83.3],
  ["SIM008", "2026-27", "December", 8, 5, 62.5],
  ["SIM009", "2025-26", "January", 12, 11, 91.7],
  ["SIM009", "2025-26", "February", 8, 6, 75],
  ["SIM009", "2025-26", "March", 9, 6, 66.7],
  ["SIM009", "2025-26", "April", 10, 10, 100],
  ["SIM009", "2025-26", "May", 11, 10, 90.9],
  ["SIM009", "2025-26", "June", 12, 10, 83.3],
  ["SIM009", "2025-26", "July", 8, 5, 62.5],
  ["SIM009", "2025-26", "August", 9, 9, 100],
  ["SIM009", "2025-26", "September", 10, 9, 90],
  ["SIM009", "2025-26", "October", 11, 9, 81.8],
  ["SIM009", "2025-26", "November", 12, 9, 75],
  ["SIM009", "2025-26", "December", 8, 8, 100],
  ["SIM009", "2026-27", "January", 8, 7, 87.5],
  ["SIM009", "2026-27", "February", 9, 7, 77.8],
  ["SIM009", "2026-27", "March", 10, 7, 70],
  ["SIM009", "2026-27", "April", 11, 11, 100],
  ["SIM009", "2026-27", "May", 12, 11, 91.7],
  ["SIM009", "2026-27", "June", 8, 6, 75],
  ["SIM009", "2026-27", "July", 9, 6, 66.7],
  ["SIM009", "2026-27", "August", 10, 10, 100],
  ["SIM009", "2026-27", "September", 11, 10, 90.9],
  ["SIM009", "2026-27", "October", 12, 10, 83.3],
  ["SIM009", "2026-27", "November", 8, 5, 62.5],
  ["SIM009", "2026-27", "December", 9, 9, 100],
  ["SIM010", "2025-26", "January", 8, 6, 75],
  ["SIM010", "2025-26", "February", 9, 6, 66.7],
  ["SIM010", "2025-26", "March", 10, 10, 100],
  ["SIM010", "2025-26", "April", 11, 10, 90.9],
  ["SIM010", "2025-26", "May", 12, 10, 83.3],
  ["SIM010", "2025-26", "June", 8, 5, 62.5],
  ["SIM010", "2025-26", "July", 9, 9, 100],
  ["SIM010", "2025-26", "August", 10, 9, 90],
  ["SIM010", "2025-26", "September", 11, 9, 81.8],
  ["SIM010", "2025-26", "October", 12, 9, 75],
  ["SIM010", "2025-26", "November", 8, 8, 100],
  ["SIM010", "2025-26", "December", 9, 8, 88.9],
  ["SIM010", "2026-27", "January", 9, 7, 77.8],
  ["SIM010", "2026-27", "February", 10, 7, 70],
  ["SIM010", "2026-27", "March", 11, 11, 100],
  ["SIM010", "2026-27", "April", 12, 11, 91.7],
  ["SIM010", "2026-27", "May", 8, 6, 75],
  ["SIM010", "2026-27", "June", 9, 6, 66.7],
  ["SIM010", "2026-27", "July", 10, 10, 100],
  ["SIM010", "2026-27", "August", 11, 10, 90.9],
  ["SIM010", "2026-27", "September", 12, 10, 83.3],
  ["SIM010", "2026-27", "October", 8, 5, 62.5],
  ["SIM010", "2026-27", "November", 9, 9, 100],
  ["SIM010", "2026-27", "December", 10, 9, 90]
];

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
  const centres = [...new Set(students.map(student => student.centre))]
    .sort((a, b) => Number(a.match(/\d+/)?.[0]) - Number(b.match(/\d+/)?.[0]));

  centreFilter.innerHTML = '<option value="">All Centres</option>' +
    centres.map(centre => `<option value="${escapeHTML(centre)}">${escapeHTML(centre)}</option>`).join("");
}

/* ============================================================
   Student profile
   ============================================================ */
const NOT_AVAILABLE = "Not Available";
const NO_YEAR_RECORDS = "No records available for this academic year";
const SUBJECT_ORDER = ["Kannada", "English", "Mathematics"];
const MONTH_ORDER = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const SECTIONS = [
  { id: "personal",   label: "Profile", usesYear: false },
  { id: "myclass",    label: "My Class",         usesYear: true  },
  { id: "attendance", label: "Attendance",       usesYear: true  },
  { id: "results",    label: "View Result",      usesYear: true  },
  { id: "feedback",   label: "Feedback",         usesYear: false },
  { id: "history",    label: "My Journey", usesYear: false }
];

const profileState = { uid: null, section: "personal", year: null };

// Select one student's records from each sheet by UID, converted to objects.
function getStudentRecords(uid) {
  return {
    myClass: myClassRecords.filter(r => r[0] === uid).map(r => ({
      year: r[1], subject: r[2], start: r[3], end: r[4]
    })),
    assessments: assessmentRecords.filter(r => r[0] === uid).map(r => ({
      year: r[1], subject: r[2], test: r[3], level: r[4], remarks: r[5]
    })),
    attendance: attendanceRecords.filter(r => r[0] === uid).map(r => ({
      year: r[1], month: r[2], conducted: r[3], attended: r[4], percentage: r[5]
    }))
  };
}

function getAcademicYears(records) {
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

function renderAttendance(records, year) {
  const rows = records.attendance
    .filter(r => r.year === year)
    .sort((a, b) => MONTH_ORDER.indexOf(a.month) - MONTH_ORDER.indexOf(b.month));
  if (!rows.length) return emptyYearMessage();
  return `
    <div class="panel-card">
      <h3 class="panel-title">Attendance <span class="year-badge">${escapeHTML(year)}</span></h3>
      ${renderYearSummary(rows)}
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Month</th><th scope="col" class="num">Sessions conducted</th><th scope="col" class="num">Sessions attended</th><th scope="col">Attendance %</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const pct = isBlank(r.percentage) ? null : Number(r.percentage);
              return `<tr>
                <td>${valueOrNA(r.month)}</td>
                <td class="num">${valueOrNA(r.conducted)}</td>
                <td class="num">${valueOrNA(r.attended)}</td>
                <td>${pct === null || isNaN(pct) ? `<span class="na">${NOT_AVAILABLE}</span>` :
                  `<div class="pct-cell"><span class="pct-bar" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></span><span class="pct-text">${pct}%</span></div>`}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
      <p class="scale-note">Monthly sample values are illustrative; the attendance formula and entry rules still need confirmation from SparkL.</p>
    </div>`;
}

function renderResults(records, year) {
  const rows = records.assessments.filter(r => r.year === year);
  if (!rows.length) return emptyYearMessage();
  const subjects = [...new Set(rows.map(r => r.subject))]
    .sort((a, b) => SUBJECT_ORDER.indexOf(a) - SUBJECT_ORDER.indexOf(b));
  return `
    <div class="subject-stack">
      ${subjects.map(subject => `
        <div class="panel-card">
          <h3 class="panel-title">${escapeHTML(subject)} <span class="year-badge">${escapeHTML(year)}</span></h3>
          <div class="table-scroll">
            <table class="data-table remarks-table">
              <thead><tr><th scope="col">Test</th><th scope="col">Recorded level</th><th scope="col">Educator remarks</th></tr></thead>
              <tbody>
                ${rows.filter(r => r.subject === subject).sort((a, b) => a.test - b.test).map(r => `
                  <tr>
                    <td>Test ${valueOrNA(r.test)}</td>
                    <td>${levelPill(r.level)}</td>
                    <td class="remarks">${valueOrNA(r.remarks)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>`).join("")}
      <p class="scale-note">${LEVEL_NOTE.replace(/<\/?p[^>]*>/g, "")} Remarks are generic placeholders, not actual educator observations.</p>
    </div>`;
}

function renderMyClass(records, year) {
  const rows = records.myClass.filter(r => r.year === year).sort(bySubject);
  if (!rows.length) return emptyYearMessage();
  return `
    <div class="panel-card">
      <h3 class="panel-title">My Class <span class="year-badge">${escapeHTML(year)}</span></h3>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Subject</th><th scope="col">Starting level</th><th scope="col">Ending level</th></tr></thead>
          <tbody>
            ${rows.map(r => `<tr><td><strong>${valueOrNA(r.subject)}</strong></td><td>${levelPill(r.start)}</td><td>${levelPill(r.end)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      ${LEVEL_NOTE}
    </div>`;
}

function renderHistory(records, years) {
  if (!years.length) return `<div class="year-empty" role="status">No academic records are available for this student.</div>`;
  return `
    <div class="history-grid">
      ${years.map(year => {
        const cls = records.myClass.filter(r => r.year === year).sort(bySubject);
        const tests = records.assessments.filter(r => r.year === year);
        const att = records.attendance.filter(r => r.year === year);
        const conducted = att.reduce((sum, r) => sum + (Number(r.conducted) || 0), 0);
        const attended = att.reduce((sum, r) => sum + (Number(r.attended) || 0), 0);
        const hasAny = cls.length || tests.length || att.length;
        return `
        <article class="panel-card history-card">
          <h3 class="panel-title">Academic Year ${escapeHTML(year)}</h3>
          ${!hasAny ? emptyYearMessage() : `
          <h4 class="mini-heading">My Class (start → end)</h4>
          ${cls.length ? `<ul class="history-list">${cls.map(r => `<li><span>${escapeHTML(r.subject)}</span><span>${levelPill(r.start)} <i aria-hidden="true">→</i> ${levelPill(r.end)}</span></li>`).join("")}</ul>` : `<p class="na-line">${NO_YEAR_RECORDS}</p>`}
          <h4 class="mini-heading">Records available</h4>
          <ul class="history-list">
            <li><span>Assessment records</span><span>${tests.length}</span></li>
            <li><span>Attendance months recorded</span><span>${att.length}</span></li>
            ${att.length ? `<li><span>Sessions attended / conducted</span><span>${attended} / ${conducted}</span></li>` : ""}
          </ul>
          <button type="button" class="link-button" data-goto="results" data-year="${escapeHTML(year)}">View assessments</button>
          <button type="button" class="link-button" data-goto="attendance" data-year="${escapeHTML(year)}">View attendance</button>`}
        </article>`;
      }).join("")}
    </div>
    <p class="scale-note">Each academic year is shown separately; no figures are combined across years. Session totals are simple sums of the monthly records within that year.</p>`;
}

function renderFeedback(uid) {
  const observations = feedbackRecords[uid] || [];
  let index = 0;
  const sections = FEEDBACK_CRITERIA.map(group => `
    <section class="panel-card feedback-card">
      <h4 class="panel-title">${escapeHTML(group.category)}</h4>
      <dl class="feedback-list">
        ${group.criteria.map(name => `
          <div><dt>${escapeHTML(name)}</dt><dd>${valueOrNA(observations[index++])}</dd></div>`).join("")}
      </dl>
    </section>`).join("");
  return `
    <div class="feedback-disclaimer" role="note">
      <strong>SIMULATED FEEDBACK – NOT ACTUAL SPARKL OBSERVATIONS</strong>
      <p>The observations shown are fictional sample data created only for prototype demonstration. They do not represent actual observations or assessments by SparkL educators.</p>
    </div>
    <div class="feedback-grid">${sections}</div>`;
}

/* ---- Profile shell ---- */
function renderProfile() {
  const student = students.find(s => s.uid === profileState.uid);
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
    case "feedback":   panel.innerHTML = renderFeedback(student.uid); break;
    case "history":    panel.innerHTML = renderHistory(records, years); break;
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
    profileState.uid = uid;
    profileState.section = "personal";
    profileState.year = null;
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

/* ---- Events ---- */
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
  profileState.year = tab.dataset.year;
  renderProfile();
});
document.getElementById("profilePanel").addEventListener("click", event => {
  const button = event.target.closest("[data-goto]");
  if (!button) return;
  profileState.section = button.dataset.goto;
  profileState.year = button.dataset.year;
  renderProfile();
  window.scrollTo(0, 0);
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
