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

function renderMonthDetail(uid, year, month) {
  const index = MONTH_ORDER.indexOf(month);
  const key = monthKey(year, index);
  const calendarYear = Number(key.slice(0, 4));
  const sessions = sessionsFor(uid, key);
  const attended = sessions.filter(s => s.present).length;
  const body = !sessions.length
    ? `<div class="year-empty" role="status">No attendance records for ${month} ${calendarYear}.</div>`
    : `<p class="month-total">Present ${attended} of ${sessions.length} recorded sessions (${Math.round(attended / sessions.length * 1000) / 10}%)</p>
      <div class="table-scroll">
        <table class="data-table date-table">
          <thead><tr><th scope="col">Date</th><th scope="col">Day</th><th scope="col">Attendance</th></tr></thead>
          <tbody>${sessions.map(s => {
            const weekday = new Date(calendarYear, index, s.day).toLocaleDateString("en-GB", { weekday: "long" });
            return `<tr><td>${String(s.day).padStart(2, "0")} ${month.slice(0, 3)} ${calendarYear}</td><td>${weekday}</td>
              <td><span class="status ${s.present ? "present" : "absent"}">${s.present ? "Present" : "Absent"}</span></td></tr>`;
          }).join("")}</tbody>
        </table>
      </div>`;
  return `
    <button type="button" class="back-button" data-month-back>← Back to monthly view</button>
    <h4 class="month-title" tabindex="-1">${month} ${calendarYear} – Attendance Details</h4>
    ${body}
    <p class="scale-note">Dates and statuses are fictional prototype data, not actual SparkL attendance records.</p>`;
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
      ${profileState.month ? renderMonthDetail(profileState.uid, year, profileState.month) : `
      <p class="month-hint">Select a month to see its dates.</p>      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Month</th><th scope="col" class="num">Sessions conducted</th><th scope="col" class="num">Sessions attended</th><th scope="col">Attendance %</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const pct = isBlank(r.percentage) ? null : Number(r.percentage);
              return `<tr>
                <td><button type="button" class="month-button" data-month="${r.month}">${r.month} <span aria-hidden="true">›</span></button></td>
                <td class="num">${valueOrNA(r.conducted)}</td>
                <td class="num">${valueOrNA(r.attended)}</td>
                <td>${pct === null || isNaN(pct) ? `<span class="na">${NOT_AVAILABLE}</span>` :
                  `<div class="pct-cell"><span class="pct-bar" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></span><span class="pct-text">${pct}%</span></div>`}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
      <p class="scale-note">Figures are calculated from fictional date-wise records. “Not Available” means no records for that month. Attendance rules still need confirmation from SparkL.</p>`}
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

// category -> criteria, per card. A criterion with no stored observation shows a placeholder.
const FEEDBACK_LAYOUT = (() => {
  const language = { "Language Proficiency": ["Language Proficiency", "Vocabulary", "Ability to Make Sentences", "Ability to Converse"], "Comprehension": ["Comprehension"] };
  return [
    { heading: "General Observation Feedback", cards: [
      { title: "General Development", source: "General Development", categories: { "General Development": ["Sitting Tolerance", "Ability to Focus in Class", "Hygiene"] } },
      { title: "Behaviour", source: "General Development", categories: { "Behaviour": ["Behaviour"] } },
      { title: "Memory", source: "General Development", categories: { "Memory": ["Working Memory", "Short-term Memory", "Long-term Memory"] } }
    ] },
    { heading: "Subject-wise Feedback", cards: [
      { title: "Kannada", source: "Kannada", categories: language },
      { title: "English", source: "English", categories: language },
      { title: "Mathematics", source: "Maths", categories: { "Conceptual Understanding": ["Conceptual Understanding", "Concrete Level Understanding", "Semi-concrete Level Understanding", "Abstract Level Understanding", "Ability to Understand Concepts", "Ability to Apply Concepts"] } }
    ] }
  ];
})();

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

function renderFeedback(uid) {
  const records = getFeedback(uid);
  const item = r => `<div><dt>${escapeHTML(r.criterion)}</dt><dd>${r.observation
    ? escapeHTML(r.observation)
    : `<span class="na">Placeholder – no observation recorded</span>`}${r.date ? `<small>${escapeHTML(r.date)}</small>` : ""}</dd></div>`;
  return `
    <div class="feedback-disclaimer" role="note">
      <strong>SIMULATED FEEDBACK – NOT ACTUAL SPARKL OBSERVATIONS</strong>
      <p>The observations shown are fictional sample data created only for prototype demonstration. They do not represent actual observations or assessments by SparkL educators.</p>
      <p>Observation dates: not recorded.</p>
    </div>
    ${FEEDBACK_LAYOUT.map(part => `
      <h3 class="feedback-heading">${part.heading}</h3>
      <div class="feedback-grid">${part.cards.map(card => `
        <section class="panel-card feedback-card">
          <h4 class="panel-title">${card.title}</h4>
          ${Object.keys(card.categories).map(category => `
            ${category === card.title ? "" : `<h5 class="feedback-category">${category}</h5>`}
            <dl class="feedback-list">${records.filter(r => r.subject === card.title && r.category === category).map(item).join("")}</dl>`).join("")}
        </section>`).join("")}
      </div>`).join("")}`;
}

/* ---- Profile shell ---- */
function renderProfile() {
  if (profileState.section !== "attendance") profileState.month = null;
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

/* ---- Month drill-down ---- */
document.getElementById("profilePanel").addEventListener("click", event => {
  const open = event.target.closest("[data-month]");
  if (!open && !event.target.closest("[data-month-back]")) return;
  const previous = profileState.month;
  profileState.month = open ? open.dataset.month : null;
  renderProfile();
  const target = document.querySelector(open ? ".month-title" : `[data-month="${previous}"]`);
  if (target) target.focus();
});
document.getElementById("yearTabs").addEventListener("click", () => {
  if (profileState.month) { profileState.month = null; renderProfile(); }
}, true);
